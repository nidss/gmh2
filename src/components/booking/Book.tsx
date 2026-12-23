"use client";

import { BedDouble, CreditCard, QrCode, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { baht, getHotel, hotelHref } from "@/lib/data";
import { formatRange } from "@/lib/dates";
import { book, direct, payNames, quote, useBookings, type Booking } from "@/lib/direct";
import { photoOf } from "@/lib/settings";
import { guestText, searchStore, stay, useMounted } from "@/lib/store";
import { itemOf, stayParams, track, type Ecommerce } from "@/lib/tracking";
import { Field, Input, TextArea } from "../admin/ui";
import { btn, card, Crumbs, link, Stars } from "../ui";
import { cancelText, PriceLines } from "./parts";

const h2 = "text-[18px]/[28px] font-bold";

export function Empty({ title, text, href, action }: { title: string; text: string; href: string; action: string }) {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-[24px]/[36px] font-bold">{title}</h1>
      <p className="max-w-[440px] text-muted">{text}</p>
      <Link href={href} className={`${btn} h-11 rounded-[11px] px-[18px] text-[14px]`}>{action}</Link>
    </main>
  );
}

/** นับการเปิดหน้าจองครั้งเดียว แยกออกมาเพราะหน้าจองมีหลายกรณีที่จบก่อนถึงฟอร์ม */
function CheckoutView({ order }: { order: Ecommerce }) {
  useEffect(() => track("begin_checkout", stayParams(), order), []);
  return null;
}

/** จองห้องของโรงแรมที่ดีลตรง: กรอกผู้เข้าพัก เลือกวิธีจ่าย แล้วส่งคำขอให้โรงแรมกดรับ */
export function Book() {
  const params = useSearchParams();
  const router = useRouter();
  const mounted = useMounted();
  const search = searchStore.use();
  const list = useBookings();
  const { deals } = direct.merge(direct.store.use());
  const [v, setV] = useState({ name: "", email: "", phone: "", note: "" });
  const [pay, setPay] = useState<Booking["pay"]>("card");
  const [tried, setTried] = useState(false);
  const [problem, setProblem] = useState("");
  if (!mounted) return <main className="min-h-screen" />;

  const hotel = getHotel(params.get("hotel"));
  const deal = deals.find((d) => d.id === hotel?.id && d.status === "live");
  const room = deal?.rooms.find((r) => r.id === params.get("room"));
  if (!hotel || !deal || !room) return <Empty title="ไม่พบห้องนี้" text="โรงแรมอาจหยุดขายห้องนี้แล้ว" href={hotel ? hotelHref(hotel.id) : "/th/hotels?all=1"} action="ดูที่พัก" />;
  const x = quote(deal, room, search, list);
  if (!x.ok) return <Empty title="จองห้องนี้ไม่ได้" text={`${x.why} ลองเปลี่ยนวันเข้าพัก จำนวนคน หรือเลือกห้องอื่น`} href={`${hotelHref(hotel.id)}#prices`} action="กลับไปเลือกใหม่" />;

  const errors = {
    name: v.name.trim() ? undefined : "ใส่ชื่อผู้เข้าพัก",
    email: /^\S+@\S+\.\S+$/.test(v.email) ? undefined : "ใส่อีเมลให้ถูกต้อง",
    phone: v.phone.replace(/\D/g, "").length >= 9 ? undefined : "ใส่เบอร์โทรให้ครบ",
  };
  const { units } = stay(search);
  const order: Ecommerce = { value: x.q.total, items: [itemOf(hotel, undefined, { item_brand: "Go More Hub", item_variant: room.name, price: x.q.total / units, quantity: units })] };
  const put = (key: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [key]: e.target.value });
  const send = () => {
    setTried(true);
    if (Object.values(errors).some(Boolean)) return document.querySelector<HTMLInputElement>("[aria-invalid=true]")?.focus();
    track("add_payment_info", {}, { ...order, payment_type: pay });
    const done = book(deal, room, search, { guest: { name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim() }, note: v.note.trim(), pay }, x.q.total);
    if ("why" in done) return setProblem(done.why);
    track("purchase", stayParams(), { ...order, transaction_id: done.id, payment_type: pay });
    router.push(`/th/bookings/view?id=${done.id}`);
  };
  const show = (key: keyof typeof errors) => (tried ? errors[key] : undefined);
  const payOption = (id: Booking["pay"], Icon: typeof CreditCard, about: ReactNode) => (
    <label className={`flex gap-3.5 rounded-xl border px-4 py-3.5 ${pay === id ? "border-primary ring-1 ring-primary" : "border-line hover:bg-soft"}`}>
      <input type="radio" name="pay" checked={pay === id} onChange={() => setPay(id)} className="mt-1 size-4 shrink-0 accent-primary" />
      <span className="min-w-0 flex-1"><b className="block text-[15px]/[24px] font-semibold">{payNames[id]}</b><span className="text-[14px]/[22px] text-muted">{about}</span></span>
      <Icon size={22} className="text-link" />
    </label>
  );

  return (
    <main className="bg-canvas">
      <CheckoutView order={order} />
      <div className="mx-auto w-full max-w-[1120px] px-4 pt-6 pb-16 md:px-8">
        <Crumbs items={[{ label: hotel.name, href: hotelHref(hotel.id) }, { label: "จองห้องพัก" }]} />
        <h1 className="mt-3 text-[26px]/[36px] font-bold md:text-[30px]/[42px]">จองห้องพัก</h1>
        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1fr_384px]">
          <div className="flex min-w-0 flex-col gap-5">
            <section className={`${card} flex flex-col gap-4 rounded-2xl p-5 md:p-6`}>
              <h2 className={h2}>ผู้เข้าพัก</h2>
              <Field label="ชื่อและนามสกุล" error={show("name")} hint="ให้ตรงกับบัตรที่ใช้เช็กอิน"><Input autoComplete="name" value={v.name} onChange={put("name")} aria-invalid={Boolean(show("name"))} /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="อีเมล" error={show("email")}><Input type="email" autoComplete="email" value={v.email} onChange={put("email")} aria-invalid={Boolean(show("email"))} /></Field>
                <Field label="เบอร์โทร" error={show("phone")}><Input type="tel" autoComplete="tel" value={v.phone} onChange={put("phone")} aria-invalid={Boolean(show("phone"))} /></Field>
              </div>
              <Field label="คำขอถึงโรงแรม (ไม่บังคับ)" hint="โรงแรมจะพยายามจัดให้ แต่ไม่รับประกัน"><TextArea rows={3} value={v.note} onChange={put("note")} /></Field>
            </section>
            <section className={`${card} rounded-2xl p-5 md:p-6`}>
              <fieldset className="flex flex-col gap-3">
                <legend className={`${h2} pb-4`}>วิธีจ่ายเงิน</legend>
                {payOption("card", CreditCard, "กันวงเงินไว้ก่อน ตัดเงินเมื่อโรงแรมรับการจอง")}
                {payOption("qr", QrCode, "จ่ายตอนนี้ ถ้าโรงแรมไม่รับ คืนเงินเต็มจำนวน")}
              </fieldset>
              <p className="mt-4 text-[14px]/[22px] text-muted">ตอนนี้ยังไม่ได้เชื่อมต่อระบบรับเงิน กดส่งแล้วจะไม่มีการตัดเงินจริง</p>
            </section>
            <section className={`${card} rounded-2xl p-5 md:p-6`}>
              <h2 className={h2}>หลังส่งคำขอ</h2>
              <ol className="mt-4 grid gap-5 sm:grid-cols-3">
                {[["โรงแรมตรวจห้อง", `โรงแรมต้องตอบภายใน ${deal.answerHours} ชั่วโมง`], ["ได้ใบยืนยัน", "เราส่งใบยืนยันและเบอร์โรงแรมให้ทันทีที่โรงแรมรับ"], ["ถ้าโรงแรมไม่รับ", "คำขอจบเองและคุณได้เงินคืนเต็มจำนวน"]].map(([t, a], i) => (
                  <li key={t} className="flex gap-3 sm:flex-col sm:gap-2"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-tint text-[14px] font-bold text-link">{i + 1}</span><span><b className="block text-[15px]/[24px] font-semibold">{t}</b><span className="text-[14px]/[22px] text-muted">{a}</span></span></li>
                ))}
              </ol>
            </section>
          </div>
          <aside className={`${card} rounded-2xl lg:sticky lg:top-5`}>
            <div className="flex gap-3.5 border-b border-line p-5">
              <Image src={photoOf(room.photo)} alt="" className="size-[84px] shrink-0 rounded-[10px] object-cover" />
              <div className="min-w-0">
                <h2 className="text-[17px]/[26px] font-bold">{hotel.name}</h2>
                <Stars n={hotel.stars} />
                <p className="text-[14px]/[22px] text-muted">{hotel.address}</p>
              </div>
            </div>
            <div className="flex flex-col gap-1 border-b border-line px-5 py-4 text-[14px]/[22px]">
              <p className="text-[15px]/[24px] font-semibold">{room.name}</p>
              <p className="flex items-center gap-2 text-muted"><BedDouble size={16} />{room.beds}</p>
              <p className="text-muted">{room.breakfast ? "รวมอาหารเช้า" : "ไม่รวมอาหารเช้า"}</p>
              <p className="mt-2 font-medium">{formatRange(search.checkIn, search.checkOut)}</p>
              <p className="flex justify-between gap-3 text-muted">{guestText(search)}<Link href={`${hotelHref(hotel.id)}#prices`} className={link}>เปลี่ยน</Link></p>
            </div>
            <div className="flex flex-col gap-4 p-5">
              <PriceLines q={x.q} />
              <p className="-mt-2 text-[13px]/[20px] text-muted">รวมภาษีและค่าธรรมเนียมแล้ว</p>
              <p className="flex items-start gap-2 text-[14px]/[22px] font-medium text-positive"><ShieldCheck size={17} className="mt-0.5" />{cancelText(x.q.freeUntil)}</p>
              {problem && <p role="alert" className="rounded-xl bg-[#fdeaec] px-4 py-3 text-[14px]/[22px] text-[#a01323]">{problem}</p>}
              <button type="button" onClick={send} className={`${btn} h-12 w-full rounded-[11px] text-[16px]`}>ส่งคำขอจอง {baht(x.q.total, 0)}</button>
              <p className="text-[13px]/[20px] text-muted">กดส่งแปลว่ายอมรับ<Link href="/th/terms-of-service" className={link}>ข้อตกลงการใช้งาน</Link>และเงื่อนไขยกเลิกด้านบน</p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

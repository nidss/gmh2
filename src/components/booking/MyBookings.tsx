"use client";

import { ChevronRight, Printer, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { baht, hotelHref } from "@/lib/data";
import { formatDate, formatRange } from "@/lib/dates";
import { cancel, direct, myBookings, payNames, payText, refundIf, useBookings, type Booking } from "@/lib/direct";
import { photoOf, site } from "@/lib/settings";
import { guestText, useMounted } from "@/lib/store";
import { track } from "@/lib/tracking";
import { button, Field, Input, Modal, Select } from "../admin/ui";
import { btn, card, Crumbs, link, toast } from "../ui";
import { Empty } from "./Book";
import { cancelText, Facts, PriceLines, StatusBadge, Timeline } from "./parts";

// อ่านจากข้อมูลที่พักทั้งหมด เพราะการจองต้องเปิดดูได้แม้ที่พักถูกปิดการแสดงผลไปแล้ว
const useHotel = (id: string) => site.merge(site.store.use()).hotels.find((h) => h.id === id);

/** การจองที่ทำจากเบราว์เซอร์นี้ และค้นด้วยเลขที่จองกับอีเมล */
export function MyBookings() {
  const router = useRouter();
  const all = useBookings();
  const mine = myBookings.use();
  const [v, setV] = useState({ id: "", email: "" });
  const [error, setError] = useState("");
  const list = mine.map((id) => all.find((b) => b.id === id)).filter((b): b is Booking => Boolean(b));
  const find = (e: React.FormEvent) => {
    e.preventDefault();
    const b = all.find((x) => x.id === v.id.trim().toUpperCase() && x.guest.email.toLowerCase() === v.email.trim().toLowerCase());
    if (!b) return setError("ไม่พบการจองนี้ ตรวจเลขที่จองและอีเมลอีกครั้ง");
    if (!mine.includes(b.id)) myBookings.set((l) => [b.id, ...l]);
    router.push(`/th/bookings/view?id=${b.id}`);
  };
  return (
    <main className="mx-auto min-h-[640px] w-full max-w-[1120px] px-4 pt-10 pb-16 md:px-8">
      <h1 className="text-[28px]/[37px] font-bold">การจองของฉัน</h1>
      <p className="text-[15px]/[25px] text-muted">เฉพาะการจองกับ Go More Hub ถ้าจองที่เว็บอื่น ให้ดูที่เว็บนั้น</p>
      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[1fr_340px]">
        {list.length ? <ul className="flex min-w-0 flex-col gap-4">{list.map((b) => <li key={b.id}><Row b={b} /></li>)}</ul> : (
          <div className={`${card} flex flex-col items-center gap-4 rounded-2xl px-6 py-14 text-center`}>
            <p className="font-bold">ยังไม่มีการจองในเบราว์เซอร์นี้</p>
            <Link href="/th" className={`${btn} h-11 rounded-[11px] px-[18px] text-[14px]`}>ค้นหาที่พัก</Link>
          </div>
        )}
        <form onSubmit={find} className={`${card} flex flex-col gap-4 rounded-2xl p-5`}>
          <h2 className="text-[17px]/[26px] font-bold">ค้นหาการจอง</h2>
          <Field label="เลขที่จอง"><Input value={v.id} onChange={(e) => setV({ ...v, id: e.target.value })} placeholder="GMH-" required /></Field>
          <Field label="อีเมลที่ใช้จอง" error={error || undefined}><Input type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} required /></Field>
          <button type="submit" className={`${button.plain} h-11! w-full`}><Search size={17} />ค้นหาการจอง</button>
        </form>
      </div>
    </main>
  );
}

function Row({ b }: { b: Booking }) {
  const h = useHotel(b.hotel);
  return (
    <Link href={`/th/bookings/view?id=${b.id}`} className={`${card} flex items-center gap-4 rounded-2xl p-3.5 hover:bg-soft`}>
      {h && <Image src={photoOf(h.photo)} alt="" className="size-[84px] shrink-0 rounded-[10px] object-cover" />}
      <span className="min-w-0 flex-1 text-[14px]/[22px]">
        <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1"><b className="text-[17px]/[26px]">{h?.name ?? "ที่พักถูกลบแล้ว"}</b><StatusBadge b={b} /></span>
        <span className="block">{formatRange(b.checkIn, b.checkOut)} · <span className="inline-block">{b.roomName}</span></span>
        <span className="block text-muted">{b.id} · {baht(b.total, 0)}</span>
      </span>
      <ChevronRight size={18} className="text-muted" />
    </Link>
  );
}

const headline: Record<Booking["status"], [string, (b: Booking) => string]> = {
  pending: ["ส่งคำขอจองแล้ว", () => "รอโรงแรมกดรับ เราจะอีเมลบอกทันทีที่โรงแรมตอบ ระหว่างนี้ยกเลิกได้ฟรี"],
  confirmed: ["การจองยืนยันแล้ว", () => "แสดงเลขที่จองนี้ตอนเช็กอินได้เลย"],
  staying: ["ขอให้พักผ่อนให้สนุก", () => "ถ้ามีปัญหาระหว่างเข้าพัก โทรหาโรงแรมได้โดยตรง"],
  done: ["เข้าพักเรียบร้อยแล้ว", () => "ขอบคุณที่จองกับ Go More Hub"],
  declined: ["โรงแรมรับการจองนี้ไม่ได้", (b) => `เหตุผลจากโรงแรม: ${b.reason} คุณได้เงินคืนเต็มจำนวน`],
  expired: ["โรงแรมไม่ได้ตอบภายในเวลา", () => "คำขอจบแล้วและคุณได้เงินคืนเต็มจำนวน"],
  cancelled: ["การจองถูกยกเลิกแล้ว", (b) => (b.refund ? "เราคืนเงินเต็มจำนวนไปยังช่องทางที่คุณจ่าย" : "การจองนี้เลยเวลายกเลิกฟรี จึงไม่มีเงินคืน")],
  noshow: ["โรงแรมแจ้งว่าไม่ได้เข้าพัก", () => "ถ้าไม่ถูกต้อง ให้ติดต่อเราพร้อมเลขที่จอง"],
};
const cancelReasons = ["เปลี่ยนแผนการเดินทาง", "จองผิดวันหรือผิดห้อง", "ได้ที่พักอื่นแล้ว", "เหตุผลอื่น"];

export function MyBooking() {
  const id = useSearchParams().get("id");
  const mounted = useMounted();
  const b = useBookings().find((x) => x.id === id);
  const h = useHotel(b?.hotel ?? "");
  const deal = direct.merge(direct.store.use()).deals.find((d) => d.id === b?.hotel);
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState(cancelReasons[0]);
  if (!mounted) return <main className="min-h-screen" />;
  if (!b) return <Empty title="ไม่พบการจองนี้" text="ค้นหาด้วยเลขที่จองและอีเมลที่ใช้จองได้ในหน้าการจองของฉัน" href="/th/bookings" action="ไปหน้าการจองของฉัน" />;
  const [title, text] = headline[b.status];
  const refund = refundIf(b, "guest");
  const known = ["confirmed", "staying", "done"].includes(b.status);
  const confirmCancel = () => {
    setAsking(false);
    const done = cancel(b.id, "guest", reason);
    if (done && refund) track("refund", {}, { transaction_id: b.id, value: refund, items: [{ item_id: b.hotel, item_name: h?.name, item_variant: b.roomName, price: refund / (b.nights.length * b.rooms), quantity: b.nights.length * b.rooms }] });
    toast(done ? "ยกเลิกการจองแล้ว" : "ยกเลิกไม่ได้ สถานะการจองเพิ่งเปลี่ยน");
  };
  return (
    <main className="bg-canvas">
      <div className="mx-auto w-full max-w-[1120px] px-4 pt-6 pb-16 md:px-8">
        <Crumbs className="print:hidden" items={[{ label: "การจองของฉัน", href: "/th/bookings" }, { label: b.id }]} />
        <section className={`${card} mt-4 flex flex-wrap items-center justify-between gap-5 rounded-[20px] p-5 md:p-7`}>
          <div role="status" className="min-w-0">
            <p className="flex flex-wrap items-center gap-2.5 text-[15px]/[24px]">เลขที่จอง <b className="text-[17px]">{b.id}</b><StatusBadge b={b} /></p>
            <h1 className="mt-1.5 text-[24px]/[34px] font-bold md:text-[28px]/[40px]">{title}</h1>
            <p className="mt-1 max-w-[620px] text-[15px]/[24px] text-muted">{text(b)}</p>
          </div>
          {b.status === "confirmed" && <button type="button" onClick={() => window.print()} className={`${button.plain} h-11! print:hidden`}><Printer size={17} />พิมพ์ใบยืนยัน</button>}
        </section>
        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1fr_384px]">
          <div className="flex min-w-0 flex-col gap-5">
            <section className={`${card} rounded-2xl p-5 md:p-6`}>
              <div className="mb-5 flex gap-4 border-b border-line pb-5">
                {h && <Image src={photoOf(h.photo)} alt="" className="size-[84px] shrink-0 rounded-[10px] object-cover" />}
                <div><h2 className="text-[19px]/[28px] font-bold">{h ? <Link href={hotelHref(h.id)} className="hover:text-link">{h.name}</Link> : "ที่พักถูกลบแล้ว"}</h2><p className="text-[14px]/[22px] text-muted">{h?.address}</p></div>
              </div>
              <Facts items={[
                ["เช็กอิน", `${formatDate(b.checkIn)} ตั้งแต่ ${deal?.checkIn ?? "14:00"}`], ["เช็กเอาต์", `${formatDate(b.checkOut)} ก่อน ${deal?.checkOut ?? "12:00"}`],
                ["ห้อง", b.roomName], ["ผู้เข้าพัก", guestText(b)], ["อาหารเช้า", b.breakfast ? "รวม" : "ไม่รวม"], ["ชื่อผู้เข้าพัก", b.guest.name],
                ...(b.note ? [["คำขอถึงโรงแรม", b.note] as [string, string]] : []),
                ...(known && deal ? [["เบอร์โรงแรม", <a key="t" href={`tel:${deal.contact.phone}`} className={link}>{deal.contact.phone}</a>] as [string, React.ReactNode]] : []),
              ]} />
            </section>
            <section className={`${card} rounded-2xl p-5 print:hidden md:p-6`}><h2 className="mb-4 text-[18px]/[28px] font-bold">สถานะ</h2><Timeline b={b} /></section>
          </div>
          <aside className={`${card} flex flex-col gap-4 rounded-2xl p-5`}>
            <h2 className="text-[18px]/[28px] font-bold">การจ่ายเงิน</h2>
            <PriceLines q={b}>
              <div className="flex justify-between gap-4"><dt className="text-muted">{payNames[b.pay]}</dt><dd className="text-right font-medium">{payText(b)}</dd></div>
            </PriceLines>
            {["pending", "confirmed"].includes(b.status) && (
              <div className="flex flex-col gap-3 border-t border-line pt-4 print:hidden">
                <p className="text-[14px]/[22px]">{b.status === "pending" ? "ยกเลิกฟรีจนกว่าโรงแรมจะรับ" : cancelText(b.freeUntil)}</p>
                <button type="button" onClick={() => setAsking(true)} className={`${button.plain} h-11! w-full`}>ยกเลิกการจอง</button>
              </div>
            )}
          </aside>
        </div>
      </div>
      {asking && (
        <Modal title="ยกเลิกการจองนี้?" onClose={() => setAsking(false)}>
          <p className="text-[15px]/[24px]">{refund ? <>คุณจะได้เงินคืนเต็มจำนวน <b>{baht(refund, 0)}</b></> : <>การจองนี้เลยเวลายกเลิกฟรีแล้ว <b>จะไม่ได้เงินคืน</b></>}</p>
          <Field label="เหตุผล" className="mt-4"><Select value={reason} onChange={(e) => setReason(e.target.value)} options={cancelReasons.map((r) => [r, r])} /></Field>
          <div className="mt-6 flex justify-end gap-2.5">
            <button type="button" onClick={() => setAsking(false)} className={button.plain}>เก็บการจองไว้</button>
            <button type="button" onClick={confirmCancel} className={button.danger}>ยกเลิกการจอง</button>
          </div>
        </Modal>
      )}
    </main>
  );
}

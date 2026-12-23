"use client";

import { Building2, Check, ChevronRight, Circle } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { baht, hotelHref } from "@/lib/data";
import { formatDate, formatRange, todayIso } from "@/lib/dates";
import { dealNames, direct, leftText, money, partnerRoles, partnerSession, payoutNames, useBookings, type Booking, type Deal } from "@/lib/direct";
import { addLog } from "@/lib/office";
import { site } from "@/lib/settings";
import { guestText } from "@/lib/store";
import { Tiles, useHotelName } from "../admin/BookingDesk";
import { Badge, button, Card, EditButton, Field, Input, Page, TextLink } from "../admin/ui";
import { StatusBadge } from "../booking/parts";
import { Logo } from "../Brand";
import { card, Checkbox, toast } from "../ui";
import { saveDeal } from "./deal";

/** เดโม่ไม่มี server ตรวจรหัสผ่าน จึงให้เลือกโรงแรมและบทบาทแทน */
export function PartnerLogin() {
  const name = useHotelName();
  const { deals } = direct.merge(direct.store.use());
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-10">
      <div className={`${card} w-full max-w-[480px] rounded-[20px] p-6 sm:p-7`}>
        <Logo width={150} className="-ml-1" />
        <h1 className="mt-5 text-[22px]/[32px] font-bold">เข้าสู่ระบบสำหรับโรงแรม</h1>
        <p className="mt-1 text-[15px]/[24px] text-muted">เลือกโรงแรมและบทบาทที่จะเข้าใช้</p>
        <ul className="mt-5 flex flex-col gap-3">
          {deals.map((d) => (
            <li key={d.id} className="rounded-xl border border-line p-3.5">
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-tint text-link"><Building2 size={20} /></span>
                <span className="min-w-0 flex-1"><b className="block truncate text-[15px]/[24px] font-semibold">{name(d.id)}</b><Badge tone={dealNames[d.status].tone}>{dealNames[d.status].name}</Badge></span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {d.status === "invited" ? <Link href={`/th/partner/join?hotel=${d.id}`} className={button.plain}>เปิดคำเชิญ</Link> : (
                  (["owner", "front"] as const).filter((r) => d.staff.some((s) => s.role === r)).map((r) => <button key={r} type="button" onClick={() => partnerSession.set({ hotel: d.id, role: r })} className={button.plain}>{partnerRoles[r]}</button>)
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
      <Link href="/th" className="mt-5 text-[14px]/[22px] font-semibold text-link hover:underline">กลับไปหน้าเว็บ</Link>
    </main>
  );
}

/** ลิงก์ในอีเมลคำเชิญเปิดหน้านี้ */
export function Join() {
  const router = useRouter();
  const id = useSearchParams().get("hotel");
  const name = useHotelName();
  const deal = direct.merge(direct.store.use()).deals.find((d) => d.id === id);
  const [v, setV] = useState<Deal["contact"] | null>(null);
  const [agree, setAgree] = useState(false);
  const [tried, setTried] = useState(false);
  if (deal?.status !== "invited")
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-4 text-center">
        <Logo />
        <h1 className="text-[24px]/[36px] font-bold">{deal ? "คำเชิญนี้ถูกใช้ไปแล้ว" : "ไม่พบคำเชิญนี้"}</h1>
        <p className="text-muted">{deal ? "เข้าสู่ระบบเพื่อจัดการโรงแรมได้เลย" : "ลิงก์อาจหมดอายุ ให้ทีมงานส่งคำเชิญใหม่"}</p>
        <Link href="/th/partner" className={button.primary}>เข้าสู่ระบบสำหรับโรงแรม</Link>
      </main>
    );
  const c = v ?? deal.contact;
  const emailOk = /^\S+@\S+\.\S+$/.test(c.email);
  const accept = () => {
    setTried(true);
    if (!agree || !c.name.trim() || !emailOk || c.phone.replace(/\D/g, "").length < 9) return;
    saveDeal(deal.id, { status: "setup", contact: c, staff: [{ id: "s1", name: c.name.trim(), email: c.email, role: "owner" }] });
    addLog(`รับคำเชิญของ ${name(deal.id)}`, "direct", partnerRoles.owner);
    partnerSession.set({ hotel: deal.id, role: "owner" });
    router.push("/th/partner");
  };
  const put = (key: keyof typeof c) => (e: { target: { value: string } }) => setV({ ...c, [key]: e.target.value });
  return (
    <main className="flex min-h-screen flex-col items-center bg-canvas px-4 py-10 md:py-14">
      <div className={`${card} w-full max-w-[640px] rounded-[20px] p-6 sm:p-8`}>
        <Logo width={150} className="-ml-1" />
        <p className="mt-6 text-[15px]/[24px] text-muted">คำเชิญสำหรับ</p>
        <h1 className="text-[26px]/[36px] font-bold">{name(deal.id)}</h1>
        <p className="mt-2 text-[15px]/[24px]">ขายห้องพักบน Go More Hub คุณตั้งราคาและจำนวนห้องเอง และเลือกรับการจองได้ทุกครั้ง</p>
        <h2 className="mt-7 text-[17px]/[26px] font-bold">ข้อตกลง</h2>
        <dl className="mt-3 divide-y divide-line border-y border-line text-[15px]/[24px]">
          {[["ค่าคอมมิชชัน", `${deal.commission}% ของยอดที่เข้าพักจริง`], ["ลูกค้าจ่ายเงิน", "ผ่านเว็บ Go More Hub"], ["โอนเงินให้โรงแรม", payoutNames[deal.payout]], ["ตอบคำขอจอง", `ภายใน ${deal.answerHours} ชั่วโมง ไม่ตอบถือว่าไม่รับ`], ["ระยะสัญญา", `${formatDate(deal.start)} ถึง ${formatDate(deal.end)}`]].map(([k, t]) => <div key={k} className="flex flex-wrap justify-between gap-x-4 py-2.5"><dt className="text-muted">{k}</dt><dd className="font-medium">{t}</dd></div>)}
        </dl>
        <h2 className="mt-7 text-[17px]/[26px] font-bold">ผู้ดูแลบัญชี</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <Field label="ชื่อ" className="sm:col-span-2" error={tried && !c.name.trim() ? "ใส่ชื่อ" : undefined}><Input value={c.name} onChange={put("name")} /></Field>
          <Field label="อีเมล" error={tried && !emailOk ? "ใส่อีเมลให้ถูกต้อง" : undefined}><Input type="email" value={c.email} onChange={put("email")} /></Field>
          <Field label="เบอร์โทร" error={tried && c.phone.replace(/\D/g, "").length < 9 ? "ใส่เบอร์โทรให้ครบ" : undefined}><Input type="tel" value={c.phone} onChange={put("phone")} /></Field>
        </div>
        <Checkbox label="ฉันมีสิทธิ์ลงนามแทนโรงแรมและยอมรับข้อตกลงนี้" className="mt-5 text-[15px]/[24px]" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        {tried && !agree && <p role="alert" className="mt-1 text-[13px]/[20px] text-[#a01323]">ต้องยอมรับข้อตกลงก่อน</p>}
        <button type="button" onClick={accept} className={`${button.primary} mt-6 h-12! w-full text-[16px]!`}>รับคำเชิญและเริ่มตั้งค่า</button>
      </div>
    </main>
  );
}

function Setup({ deal }: { deal: Deal }) {
  const h = site.merge(site.store.use()).hotels.find((x) => x.id === deal.id);
  const steps: [string, string, string, boolean][] = [
    ["เพิ่มห้องและราคา", "อย่างน้อย 1 ห้อง", "/th/partner/rooms", deal.rooms.some((r) => r.on)],
    ["ใส่บัญชีรับเงิน", "ใช้โอนรายรับให้โรงแรม", "/th/partner/settings", Boolean(deal.bank.bank && deal.bank.name && deal.bank.number)],
    ["ตรวจคำอธิบายและรูป", "ผู้จองเห็นในหน้าที่พัก", "/th/partner/hotel", Boolean(h?.overview.trim())],
  ];
  const left = steps.filter(([, , , ok]) => !ok).length;
  return (
    <Card title="ตั้งค่าให้ครบก่อนเปิดขาย" about={left ? `เหลืออีก ${left} ข้อ` : "ครบแล้ว ส่งให้ทีมงานตรวจได้เลย"} action={<EditButton kind="primary" disabled={left > 0} onClick={() => { saveDeal(deal.id, { status: "review", fix: undefined }); addLog("ส่งโรงแรมให้ตรวจ", "direct", partnerRoles.owner); toast("ส่งให้ทีมงานตรวจแล้ว"); }}>ส่งให้ทีมงานตรวจ</EditButton>} flush>
      {deal.fix && <p className="mx-5 mb-4 rounded-xl bg-[#fff4dc] px-4 py-3 text-[14px]/[22px] text-[#6f4a00]"><b className="font-semibold">ทีมงานขอให้แก้:</b> {deal.fix}</p>}
      <ol className="border-t border-line">
        {steps.map(([t, a, href, ok]) => (
          <li key={t} className="border-b border-line last:border-0">
            <Link href={href} className="flex items-center gap-3.5 px-5 py-3.5 hover:bg-soft">
              <span className={`grid size-7 shrink-0 place-items-center rounded-full ${ok ? "bg-[#e3f4ec] text-[#0b5f41]" : "bg-soft text-muted"}`}>{ok ? <Check size={16} /> : <Circle size={14} />}</span>
              <span className="flex-1"><b className="block text-[15px]/[24px] font-semibold">{t}</b><span className="text-[14px]/[22px] text-muted">{a}</span></span>
              <ChevronRight size={18} className="text-muted" />
            </Link>
          </li>
        ))}
      </ol>
    </Card>
  );
}

const notes: Partial<Record<Deal["status"], string>> = {
  review: "ทีมงานกำลังตรวจข้อมูล ปกติใช้เวลาไม่เกิน 2 วันทำการ ระหว่างนี้ยังแก้ราคาและห้องได้",
  paused: "ทีมงานพักการขายโรงแรมนี้ไว้ ผู้จองจะยังไม่เห็นห้องของคุณ การจองเดิมยังต้องดูแลตามปกติ",
  ended: "สัญญาจบแล้ว ผู้จองใหม่จองไม่ได้ แต่ยังดูการจองและรายรับเดิมได้",
};

function Short({ title, list, empty }: { title: string; list: Booking[]; empty: string }) {
  return (
    <Card title={title} flush>
      <ul className="border-t border-line">
        {list.map((b) => (
          <li key={b.id} className="border-b border-line last:border-0">
            <Link href={`/th/partner/bookings/view?id=${b.id}`} className="flex min-h-[62px] items-center gap-3 px-5 py-2.5 text-[14px]/[22px] hover:bg-soft">
              <span className="min-w-0 flex-1"><b className="block text-[15px]/[24px] font-semibold">{b.guest.name}</b><span className="block text-muted">{b.roomName} · {guestText(b)}</span></span>
              <StatusBadge b={b} /><ChevronRight size={16} className="text-muted" />
            </Link>
          </li>
        ))}
        {!list.length && <li className="px-5 py-8 text-center text-[14px]/[22px] text-muted">{empty}</li>}
      </ul>
    </Card>
  );
}

export function PartnerOverview({ deal }: { deal: Deal }) {
  const owner = partnerSession.use()?.role === "owner";
  const today = todayIso();
  const list = useBookings().filter((b) => b.hotel === deal.id);
  const waiting = list.filter((b) => b.status === "pending").sort((a, b) => a.answerBy - b.answerBy);
  const coming = list.filter((b) => b.status === "confirmed");
  const due = list.filter((b) => money(b).due).reduce((a, b) => a + money(b).net, 0);
  const note = notes[deal.status] ?? (deal.open ? "" : "คุณปิดรับจองอยู่ ผู้จองจึงไม่เห็นห้องของโรงแรม เปิดคืนได้ที่หน้าตั้งค่า");
  return (
    <Page title="ภาพรวม" preview={deal.status === "live" ? hotelHref(deal.id) : ""}>
      {note && <p className="rounded-xl bg-[#fff4dc] px-5 py-3.5 text-[15px]/[24px] text-[#6f4a00]">{note}</p>}
      {deal.status === "setup" ? <Setup deal={deal} /> : (
        <>
          <Tiles items={[["รอคุณรับ", `${waiting.length}`, waiting[0] ? `ใกล้หมดเวลาสุด ${leftText(waiting[0])}` : "ไม่มีคำขอค้าง"], ["กำลังจะมา", `${coming.length}`, "การจองที่ยืนยันแล้ว"], owner ? ["รอโอนเข้าบัญชี", baht(due, 0), "หลังหักค่าคอมมิชชัน"] : ["เข้าพักอยู่", `${list.filter((b) => b.status === "staying").length}`, "การจอง"]]} />
          <Card title="คำขอที่รอรับ" about="ไม่ตอบภายในเวลา คำขอจะหมดอายุและผู้จองได้เงินคืน" action={<TextLink href="/th/partner/bookings">ดูการจองทั้งหมด</TextLink>} flush>
            <ul className="border-t border-line">
              {waiting.map((b) => (
                <li key={b.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line px-5 py-4 last:border-0">
                  <div className="min-w-0 flex-1 basis-[260px] text-[14px]/[22px]"><b className="text-[15px]/[24px] font-semibold">{b.guest.name}</b><span className="block">{formatRange(b.checkIn, b.checkOut)} · {b.roomName}</span><span className="block text-muted">{guestText(b)}{b.note && ` · ${b.note}`}</span></div>
                  <div className="text-[14px]/[22px]"><b className="block text-[17px]/[26px]">{baht(b.total, 0)}</b><span className="font-medium text-[#6f4a00]">{leftText(b)}</span></div>
                  <Link href={`/th/partner/bookings/view?id=${b.id}`} className={button.primary}>ตรวจและตอบ</Link>
                </li>
              ))}
              {!waiting.length && <li className="px-5 py-8 text-center text-[14px]/[22px] text-muted">ไม่มีคำขอค้าง</li>}
            </ul>
          </Card>
          <div className="grid items-start gap-5 xl:grid-cols-2">
            <Short title="เช็กอินวันนี้" list={coming.filter((b) => b.checkIn <= today)} empty="วันนี้ไม่มีคนเช็กอิน" />
            <Short title="เช็กเอาต์วันนี้" list={list.filter((b) => b.status === "staying" && b.checkOut <= today)} empty="วันนี้ไม่มีคนเช็กเอาต์" />
          </div>
        </>
      )}
    </Page>
  );
}

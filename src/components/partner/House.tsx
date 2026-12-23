"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { baht, hotelHref } from "@/lib/data";
import { formatDate } from "@/lib/dates";
import { money, nextPayout, partnerRoles, payoutNames, useBookings, type Deal, type PartnerRole } from "@/lib/direct";
import { site, type HotelData } from "@/lib/settings";
import { IncomeTable, sumNet, Tiles } from "../admin/BookingDesk";
import { AmenityCard, Photos } from "../admin/Hotels";
import { Card, EditButton, Empty, Field, Input, Page, RemoveButton, SaveBar, Select, Tabs, TextArea, Toggle, useDraft } from "../admin/ui";
import { useDeal } from "./deal";

export function HotelInfo({ deal: { id } }: { deal: Deal }) {
  const d = useDraft(site, ["hotels"], "แก้ข้อมูลโรงแรม");
  const all = site.merge(site.store.use());
  const [tab, setTab] = useState("info");
  const h = d.value.hotels.find((x) => x.id === id);
  if (!h) return <Page title="ข้อมูลโรงแรม"><Card><Empty>ทีมงานนำที่พักนี้ออกจากระบบแล้ว</Empty></Card></Page>;
  const set = (patch: Partial<HotelData>) => d.set({ hotels: d.value.hotels.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  return (
    <Page title="ข้อมูลโรงแรม" preview={hotelHref(id)}>
      <Tabs label="ส่วนของข้อมูล" items={[["info", "ข้อมูล"], ["photos", "รูป"]]} value={tab} onChange={setTab} />
      {tab === "photos" ? <Photos h={h} set={set} /> : (
        <div className="grid items-start gap-5 xl:grid-cols-[1fr_340px]">
          <div className="flex min-w-0 flex-col gap-5">
            <Card title="คำอธิบาย"><Field label="โชว์ในหัวข้อภาพรวมของหน้าที่พัก"><TextArea rows={5} value={h.overview} onChange={(e) => set({ overview: e.target.value })} /></Field></Card>
            <AmenityCard h={h} set={set} all={all} />
          </div>
          <Card title="ข้อมูลที่ทีมงานดูแล" about="ถ้าต้องแก้ ให้ติดต่อทีมงาน">
            <dl className="flex flex-col gap-3 text-[15px]/[24px]">{[["ชื่อโรงแรม", h.name], ["ระดับดาว", `${h.stars} ดาว`], ["ที่อยู่ที่แสดง", h.address]].map(([k, v]) => <div key={k}><dt className="text-[13px]/[20px] text-muted">{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl>
          </Card>
        </div>
      )}
      <SaveBar draft={d} />
    </Page>
  );
}

export function Income({ deal }: { deal: Deal }) {
  const [tab, setTab] = useState("due");
  const list = useBookings().filter((b) => b.hotel === deal.id).sort((a, b) => b.checkOut.localeCompare(a.checkOut));
  const due = list.filter((b) => money(b).due);
  const coming = list.filter((b) => ["confirmed", "staying"].includes(b.status));
  const paid = list.filter((b) => b.paid);
  const shown = { due, coming, paid }[tab]!;
  return (
    <Page title="รายรับ" preview="" about={`โอนเข้า ${deal.bank.bank || "บัญชีที่ยังไม่ได้ตั้ง"} ${deal.bank.number} · ${payoutNames[deal.payout]}`}>
      <Tiles items={[["รอโอน", baht(sumNet(due), 0), due.length ? `รอบถัดไป ${formatDate(nextPayout(deal))}` : "ไม่มียอดรอโอน"], ["ยังไม่เช็กเอาต์", baht(sumNet(coming), 0), `${coming.length} การจอง`], ["โอนแล้ว", baht(sumNet(paid), 0), `${paid.length} การจอง`]]} />
      <Tabs label="กลุ่มรายรับ" items={[["due", "รอโอน"], ["coming", "ยังไม่เช็กเอาต์"], ["paid", "โอนแล้ว"]]} value={tab} onChange={setTab} />
      <Card flush className="overflow-hidden">{shown.length ? <IncomeTable key={tab} list={shown} url={(b) => `/th/partner/bookings/view?id=${b}`} /> : <Empty>ยังไม่มีรายการในกลุ่มนี้</Empty>}</Card>
    </Page>
  );
}

export function PartnerSettings({ deal: { id } }: { deal: Deal }) {
  const { draft, deal, set } = useDeal(id, "แก้ตั้งค่าโรงแรม");
  const mail = /^\S+@\S+\.\S+$/;
  const error = !mail.test(deal.contact.email) || deal.staff.some((s) => !mail.test(s.email)) ? "ใส่อีเมลให้ถูกต้อง" : deal.staff.some((s) => !s.name.trim()) ? "ใส่ชื่อของทุกคนที่เข้าใช้" : undefined;
  const contact = (key: keyof Deal["contact"]) => ({ value: deal.contact[key], onChange: (e: { target: { value: string } }) => set({ contact: { ...deal.contact, [key]: e.target.value } }) });
  const bank = (key: keyof Deal["bank"]) => ({ value: deal.bank[key], onChange: (e: { target: { value: string } }) => set({ bank: { ...deal.bank, [key]: e.target.value } }) });
  const person = (i: number, patch: Partial<Deal["staff"][number]>) => set({ staff: deal.staff.map((s, k) => (k === i ? { ...s, ...patch } : s)) });
  const owners = deal.staff.filter((s) => s.role === "owner").length;
  return (
    <Page title="ตั้งค่า" preview="">
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Card title="การรับจอง">
          <Toggle on={deal.open} onChange={(open) => set({ open })} label="เปิดรับจอง" text={<>เปิดรับจอง<span className="block text-[13px]/[20px] text-muted">ปิดแล้วทุกห้องหายจากหน้าเว็บ การจองเดิมยังอยู่</span></>} />
          <Field label="ต้องจองล่วงหน้า" hint={`ต้องตอบคำขอภายใน ${deal.answerHours} ชั่วโมงตามสัญญา`}><Select value={deal.leadDays} onChange={(e) => set({ leadDays: Number(e.target.value) })} options={[1, 2, 3, 7].map((n): [string, string] => [`${n}`, `อย่างน้อย ${n} วัน`])} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="เช็กอินตั้งแต่"><Input type="time" value={deal.checkIn} onChange={(e) => set({ checkIn: e.target.value || deal.checkIn })} /></Field>
            <Field label="เช็กเอาต์ก่อน"><Input type="time" value={deal.checkOut} onChange={(e) => set({ checkOut: e.target.value || deal.checkOut })} /></Field>
          </div>
        </Card>
        <Card title="ผู้ติดต่อ" about="ผู้จองเห็นเบอร์โทรนี้หลังโรงแรมรับการจอง">
          <Field label="ชื่อ"><Input {...contact("name")} /></Field>
          <Field label="อีเมลที่รับแจ้งการจองใหม่"><Input type="email" {...contact("email")} /></Field>
          <Field label="เบอร์โทร"><Input type="tel" {...contact("phone")} /></Field>
        </Card>
        <Card title="บัญชีรับเงิน" about={`หักค่าคอมมิชชัน ${deal.commission}% แล้วโอน${payoutNames[deal.payout]}`}>
          <Field label="ธนาคาร"><Select value={deal.bank.bank} onChange={(e) => set({ bank: { ...deal.bank, bank: e.target.value } })} options={[["", "เลือกธนาคาร"], ...["กรุงเทพ", "กรุงไทย", "กรุงศรีอยุธยา", "กสิกรไทย", "ทหารไทยธนชาต", "ไทยพาณิชย์", "ออมสิน"].map((b): [string, string] => [b, b])]} /></Field>
          <Field label="ชื่อบัญชี"><Input {...bank("name")} /></Field>
          <Field label="เลขที่บัญชี"><Input inputMode="numeric" {...bank("number")} /></Field>
        </Card>
        <Card title="คนที่เข้าใช้" about="พนักงานต้อนรับเห็นเฉพาะการจองและปฏิทิน ไม่เห็นรายรับ" action={<EditButton onClick={() => set({ staff: [...deal.staff, { id: `s${Date.now().toString(36)}`, name: "", email: "", role: "front" }] })}><Plus size={17} />เพิ่มคน</EditButton>}>
          <ul className="flex flex-col gap-4">
            {deal.staff.map((s, i) => (
              <li key={s.id} className="grid grid-cols-[1fr_auto] gap-2.5 border-b border-line pb-4 last:border-0 last:pb-0">
                <Input aria-label={`ชื่อคนที่ ${i + 1}`} placeholder="ชื่อ" value={s.name} onChange={(e) => person(i, { name: e.target.value })} />
                <RemoveButton name={s.name || `คนที่ ${i + 1}`} disabled={s.role === "owner" && owners === 1} onClick={() => set({ staff: deal.staff.filter((x) => x.id !== s.id) })} />
                <Input aria-label={`อีเมลคนที่ ${i + 1}`} type="email" placeholder="name@example.com" value={s.email} onChange={(e) => person(i, { email: e.target.value.trim() })} />
                <span />
                <Select aria-label={`บทบาทคนที่ ${i + 1}`} disabled={s.role === "owner" && owners === 1} value={s.role} onChange={(e) => person(i, { role: e.target.value as PartnerRole })} options={Object.entries(partnerRoles)} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <SaveBar draft={draft} error={error} />
    </Page>
  );
}

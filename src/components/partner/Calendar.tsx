"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { addDays, formatDate, formatRange, MONTHS, nightsBetween, parts, todayIso, toIso } from "@/lib/dates";
import { bookingStore, booked, dayOf, type Day, type Deal } from "@/lib/direct";
import { button, Card, EditButton, Empty, Field, Input, Page, SaveBar, Tabs, TextLink } from "../admin/ui";
import { Checkbox } from "../ui";
import { useDeal } from "./deal";

const week = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];

/** ตั้งราคา จำนวนห้อง และปิดขายรายวัน เลือกวันแรกแล้วกดวันสุดท้ายเพื่อแก้ทีละช่วง */
export function Calendar({ deal: { id } }: { deal: Deal }) {
  const { draft, deal, set } = useDeal(id, "แก้ปฏิทินราคา");
  const list = bookingStore.use() ?? [];
  const today = todayIso();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [pickedRoom, setRoom] = useState("");
  const [range, setRange] = useState<[string, string] | null>(null);
  const rooms = deal.rooms.filter((r) => r.on);
  const room = rooms.find((r) => r.id === pickedRoom) ?? rooms[0];
  if (!room) return <Page title="ปฏิทินราคา"><Card><Empty>ยังไม่มีห้องที่เปิดขาย <TextLink href="/th/partner/rooms">เพิ่มห้องก่อน</TextLink></Empty></Card></Page>;

  const { y, m } = parts(`${month}-01`);
  const first = `${month}-01`;
  const blanks = new Date(`${first}T00:00Z`).getUTCDay();
  const days = Array.from({ length: new Date(Date.UTC(y, m + 1, 0)).getUTCDate() }, (_, i) => toIso(y, m, i + 1));
  const go = (n: number) => setMonth(toIso(y, m + n, 1).slice(0, 7));
  const pick = (day: string) => setRange(!range || range[0] !== range[1] ? [day, day] : day < range[0] ? [day, range[0]] : [range[0], day]);
  const inRange = (day: string) => Boolean(range && range[0] <= day && day <= range[1]);
  const apply = (patch: Day | null) => {
    if (!range) return;
    const next = { ...deal.days[room.id] };
    for (let day = range[0]; day <= range[1]; day = addDays(day, 1)) {
      if (!patch) delete next[day];
      else {
        // ห้ามลดจำนวนห้องต่ำกว่าที่มีคนจองไปแล้ว
        const taken = booked(list, id, room.id, day);
        next[day] = { ...next[day], ...patch, ...(patch.units !== undefined && { units: Math.max(patch.units, taken) }) };
      }
    }
    set({ days: { ...deal.days, [room.id]: next } });
    setRange(null);
  };
  return (
    <Page title="ปฏิทินราคา" preview="" about="กดวันแรก แล้วกดวันสุดท้ายเพื่อแก้หลายวันพร้อมกัน ราคาต่อคืนรวมภาษีแล้ว">
      <Tabs label="ห้อง" items={rooms.map((r) => [r.id, r.name])} value={room.id} onChange={(r) => { setRoom(r); setRange(null); }} />
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_320px]">
        <Card flush>
          <div className="flex items-center justify-between px-3 py-3 sm:px-5">
            <button type="button" aria-label="เดือนก่อนหน้า" disabled={month <= today.slice(0, 7)} onClick={() => go(-1)} className={`${button.plain} w-10 px-0!`}><ChevronLeft size={18} /></button>
            <h2 aria-live="polite" className="text-[17px]/[26px] font-bold">{MONTHS[m]} {y}</h2>
            <button type="button" aria-label="เดือนถัดไป" onClick={() => go(1)} className={`${button.plain} w-10 px-0!`}><ChevronRight size={18} /></button>
          </div>
          <div aria-hidden className="grid grid-cols-7 border-y border-line bg-soft text-center text-[13px]/[34px] text-muted">{week.map((w) => <span key={w}>{w}</span>)}</div>
          <div className="grid grid-cols-7 overflow-hidden rounded-b-2xl [&>*]:border-r [&>*]:border-b [&>*]:border-line [&>*:nth-child(7n)]:border-r-0">
            {Array.from({ length: blanks }, (_, i) => <span key={i} className="bg-canvas" />)}
            {days.map((day) => {
              const d = dayOf(deal, room, day);
              const left = Math.max(0, d.units - booked(list, id, room.id, day));
              const past = day < today;
              const state = d.closed ? "ปิดขาย" : left ? `เหลือ ${left}/${d.units}` : "เต็ม";
              return (
                <button
                  key={day}
                  type="button"
                  disabled={past}
                  aria-pressed={inRange(day)}
                  aria-label={`${formatDate(day)} ราคา ${d.price} บาท ${state}`}
                  onClick={() => pick(day)}
                  className={`flex h-[74px] min-w-0 flex-col items-start justify-between px-1.5 py-1.5 text-left -outline-offset-2 disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted sm:h-[88px] sm:px-2.5 sm:py-2 ${inRange(day) ? "bg-tint ring-2 ring-primary ring-inset" : d.closed && !past ? "bg-[#eaf0f3]" : "enabled:hover:bg-soft"}`}
                >
                  <span className={`text-[13px]/[18px] ${day === today ? "grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary px-1 font-semibold text-white" : "text-muted"}`}>{parts(day).d}</span>
                  {!past && (
                    <span className="min-w-0 max-w-full">
                      <span className={`block text-[13px]/[18px] font-semibold sm:text-[15px]/[22px] ${d.closed ? "text-muted line-through" : d.custom ? "text-link" : ""}`}>{d.price.toLocaleString("en-US")}</span>
                      <span className={`block truncate text-[11px]/[15px] sm:text-[12.5px]/[18px] ${!d.closed && !left ? "font-semibold text-[#a01323]" : "text-muted"}`}><span className="max-sm:hidden">{state}</span><span className="sm:hidden">{d.closed ? "ปิด" : left ? `${left} ห้อง` : "เต็ม"}</span></span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </Card>
        {range ? <Edit key={range.join() + room.id} range={range} now={dayOf(deal, room, range[0])} onApply={apply} onClose={() => setRange(null)} /> : (
          <Card title="ราคาปกติของห้องนี้" action={<TextLink href={`/th/partner/rooms/edit?id=${room.id}`}>แก้ไข</TextLink>}>
            <dl className="flex flex-col gap-2.5 text-[15px]/[24px]">
              {[["วันอาทิตย์ถึงพฤหัสบดี", `฿${room.price.toLocaleString("en-US")}`], ["วันศุกร์และเสาร์", `฿${room.weekend.toLocaleString("en-US")}`], ["ห้องที่ให้ขายต่อคืน", `${room.units} ห้อง`]].map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
            </dl>
            <p className="border-t border-line pt-3 text-[13px]/[20px] text-muted">ราคาสีฟ้าคือวันที่ตั้งราคาหรือจำนวนห้องไว้เอง</p>
          </Card>
        )}
      </div>
      <SaveBar draft={draft} />
    </Page>
  );
}

function Edit({ range, now, onApply, onClose }: { range: [string, string]; now: ReturnType<typeof dayOf>; onApply: (patch: Day | null) => void; onClose: () => void }) {
  const [v, setV] = useState({ price: `${now.price}`, units: `${now.units}`, closed: now.closed });
  const digits = (key: "price" | "units") => (e: { target: { value: string } }) => setV({ ...v, [key]: e.target.value.replace(/\D/g, "") });
  const one = range[0] === range[1];
  return (
    <Card title={one ? formatDate(range[0]) : formatRange(range[0], range[1])} about={one ? "กดอีกวันเพื่อเลือกเป็นช่วง" : `${nightsBetween(range[0], range[1]) + 1} วัน`}>
      <Field label="ราคาต่อคืน (บาท)"><Input inputMode="numeric" value={v.price} onChange={digits("price")} disabled={v.closed} /></Field>
      <Field label="ห้องที่ให้ขาย" hint="นับรวมห้องที่จองไปแล้ว ตั้งต่ำกว่าที่จองไปแล้วไม่ได้"><Input inputMode="numeric" value={v.units} onChange={digits("units")} disabled={v.closed} /></Field>
      <Checkbox label="ปิดขายวันนี้" className="text-[15px]/[24px]" checked={v.closed} onChange={(e) => setV({ ...v, closed: e.target.checked })} />
      <p className="-mt-2 text-[13px]/[20px] text-muted">การจองที่รับไปแล้วไม่ถูกยกเลิก</p>
      <div className="flex flex-wrap gap-2.5">
        <EditButton kind="primary" disabled={!v.closed && (!Number(v.price) || v.units === "")} onClick={() => onApply({ price: Number(v.price) || now.price, units: Number(v.units), closed: v.closed })}>ใช้กับ{one ? "วันนี้" : "ช่วงนี้"}</EditButton>
        <EditButton onClick={() => onApply(null)}>ใช้ราคาปกติ</EditButton>
        <button type="button" onClick={onClose} className="h-10 px-2 text-[14px] font-semibold text-link hover:underline">ยกเลิก</button>
      </div>
    </Card>
  );
}

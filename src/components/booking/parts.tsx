"use client";

import { Check, Clock, X } from "lucide-react";
import type { ReactNode } from "react";
import { baht } from "@/lib/data";
import { addDays, formatDate, formatRange, todayIso } from "@/lib/dates";
import { byNames, formatTime, statusNames, type Booking, type Quote } from "@/lib/direct";
import { Badge } from "../admin/ui";

// ชิ้นส่วนของการจองที่ผู้จอง โรงแรม และทีมงานเห็นเหมือนกัน

export const StatusBadge = ({ b }: { b: Booking }) => <Badge tone={statusNames[b.status].tone}>{statusNames[b.status].name}</Badge>;

/** เงื่อนไขยกเลิกแบบที่คนอ่านแล้วรู้ว่าตอนนี้ยังยกเลิกฟรีได้ไหม */
export function cancelText(freeUntil: string | null) {
  if (freeUntil === null) return "คืนเงินไม่ได้หลังโรงแรมรับการจอง";
  return freeUntil >= todayIso() ? `ยกเลิกฟรีถึง ${formatDate(freeUntil)}` : `เลยวันยกเลิกฟรีแล้ว (${formatDate(freeUntil)})`;
}

/** ราคาแยกตามคืน รวมคืนที่ราคาเท่ากันเป็นบรรทัดเดียว */
export function PriceLines({ q, children }: { q: Quote | Booking; children?: ReactNode }) {
  const groups: { from: number; n: number; price: number }[] = [];
  q.nights.forEach((price, i) => {
    const last = groups.at(-1);
    if (last?.price === price) last.n++;
    else groups.push({ from: i, n: 1, price });
  });
  return (
    <dl className="flex flex-col gap-2 text-[14px]/[22px]">
      {groups.map((g) => (
        <div key={g.from} className="flex justify-between gap-4">
          <dt className="text-muted">{groups.length > 1 && `${formatRange(addDays(q.checkIn, g.from), addDays(q.checkIn, g.from + g.n), { year: false })} · `}{baht(g.price, 0)} × {g.n} คืน × {q.rooms} ห้อง</dt>
          <dd>{baht(g.price * g.n * q.rooms, 0)}</dd>
        </div>
      ))}
      <div className="flex items-baseline justify-between gap-4 border-t border-line pt-3">
        <dt className="text-[15px]/[24px] font-semibold">รวมทั้งหมด</dt>
        <dd className="text-[22px]/[30px] font-bold">{baht(q.total, 0)}</dd>
      </div>
      {children}
    </dl>
  );
}

const bad = ["ไม่รับ", "ยกเลิก", "หมดเวลา", "ไม่มา"];
/** ประวัติของการจอง ใหม่สุดอยู่ล่าง */
export function Timeline({ b }: { b: Booking }) {
  return (
    <ol className="flex flex-col">
      {b.log.map((l, i) => {
        const wrong = bad.some((w) => l.what.includes(w));
        const last = i === b.log.length - 1 && b.status !== "pending";
        return (
          <li key={i} className="relative flex gap-3 pb-4 last:pb-0">
            {!last && <span aria-hidden className="absolute top-6 bottom-0 left-[11px] w-0.5 bg-line" />}
            <span className={`relative grid size-6 shrink-0 place-items-center rounded-full ${wrong ? "bg-[#fdeaec] text-[#a01323]" : "bg-[#e3f4ec] text-[#0b5f41]"}`}>{wrong ? <X size={14} /> : <Check size={14} />}</span>
            <span className="text-[14px]/[22px]"><span className="block font-medium">{l.what}</span><span className="text-[13px]/[20px] text-muted">{byNames[l.by]} · {formatTime(l.at)}</span></span>
          </li>
        );
      })}
      {b.status === "pending" && (
        <li className="flex gap-3">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#fff4dc] text-[#6f4a00]"><Clock size={14} /></span>
          <span className="text-[14px]/[22px]"><span className="block font-medium">รอโรงแรมรับ</span><span className="text-[13px]/[20px] text-muted">ภายใน {formatTime(b.answerBy)}</span></span>
        </li>
      )}
    </ol>
  );
}

export const Facts = ({ items }: { items: [string, ReactNode][] }) => (
  <dl className="grid gap-x-8 gap-y-3.5 text-[15px]/[24px] sm:grid-cols-2">
    {items.map(([k, v]) => <div key={k} className="min-w-0"><dt className="text-[13px]/[20px] text-muted">{k}</dt><dd className="font-medium wrap-break-word">{v}</dd></div>)}
  </dl>
);

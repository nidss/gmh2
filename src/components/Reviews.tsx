"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { scoreLabel, type HotelReviews, type ReviewSource } from "@/lib/reviews";
import { ProviderLogo } from "./Brand";
import { card } from "./ui";

const sources: ReviewSource[] = ["agoda", "booking", "trip"];
const PER_PAGE = 10;
const num = (n: number) => n.toLocaleString("en-US");

/** คะแนน คำสรุป และจำนวนรีวิว กดแล้วไปที่ section รีวิว */
export function ReviewSummary({ data, href, className = "" }: { data: HotelReviews; href: string; className?: string }) {
  return (
    <Link href={href} className={`group flex w-fit items-center gap-2 ${className}`}>
      <span className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-success text-[14px] font-bold text-white">{data.score.toFixed(1)}</span>
      <span className="flex min-w-0 flex-wrap items-center gap-x-2 whitespace-nowrap">
        <span className="text-[15px]/[23px] font-semibold group-hover:text-link">{scoreLabel(data.score)}</span>
        <span className="text-[14px]/[22px] text-muted">{num(data.total)} รีวิว</span>
      </span>
    </Link>
  );
}

export function Reviews({ data: sum }: { data: HotelReviews }) {
  const [source, setSource] = useState<ReviewSource | null>(null);
  const [more, setMore] = useState(false);
  const [page, setPage] = useState(1);
  const total = source ? sum.bySource[source] : sum.total;
  const pages = Math.ceil(total / PER_PAGE);
  const all = sum.list.filter((r) => !source || r.source === source);
  const list = page > 1 ? [] : more ? all : all.slice(0, 5);
  const pill = "flex h-[38px] items-center gap-2 rounded-[19px] border px-4 text-[14px]/[22px] whitespace-nowrap";
  const go = (n: number) => {
    setPage(n);
    document.getElementById("review-list")?.scrollIntoView({ block: "start" });
  };
  const near = page <= 2 ? [1, 2, 3] : page >= pages - 1 ? [pages - 2, pages - 1, pages] : [page - 1, page, page + 1];
  const numbers = [...new Set([1, ...near, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const box = "grid size-11 place-items-center rounded-[10px] border text-[15px] font-medium";

  return (
    <section id="reviews" className="flex scroll-mt-6 flex-col gap-4">
      <h2 className="text-[24px]/[34px] font-bold tracking-[-0.3px]">รีวิวผู้เข้าพัก</h2>
      <div className={`${card} flex flex-col gap-5 rounded-[20px] p-4 md:p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-3.5">
            <span className="grid size-16 place-items-center rounded-[9px] bg-success text-[25px]/[35px] font-bold text-white">{sum.score.toFixed(1)}</span>
            <div>
              <p className="text-[18px]/[28px] font-bold">{scoreLabel(sum.score)}</p>
              <p className="text-[14px]/[22px] text-muted">{num(sum.total)} รีวิวจาก 3 เว็บ</p>
            </div>
          </div>
          <dl className="grid w-full grid-cols-2 gap-x-6 gap-y-3.5 md:w-[524px]">
            {sum.bars.map(([name, score]) => (
              <div key={name} className="flex flex-wrap justify-between gap-y-1.5 text-[14px]/[22px]">
                <dt>{name}</dt>
                <dd className="font-semibold">{score.toFixed(1)}</dd>
                <span aria-hidden className="h-1.5 w-full rounded-[3px] bg-tint"><span className="block h-full rounded-[3px] bg-primary" style={{ width: `${score * 10}%` }} /></span>
              </div>
            ))}
          </dl>
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto" role="group" aria-label="กรองรีวิวตามเว็บ">
          {[null, ...sources].map((s) => {
            const on = s === source;
            return (
              <button key={s ?? "all"} type="button" aria-pressed={on} onClick={() => { setSource(s); setPage(1); }} className={`${pill} ${on ? (s ? "border-primary bg-tint font-semibold" : "border-primary bg-primary font-semibold text-white") : "border-line hover:bg-soft"}`}>
                {s ? <><ProviderLogo id={s} size={22.1} />{num(sum.bySource[s])}</> : `ทั้งหมด ${num(sum.total)}`}
              </button>
            );
          })}
        </div>
        <div id="review-list" className="scroll-mt-6">
          {list.map((r) => (
            <article key={r.when} className="flex flex-col gap-2.5 border-t border-line py-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className={`grid size-9 place-items-center rounded-[9px] text-[14px] font-bold text-white ${r.score < 6 ? "bg-muted" : "bg-success"}`}>{r.score.toFixed(1)}</span>
                <span className="text-[16px]/[24px] font-semibold">{scoreLabel(r.score)}</span>
                <span className="text-[14px]/[22px] text-muted">{r.author} · {r.when}</span>
                <span className="ml-auto flex items-center gap-2 text-[14px]/[22px] text-muted">รีวิวจาก<ProviderLogo id={r.source} size={23.8} /></span>
              </div>
              <p lang={r.lang} className="text-[16px]/[26px]">{r.text}</p>
            </article>
          ))}
          {page > 1 && <p className="border-t border-line py-10 text-center text-[15px]/[24px] text-muted">ข้อมูลตัวอย่างมีรีวิวเฉพาะหน้าแรก</p>}
          {!more ? (
            <button type="button" onClick={() => setMore(true)} className="mt-3 h-[46px] rounded-[11px] border border-ink px-5 text-[15px] font-semibold hover:bg-soft">ดูรีวิวเพิ่มเติม</button>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <p className="text-[14px]/[22px] text-muted">รีวิว {num((page - 1) * PER_PAGE + 1)}-{num(Math.min(page * PER_PAGE, total))} จาก {num(total)}</p>
              <nav aria-label="หน้ารีวิว" className="flex flex-wrap items-center gap-1.5">
                <button type="button" aria-label="หน้าก่อน" disabled={page === 1} onClick={() => go(page - 1)} className={`${box} border-line disabled:opacity-40`}><ChevronLeft size={18} /></button>
                {numbers.map((n, i) => (
                  <span key={n} className="flex items-center gap-1.5">
                    {i > 0 && n - numbers[i - 1] > 1 && <span className="px-1 text-muted">…</span>}
                    <button type="button" aria-current={n === page ? "page" : undefined} onClick={() => go(n)} className={`${box} ${n === page ? "border-primary bg-primary text-white" : "border-line hover:bg-soft"}`}>{n}</button>
                  </span>
                ))}
                <button type="button" aria-label="หน้าถัดไป" disabled={page === pages} onClick={() => go(page + 1)} className={`${box} border-line disabled:opacity-40`}><ChevronRight size={18} /></button>
              </nav>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

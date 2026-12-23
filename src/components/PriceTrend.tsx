"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { baht, type Hotel } from "@/lib/data";
import { addDays, formatDate, formatMonth, parts, todayIso } from "@/lib/dates";
import { priceHistory, slopes } from "@/lib/priceTrend";
import { card } from "./ui";

const ranges = [{ label: "1 เดือน", days: 30 }, { label: "3 เดือน", days: 91 }, { label: "6 เดือน", days: 182 }, { label: "1 ปี", days: 365 }];
const H = 280;
const pad = { top: 14, right: 14, bottom: 32, left: 54 };

export function PriceTrend({ hotel }: { hotel: Hotel }) {
  const [range, setRange] = useState(ranges[3]);
  const prices = priceHistory(hotel).slice(-range.days - 1);
  const now = prices[prices.length - 1];
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const average = prices.reduce((a, b) => a + b, 0) / prices.length;
  const diff = Math.round((1 - now / average) * 100);
  return (
    <section id="trend" className="flex scroll-mt-6 flex-col gap-4">
      <h2 className="text-[24px]/[34px] font-bold tracking-[-0.3px]">เทรนด์ราคาโรงแรม</h2>
      <div className={`${card} flex flex-col gap-5 rounded-[20px] p-4 md:p-6`}>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div>
            <p className="text-[14px]/[22px] text-muted">ราคาต่ำสุดวันนี้</p>
            <p className="text-[28px]/[38px] font-bold tracking-[-0.5px]">{baht(now, 0)}</p>
            <p className="text-[14px]/[22px]">{diff === 0 ? "ใกล้เคียง" : diff > 0 ? "ถูกกว่า" : "แพงกว่า"}ราคาเฉลี่ย {range.label}{diff !== 0 && <b className="font-semibold"> {Math.abs(diff)}%</b>}</p>
          </div>
          <dl className="flex gap-7 text-[14px]/[22px]">
            {[["ต่ำสุด", low], ["เฉลี่ย", average], ["สูงสุด", high]].map(([k, v]) => (
              <div key={k}><dt className="text-muted">{k}</dt><dd className="text-[16px]/[24px] font-semibold">{baht(Math.round(Number(v)), 0)}</dd></div>
            ))}
          </dl>
        </div>
        <Chart key={range.days} prices={prices} />
        <div role="group" aria-label="ช่วงเวลา" className="mx-auto flex overflow-hidden rounded-[10px] border border-line">
          {ranges.map((r) => (
            <button key={r.days} type="button" aria-pressed={r === range} onClick={() => setRange(r)} className={`h-11 border-l border-line px-3.5 text-[14px] font-semibold whitespace-nowrap -outline-offset-2 first:border-l-0 sm:px-5 ${r === range ? "bg-primary text-white" : "hover:bg-soft"}`}>{r.label}</button>
          ))}
        </div>
        <p className="text-center text-[13px]/[20px] text-muted">ราคาต่ำสุดจากทุกเว็บ ต่อ 1 คืน 1 ห้อง รวมภาษี · ราคาย้อนหลังเป็นข้อมูลตัวอย่าง</p>
      </div>
    </section>
  );
}

function Chart({ prices }: { prices: number[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [at, setAt] = useState<number | null>(null);

  // วันที่ขึ้นกับเครื่องผู้ใช้ จึงวาดหลังรู้ความกว้างจริงบนเบราว์เซอร์เท่านั้น
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, []);

  const last = prices.length - 1;
  const right = w - pad.right;
  const bottom = H - pad.bottom;
  const px = (i: number) => pad.left + (i / last) * (right - pad.left);

  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const step = [50, 100, 200, 250, 500, 1000, 2000].find((s) => (max - min) / s <= 5) ?? 5000;
  const from = Math.floor(min / step) * step;
  const to = Math.max(from + step, Math.ceil(max / step) * step);
  const py = (v: number) => bottom - ((v - from) / (to - from)) * (bottom - pad.top);
  const yTicks = Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);

  const today = w ? todayIso() : "2026-01-01";
  const date = (i: number) => addDays(today, i - last);
  const months = last > 31;
  const marks = prices.map((_, i) => i).filter((i) => (months ? parts(date(i)).d === 1 : (last - i) % 7 === 2));
  const every = Math.max(1, Math.ceil((months ? 80 : 56) / (((months ? 30.4 : 7) / last) * (right - pad.left))));
  const xTicks = marks.reverse().filter((i) => px(i) < right - 26).filter((_, n) => n % every === 0);

  const xs = prices.map((_, i) => px(i));
  const ys = prices.map(py);
  const m = slopes(xs, ys);
  const line = xs.slice(1).reduce((d, x, i) => {
    const h = (x - xs[i]) / 3;
    return `${d}C${[xs[i] + h, ys[i] + h * m[i], x - h, ys[i + 1] - h * m[i + 1], x, ys[i + 1]].map((n) => n.toFixed(1)).join(" ")}`;
  }, `M${xs[0].toFixed(1)} ${ys[0].toFixed(1)}`);

  const clamp = (i: number) => Math.min(last, Math.max(0, i));
  const point = (e: PointerEvent<HTMLDivElement>) =>
    setAt(clamp(Math.round(((e.clientX - e.currentTarget.getBoundingClientRect().left - pad.left) / (right - pad.left)) * last)));
  const key = (e: KeyboardEvent) => {
    const cur = at ?? last;
    const next = { ArrowLeft: cur - 1, ArrowDown: cur - 1, ArrowRight: cur + 1, ArrowUp: cur + 1, PageDown: cur - 30, PageUp: cur + 30, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setAt(clamp(next));
  };
  const shown = at ?? last;

  return (
    <div
      ref={box}
      role="slider"
      tabIndex={0}
      aria-label="กราฟราคาย้อนหลัง ใช้ปุ่มลูกศรเพื่อดูราคาแต่ละวัน"
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={shown}
      aria-valuetext={w ? `${formatDate(date(shown))} ${baht(prices[shown], 0)}` : undefined}
      onPointerDown={point}
      onPointerMove={point}
      onPointerLeave={() => setAt(null)}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && setAt(last)}
      onBlur={() => setAt(null)}
      onKeyDown={key}
      className="relative touch-pan-y rounded-lg select-none"
      style={{ height: H }}
    >
      {w > 0 && (
        <>
          <svg width={w} height={H} aria-hidden className="absolute inset-0 text-[12px]">
            {yTicks.map((v) => (
              <g key={v}>
                <line x1={pad.left} x2={right} y1={py(v)} y2={py(v)} className="stroke-line" />
                <text x={pad.left - 10} y={py(v)} dy="0.35em" textAnchor="end" className="fill-muted">{baht(v, 0)}</text>
              </g>
            ))}
            {xTicks.map((i) => (
              <text key={i} x={px(i)} y={H - 8} textAnchor="middle" className="fill-muted">{months ? formatMonth(date(i)) : formatDate(date(i), false)}</text>
            ))}
            {at !== null && <line x1={px(at)} x2={px(at)} y1={pad.top} y2={bottom} className="stroke-muted" />}
            <path d={line} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className="stroke-primary" />
            <circle cx={px(shown)} cy={py(prices[shown])} r={5} strokeWidth={2} className="fill-primary stroke-white" />
          </svg>
          {at !== null && (
            <div
              aria-hidden
              className="pointer-events-none absolute rounded-[10px] border border-line bg-white px-3 py-2 whitespace-nowrap shadow-[0_6px_18px_rgba(16,52,68,.14)]"
              style={{ top: py(prices[at]) > 90 ? py(prices[at]) - 14 : py(prices[at]) + 14, left: Math.min(right - 58, Math.max(62, px(at))), transform: `translate(-50%, ${py(prices[at]) > 90 ? "-100%" : "0"})` }}
            >
              <p className="text-[16px]/[24px] font-bold">{baht(prices[at], 0)}</p>
              <p className="text-[13px]/[20px] text-muted">{formatDate(date(at))}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import type { Hotel, Photo } from "@/lib/data";
import { itemOf, track } from "@/lib/tracking";

export function Gallery({ hotel, full }: { hotel: Hotel; full: boolean }) {
  const photos = hotel.gallery;
  const [category, setCategory] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const list = category ? photos.filter((p) => p.category === category) : photos;
  const current = list[index] ?? list[0];
  const count = list.length;
  const seen = useRef(false);
  /** นับครั้งแรกที่กดดูรูปในหน้านี้ */
  const look = () => {
    if (!seen.current) track("view_gallery", {}, { items: [itemOf(hotel)] });
    seen.current = true;
  };
  const at = (n: number) => (index + n + count) % count;
  const pick = (c: string | null) => { look(); setCategory(c); setIndex(0); };
  const categories = [...new Set(photos.map((p) => p.category))];
  // รูปข้างสองช่องเป็นรูปถัดไปในชุดทั้งหมดเสมอ
  const main = photos.indexOf(current);
  const side = [1, 2].slice(0, photos.length - 1).map((n) => (main + n) % photos.length);
  const show = (p: Photo) => { look(); setCategory(null); setIndex(photos.indexOf(p)); };
  const arrow = "absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white shadow-[0_1px_5px_rgba(0,0,0,.12)] hover:bg-soft";
  const pill = "h-9 shrink-0 rounded-[18px] px-3.5 text-[14px]/[22px] whitespace-nowrap";

  return (
    <section aria-label="รูปที่พัก" className="mt-6 flex flex-col gap-3 rounded-[20px] border border-line bg-white p-3">
      <div className="flex gap-3">
        <div className="relative h-[260px] min-w-0 flex-1 overflow-hidden rounded-xl md:h-[480px]" aria-live="polite">
          <Image key={main} src={current.src} alt={current.alt} preload className="size-full object-cover" />
          {count > 1 && (
            <>
              <button type="button" aria-label="รูปก่อนหน้า" className={`${arrow} left-4`} onClick={() => { look(); setIndex(at(-1)); }}><ChevronLeft size={20} /></button>
              <button type="button" aria-label="รูปถัดไป" className={`${arrow} right-4`} onClick={() => { look(); setIndex(at(1)); }}><ChevronRight size={20} /></button>
            </>
          )}
          <span className="absolute right-4 bottom-4 rounded-[14px] bg-ink px-3 py-[3px] text-[13px]/[20px] font-medium text-white">{index + 1} / {count}</span>
        </div>
        {full && (
          <div className="hidden w-[400px] shrink-0 flex-col gap-3 lg:flex">
            {side.map((i) => (
              <button key={i} type="button" onClick={() => show(photos[i])} aria-label={`ดูรูป ${photos[i].alt}`} className="min-h-0 flex-1 overflow-hidden rounded-xl">
                <Image src={photos[i].src} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
      {full && (
        <>
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {[null, ...categories].map((c) => {
              const on = c === category;
              return (
                <button key={c ?? "all"} type="button" aria-pressed={on} onClick={() => pick(c)} className={`${pill} ${on ? "bg-primary font-semibold text-white" : "bg-soft hover:bg-tint"}`}>
                  {c ?? "รูปทั้งหมด"} {c ? photos.filter((p) => p.category === c).length : photos.length}
                </button>
              );
            })}
          </div>
          <div className="no-scrollbar flex gap-3 overflow-x-auto">
            {photos.map((p, i) => {
              const on = p === current;
              return (
                <button key={i} type="button" aria-label={`ดูรูป ${p.alt}`} aria-pressed={on} onClick={() => show(p)} className="relative h-[92px] w-[142.5px] shrink-0 overflow-hidden rounded-[10px] lg:shrink">
                  <Image src={p.src} alt="" className="size-full object-cover" />
                  {on && <span className="absolute inset-0 rounded-[10px] border-[3px] border-primary" />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

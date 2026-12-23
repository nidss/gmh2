"use client";

import { CalendarDays, ChevronDown, MapPin, Search, UsersRound } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { getCity } from "@/lib/places";
import { formatDate, formatRange } from "@/lib/dates";
import { draftStore, guestText } from "@/lib/store";
import { Text } from "./SearchFields";

/*
 * ตาม Note ใน design ของหน้า 03: แถบค้นหาอยู่บนสุดและ sticky
 * พอเลื่อนถึง section ราคา ให้แถบนั้นแปลงร่างไปเป็นช่องค้นหาใน section ราคา (เลื่อนกลับขึ้นก็ย้อนกลับ)
 *
 * วิธีทำ: แถบบน (top) กับช่องในราคา (slot) เป็นของจริงทั้งคู่และซ่อนทีละอัน
 * ระหว่างเปลี่ยนจะโชว์ "ghost" แบบ fixed ที่ค่อย ๆ ขยับจากกรอบของชิ้นส่วนหนึ่งไปอีกชิ้นหนึ่ง
 * โดยวัดตำแหน่งจริงใหม่ทุกเฟรม จึงตามการเลื่อนหน้าทันแม้ผู้ใช้ยังเลื่อนอยู่
 */

const DURATION = 560;
/** เริ่มแปลงร่างเมื่อขอบบนของช่องในราคาขึ้นมาถึงสัดส่วนนี้ของความสูงจอ */
const TRIGGER = 0.72;
const HYSTERESIS = 48;
/** เพิ่งเข้าหน้า (ยังแทบไม่ได้เลื่อน) ให้เห็นแถบบนสุดก่อนเสมอ แม้จอสูงจนเห็น section ราคาแล้ว */
const AT_TOP = 24;

export type Place = "top" | "price";
export type Morph = {
  topRef: RefObject<HTMLDivElement | null>;
  slotRef: RefObject<HTMLDivElement | null>;
  ghostRef: RefObject<HTMLDivElement | null>;
  place: Place;
  moving: boolean;
};

type Rect = { x: number; y: number; w: number; h: number };

function measure(root: HTMLElement) {
  const map = new Map<string, Rect>();
  root.querySelectorAll<HTMLElement | SVGElement>("[data-part]").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width) map.set(el.dataset.part!, { x: r.left, y: r.top, w: r.width, h: r.height });
  });
  return map;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

function paint(ghost: HTMLElement, from: Map<string, Rect>, to: Map<string, Rect>, p: number) {
  const panelA = from.get("panel");
  const panelB = to.get("panel");
  if (!panelA || !panelB) return;
  const dx = lerp(0, panelB.x - panelA.x, p);
  const dy = lerp(0, panelB.y - panelA.y, p);
  ghost.style.setProperty("--p", String(p));
  ghost.querySelectorAll<HTMLElement>("[data-from]").forEach((el) => {
    const a = from.get(el.dataset.from!);
    // ไม่มี data-to แปลว่าเป็นชิ้นที่หายไป ให้เคลื่อนตามกรอบใหญ่แล้วจางลง
    const b = el.dataset.to ? to.get(el.dataset.to) : a && { ...a, x: a.x + panelB.x - panelA.x, y: a.y + panelB.y - panelA.y };
    const start = a ?? (b && { ...b, x: b.x - panelB.x + panelA.x, y: b.y - panelB.y + panelA.y });
    if (!start || !b) {
      el.style.display = "none";
      return;
    }
    el.style.display = "";
    // จอเล็กซ่อนบางชิ้นในแถบบน ชิ้นนั้นจึงค่อย ๆ โผล่ระหว่างทาง
    if (!a) el.style.opacity = String(p);
    const vanish = !el.dataset.to;
    el.style.transform = `translate(${vanish ? start.x + dx : lerp(start.x, b.x, p)}px, ${vanish ? start.y + dy : lerp(start.y, b.y, p)}px)`;
    el.style.width = `${lerp(start.w, b.w, p)}px`;
    el.style.height = `${lerp(start.h, b.h, p)}px`;
  });
}

export function useSearchMorph(): Morph {
  const topRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<Place>("top");
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    const top = topRef.current;
    const slot = slotRef.current;
    const ghost = ghostRef.current;
    if (!top || !slot || !ghost) return;

    let target: Place = "top";
    let p = 0;
    let frame = 0;
    let last = 0;

    const settle = () => {
      frame = 0;
      setPlace(target);
      setMoving(false);
    };
    const step = (now: number) => {
      const delta = (now - last) / DURATION;
      last = now;
      p = Math.min(1, Math.max(0, p + (target === "price" ? delta : -delta)));
      paint(ghost, measure(top), measure(slot), ease(p));
      if ((target === "price" && p === 1) || (target === "top" && p === 0)) settle();
      else frame = requestAnimationFrame(step);
    };
    const go = (next: Place, animate: boolean) => {
      target = next;
      if (!animate) {
        cancelAnimationFrame(frame);
        p = next === "price" ? 1 : 0;
        return settle();
      }
      if (frame) return; // กำลังเล่นอยู่ แค่กลับทิศจากจุดเดิม
      last = performance.now();
      paint(ghost, measure(top), measure(slot), ease(p));
      setMoving(true);
      frame = requestAnimationFrame(step);
    };

    const check = (animate: boolean) => {
      const box = slot.getBoundingClientRect();
      const line = window.innerHeight * TRIGGER;
      const next: Place = window.scrollY < AT_TOP ? "top" : target === "top" ? (box.top < line ? "price" : "top") : box.top > line + HYSTERESIS ? "top" : "price";
      if (next === target) return;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      // ถ้ากระโดดข้ามไปไกล (เช่นกดปุ่ม End) ปลายทางอยู่นอกจอแล้ว ไม่ต้องเล่น
      const near = box.bottom > 0 && box.top < window.innerHeight * 1.4;
      go(next, animate && near && !reduce);
    };
    const onScroll = () => check(true);
    const onResize = () => check(false);
    check(false);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return { topRef, slotRef, ghostRef, place, moving };
}

/** ชั้นภาพที่เห็นเฉพาะตอนแปลงร่าง ไม่รับคลิกและ screen reader ไม่อ่าน */
export function SearchGhost({ morph }: { morph: Morph }) {
  const draft = draftStore.use();
  const at = "absolute top-0 left-0 will-change-transform";
  const early = { opacity: "calc(1 - var(--p) * 1.8)" };
  const late = { opacity: "calc(var(--p) * 1.8 - .8)" };
  const cell = { opacity: "var(--p)" };
  return (
    <div ref={morph.ghostRef} aria-hidden className={`pointer-events-none fixed inset-0 z-40 overflow-hidden [--label:13px] [--value:16px] max-lg:[--label:12px] max-lg:[--value:12px] ${morph.moving ? "" : "invisible"}`}>
      <div data-from="panel" data-to="panel" className={`${at} border border-line bg-white`} style={{ borderRadius: "calc(16px - 2px * var(--p))", boxShadow: "0 calc(4px + 10px * var(--p) * (1 - var(--p)) * 4) calc(18px + 30px * var(--p) * (1 - var(--p)) * 4) rgb(25 29 70 / .1)" }} />
      <div data-from="dates" data-to="checkin" className={`${at} rounded-[10px] bg-soft`} style={cell} />
      <div data-from="dates" data-to="checkout" className={`${at} rounded-[10px] bg-soft`} style={cell} />
      <div data-from="guests" data-to="guests" className={`${at} rounded-[10px] bg-soft`} style={cell} />

      <div data-from="city-icon" className={`${at} text-link`} style={early}><MapPin className="size-full" /></div>
      <div data-from="city-text" className={at} style={early}><Text label="เมือง" value={getCity(draft.city)?.name ?? "อยากไปที่ไหน?"} /></div>

      <div data-from="dates-icon" data-to="checkout-icon" className={`${at} text-link`} style={cell}><CalendarDays className="size-full" /></div>
      <div data-from="dates-icon" data-to="checkin-icon" className={`${at} text-link`}><CalendarDays className="size-full" /></div>
      <div data-from="dates-text" data-to="checkin-text" className={`${at} overflow-hidden whitespace-nowrap max-lg:[&_span>span]:text-[12px]`} style={early}><Text label="เช็กอิน / เช็กเอาต์" value={formatRange(draft.checkIn, draft.checkOut)} className="w-max" /></div>
      <div data-from="dates-text" data-to="checkin-text" className={`${at} whitespace-nowrap`} style={late}><Text small label="เช็กอิน" value={formatDate(draft.checkIn)} className="w-max" /></div>
      <div data-from="dates-text" data-to="checkout-text" className={`${at} whitespace-nowrap`} style={late}><Text small label="เช็กเอาต์" value={formatDate(draft.checkOut)} className="w-max" /></div>

      <div data-from="guests-icon" data-to="guests-icon" className={`${at} text-link`}><UsersRound className="size-full" /></div>
      <div data-from="guests-text" data-to="guests-text" className={`${at} whitespace-nowrap`}>
        <span className="block text-muted" style={{ fontSize: "calc(var(--label) + (12px - var(--label)) * var(--p))", lineHeight: "calc(20.2px - 2.2px * var(--p))" }}>ผู้เข้าพักและห้องพัก</span>
        <span className="block font-semibold" style={{ fontSize: "calc(var(--value) + (15px - var(--value)) * var(--p))", lineHeight: "calc(23.8px - .8px * var(--p))" }}>{guestText(draft)}</span>
      </div>
      <div data-from="guests-caret" data-to="guests-caret" className={`${at} text-muted`}><ChevronDown className="size-full" /></div>

      <div data-from="button" data-to="button" className={`${at} overflow-hidden bg-primary font-semibold text-white`} style={{ borderRadius: "calc(14px - 3px * var(--p))" }}>
        <span className="absolute inset-0 flex items-center justify-center gap-[9px] text-[17px] whitespace-nowrap" style={early}><Search size={20} /><span className="max-lg:hidden">ค้นหา</span></span>
        <span className="absolute inset-0 flex items-center justify-center gap-2 text-[15px] whitespace-nowrap" style={late}><Search size={17} />อัปเดตราคา</span>
      </div>
    </div>
  );
}

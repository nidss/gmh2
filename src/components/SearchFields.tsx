"use client";

import { ChevronLeft, ChevronRight, MapPin, Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { MONTHS, addDays, formatDate, parts, toIso, todayIso } from "@/lib/dates";
import { cities, getCountry } from "@/lib/places";
import { draftStore } from "@/lib/store";

/** ปิดแผงเมื่อคลิกข้างนอกหรือกด Escape */
export function useDismiss(ref: RefObject<HTMLElement | null>, open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && close();
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      ref.current?.querySelector("button")?.focus();
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [ref, open, close]);
}

type FieldProps = {
  children: ReactNode;
  className?: string;
  buttonClass?: string;
  align?: "left" | "right";
  part?: string;
  /** false = ปิดแผงทันที ใช้ตอนช่องค้นหากำลังย้ายที่ */
  enabled?: boolean;
};

function PopField({
  children, className = "", buttonClass = "", align = "left", part, enabled = true, label, panel, open, setOpen,
}: FieldProps & { label: string; panel: ReactNode; open: boolean; setOpen: (v: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(() => setOpen(false));
  useDismiss(ref, open, close.current);
  const shown = open && enabled;
  return (
    <div ref={ref} className={`relative ${className}`} data-part={part}>
      <button type="button" aria-haspopup="dialog" aria-expanded={shown} aria-label={label} onClick={() => setOpen(!shown)} className={`flex size-full items-center text-left ${buttonClass}`}>
        {children}
      </button>
      {shown && (
        <div role="dialog" aria-label={label} className={`absolute top-[calc(100%+12px)] z-50 animate-[pop-in_.15s_ease-out] rounded-2xl border border-line bg-white p-4 text-ink shadow-[0_16px_38px_rgba(16,52,68,.18)] ${align === "right" ? "right-0" : "left-0"}`}>
          {panel}
        </div>
      )}
    </div>
  );
}

export function CityField({ openSignal = 0, ...props }: FieldProps & { openSignal?: number }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const draft = draftStore.use();
  const found = cities.filter((c) => `${c.name} ${getCountry(c.country)!.name} ${c.id.replaceAll("-", " ")}`.toLowerCase().includes(text.trim().toLowerCase()));
  useEffect(() => {
    if (openSignal) setOpen(true);
  }, [openSignal]);
  return (
    <PopField
      {...props}
      label="เลือกจุดหมาย"
      open={open}
      setOpen={setOpen}
      panel={
        <div className="w-[min(300px,calc(100vw-64px))]">
          <input type="search" aria-label="ค้นหาเมืองหรือประเทศ" placeholder="ค้นหาเมืองหรือประเทศ" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} className="mb-2 h-11 w-full rounded-xl border border-line px-3 text-[15px] outline-none focus:border-primary" />
          <ul className="max-h-[266px] overflow-y-auto">
            {!found.length && <li className="px-3 py-4 text-[14px] text-muted">ไม่พบจุดหมายนี้</li>}
            {found.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  aria-pressed={draft.city === c.id}
                  onClick={() => {
                    draftStore.set((d) => ({ ...d, city: c.id }));
                    setOpen(false);
                    setText("");
                  }}
                  className={`flex h-12 w-full items-center gap-3 rounded-xl px-3 text-left hover:bg-soft ${draft.city === c.id ? "bg-tint" : ""}`}
                >
                  <MapPin size={18} className="text-link" />
                  <span className="font-semibold">{c.name}</span>
                  <span className="ml-auto text-[13px] text-muted">{getCountry(c.country)!.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      }
    />
  );
}

export function DateField({ pick = "in", ...props }: FieldProps & { pick?: "in" | "out" }) {
  const [open, setOpen] = useState(false);
  const { checkIn, checkOut } = draftStore.use();
  return (
    <PopField
      {...props}
      label={`เลือกวันเข้าพัก ${formatDate(checkIn)} ถึง ${formatDate(checkOut)}`}
      open={open}
      setOpen={setOpen}
      panel={<Calendar start={pick} onDone={() => setOpen(false)} />}
    />
  );
}

function Calendar({ start, onDone }: { start: "in" | "out"; onDone: () => void }) {
  const { checkIn, checkOut } = draftStore.use();
  const [picking, setPicking] = useState(start);
  const [view, setView] = useState(() => {
    const { y, m } = parts(checkIn);
    return { y, m };
  });
  const today = todayIso();
  const move = (n: number) => setView((v) => ({ y: v.y + Math.floor((v.m + n) / 12), m: (v.m + n + 12) % 12 }));

  const choose = (iso: string) => {
    if (picking === "in" || iso <= checkIn) {
      draftStore.set((d) => ({ ...d, checkIn: iso, checkOut: d.checkOut > iso ? d.checkOut : addDays(iso, 1) }));
      setPicking("out");
    } else {
      draftStore.set((d) => ({ ...d, checkOut: iso }));
      onDone();
    }
  };

  const months = [view, { y: view.y + (view.m === 11 ? 1 : 0), m: (view.m + 1) % 12 }];
  const now = parts(today);
  const atStart = view.y === now.y && view.m === now.m;
  return (
    <div className="w-[min(280px,calc(100vw-64px))] md:w-[592px]">
      <div className="mb-3 flex items-center justify-between">
        <button type="button" aria-label="เดือนก่อน" disabled={atStart} onClick={() => move(-1)} className="grid size-9 place-items-center rounded-full hover:bg-soft disabled:opacity-30"><ChevronLeft size={18} /></button>
        <p className="text-[14px]/[22px] font-medium text-muted" aria-live="polite">{picking === "in" ? "เลือกวันเช็กอิน" : "เลือกวันเช็กเอาต์"}</p>
        <button type="button" aria-label="เดือนถัดไป" onClick={() => move(1)} className="grid size-9 place-items-center rounded-full hover:bg-soft"><ChevronRight size={18} /></button>
      </div>
      <div className="flex gap-8">
        {months.map(({ y, m }, i) => {
          const lead = new Date(Date.UTC(y, m, 1)).getUTCDay();
          const count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
          return (
            <div key={`${y}-${m}`} className={`w-[280px] ${i ? "hidden md:block" : ""}`}>
              <p className="mb-2 text-center font-semibold">{MONTHS[m]} {y}</p>
              <div className="grid grid-cols-7 text-center text-[14px]">
                {["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"].map((d) => <span key={d} className="py-1 text-[12px] text-muted">{d}</span>)}
                {Array.from({ length: lead }, (_, k) => <span key={`x${k}`} />)}
                {Array.from({ length: count }, (_, k) => {
                  const iso = toIso(y, m, k + 1);
                  const edge = iso === checkIn || iso === checkOut;
                  const inside = iso > checkIn && iso < checkOut;
                  return (
                    <button
                      key={iso}
                      type="button"
                      disabled={iso < today}
                      aria-label={formatDate(iso)}
                      aria-pressed={edge}
                      onClick={() => choose(iso)}
                      className={`h-10 disabled:text-muted/40 ${edge ? "rounded-[10px] bg-primary font-semibold text-white" : inside ? "bg-tint" : "rounded-[10px] enabled:hover:bg-soft"}`}
                    >
                      {k + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function GuestField(props: FieldProps) {
  const [open, setOpen] = useState(false);
  const { guests, rooms } = draftStore.use();
  const row = (label: string, value: number, set: (n: number) => void, min: number, max: number) => (
    <div className="flex h-12 items-center justify-between">
      <span className="font-medium">{label}</span>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={`ลด${label}`} disabled={value <= min} onClick={() => set(value - 1)} className="grid size-9 place-items-center rounded-full border border-line hover:bg-soft disabled:opacity-40"><Minus size={16} /></button>
        <span className="w-6 text-center font-semibold" aria-live="polite">{value}</span>
        <button type="button" aria-label={`เพิ่ม${label}`} disabled={value >= max} onClick={() => set(value + 1)} className="grid size-9 place-items-center rounded-full border border-line hover:bg-soft disabled:opacity-40"><Plus size={16} /></button>
      </div>
    </div>
  );
  return (
    <PopField
      {...props}
      label={`ผู้เข้าพัก ${guests} คน ${rooms} ห้อง`}
      open={open}
      setOpen={setOpen}
      panel={
        <div className="w-[260px]">
          {row("ผู้เข้าพัก", guests, (n) => draftStore.set((d) => ({ ...d, guests: n, rooms: Math.min(d.rooms, n) })), 1, 16)}
          {row("ห้อง", rooms, (n) => draftStore.set((d) => ({ ...d, rooms: n, guests: Math.max(d.guests, n) })), 1, 8)}
        </div>
      }
    />
  );
}

export function Text({ label, value, part, small = false, className = "" }: { label: string; value: string; part?: string; small?: boolean; className?: string }) {
  return (
    <span data-part={part} className={`block min-w-0 ${className}`}>
      <span className={`block truncate text-muted ${small ? "text-[12px]/[18px]" : "text-[13px]/[20.2px]"}`}>{label}</span>
      <span className={`block truncate font-semibold ${small ? "text-[15px]/[23px]" : "text-[16px]/[23.8px]"}`}>{value}</span>
    </span>
  );
}

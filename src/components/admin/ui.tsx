"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, Menu, Search, Trash2, Upload, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { createContext, use, useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type DragEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import type { ProviderId } from "@/lib/data";
import { addLog, type Area, type Level } from "@/lib/office";
import { photoOf, same, type Settings } from "@/lib/settings";
import { addUpload, uploadHint, uploadTypes } from "@/lib/uploads";
import { ProviderLogo } from "../Brand";
import { btn, card, link, toast } from "../ui";

/** พื้นที่ของหน้านี้และระดับสิทธิ์ของบทบาทที่เข้ามา ช่องกรอกและปุ่มแก้ไขอ่านจากตรงนี้ */
export const Access = createContext<{ level: Level; area: Area; who: string; openMenu: () => void }>({ level: 2, area: "system", who: "", openMenu: () => {} });
export const useEditable = () => use(Access).level === 2;

/** ตัวอักษรในวงกลมแทนรูป ข้ามสระหน้า เช่น เจ้าของ ได้ จ */
export const initial = (name: string) => name.replace(/^[เแโใไ]/, "").slice(0, 1);

const base = "inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] text-[14px] font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50";
export const button = {
  primary: `${btn} ${base} h-10 px-4`,
  plain: `${base} h-10 border border-line bg-white px-4 hover:bg-soft`,
  danger: `${base} h-10 bg-[#c2182b] px-4 text-white hover:bg-[#a01323]`,
};

/** ปุ่มที่เปลี่ยนข้อมูล ปิดเองเมื่อบทบาทดูได้อย่างเดียว */
export function EditButton({ kind = "plain", className = "", ...rest }: { kind?: keyof typeof button } & ComponentProps<"button">) {
  const ok = useEditable();
  return <button type="button" {...rest} disabled={!ok || rest.disabled} className={`${button[kind]} ${className}`} />;
}

export function Page({ title, back, about, actions, preview = "/th", children }: { title: string; back?: { href: string; label: string }; about?: ReactNode; actions?: ReactNode; preview?: string; children: ReactNode }) {
  const { level, who, openMenu } = use(Access);
  return (
    <>
      <header className="sticky top-0 z-30 flex h-[68px] items-center gap-3 border-b border-line bg-white px-4 lg:px-8">
        <button type="button" aria-label="เปิดเมนู" onClick={openMenu} className="-ml-2 grid size-11 place-items-center rounded-full hover:bg-soft lg:hidden"><Menu size={21} /></button>
        {back && <Link href={back.href} aria-label={`กลับไปหน้า${back.label}`} className="-ml-2 grid size-10 shrink-0 place-items-center rounded-full hover:bg-soft"><ArrowLeft size={20} /></Link>}
        <h1 className="min-w-0 flex-1 truncate text-[20px]/[30px] font-bold">{title}</h1>
        {preview && <a href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${preview}`} target="_blank" className={`${button.plain} max-sm:w-10 max-sm:px-0`}><ExternalLink size={16} /><span className="max-sm:sr-only">ดูหน้าเว็บ</span></a>}
        {who && (
          <span className="flex items-center gap-2.5 border-line sm:border-l sm:pl-4">
            <span className="grid size-9 place-items-center rounded-full bg-tint text-[14px] font-bold text-link">{initial(who)}</span>
            <span className="text-[14px]/[20px] font-semibold max-w-[220px] truncate max-md:hidden">{who}</span>
          </span>
        )}
      </header>
      <main className="mx-auto flex w-full max-w-[1192px] flex-1 flex-col gap-5 px-4 pt-6 pb-10 lg:px-8">
        {(about || actions) && (
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 [&:not(:has(>:not(:empty)))]:hidden">
            <div className="max-w-[640px] text-[14px]/[22px] text-muted">{about}</div>
            {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
          </div>
        )}
        {level === 1 && <p className="rounded-xl bg-tint px-4 py-3 text-[14px]/[22px]">บทบาทของคุณดูหน้านี้ได้ แต่แก้ไขไม่ได้</p>}
        {children}
      </main>
    </>
  );
}

export function Card({ title, about, action, flush = false, className = "", children }: { title?: ReactNode; about?: ReactNode; action?: ReactNode; flush?: boolean; className?: string; children: ReactNode }) {
  return (
    <section data-titled={title ? "" : undefined} className={`group/card ${card} min-w-0 rounded-2xl ${className}`}>
      {title && (
        <div className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 pt-[18px] ${flush ? "pb-3.5" : ""}`}>
          <div>
            <h2 className="flex flex-wrap items-center gap-2.5 text-[17px]/[26px] font-bold">{title}</h2>
            {about && <p className="max-w-[620px] text-[14px]/[22px] text-muted">{about}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={flush ? "" : "flex flex-col gap-4 px-5 pt-4 pb-5"}>{children}</div>
    </section>
  );
}

const tones = { good: "bg-[#e3f4ec] text-[#0b5f41]", off: "bg-[#eaf0f3] text-[#465a65]", warn: "bg-[#fff4dc] text-[#6f4a00]", bad: "bg-[#fdeaec] text-[#a01323]", info: "bg-tint text-[#0a5688]" };
export const Badge = ({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) => (
  <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-[13px]/[20px] font-medium whitespace-nowrap ${tones[tone]}`}>{children}</span>
);

export const input = "h-11 w-full min-w-0 rounded-[10px] border border-line bg-white px-3 text-[15px] outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:bg-soft disabled:text-muted";

export function Field({ label, hint, error, className = "", children }: { label: string; hint?: ReactNode; error?: string; className?: string; children: ReactNode }) {
  return (
    <label className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <span className="text-[14px]/[22px] font-medium">{label}</span>
      {children}
      {error ? <span className="text-[13px]/[20px] text-[#a01323]">{error}</span> : hint && <span className="text-[13px]/[20px] text-muted">{hint}</span>}
    </label>
  );
}
export function Input(props: ComponentProps<"input">) {
  const ok = useEditable();
  return <input {...props} disabled={!ok || props.disabled} className={`${input} ${props.className ?? ""}`} />;
}
export function TextArea(props: ComponentProps<"textarea">) {
  const ok = useEditable();
  return <textarea rows={3} {...props} disabled={!ok || props.disabled} className={`${input} h-auto! py-2.5 leading-[24px] ${props.className ?? ""}`} />;
}
/** free = ตัวกรองที่คนดูอย่างเดียวก็ใช้ได้ */
export function Select({ options, free, className = "", ...rest }: { options: [string, string][]; free?: boolean } & ComponentProps<"select">) {
  const ok = useEditable();
  return (
    <span className={`relative flex w-full items-center ${className}`}>
      <select {...rest} disabled={(!ok && !free) || rest.disabled} className={`${input} appearance-none truncate pr-9!`}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute right-3 text-muted" />
    </span>
  );
}
export function SearchInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <span className="relative flex min-w-[220px] flex-1 items-center sm:max-w-[320px]">
      <Search size={17} className="pointer-events-none absolute left-3 text-muted" />
      <input type="search" aria-label={label} placeholder={label} value={value} onChange={(e) => onChange(e.target.value)} className={`${input} pl-9.5!`} />
    </span>
  );
}

export function Toggle({ on, onChange, label, disabled, text }: { on: boolean; onChange: (on: boolean) => void; label: string; disabled?: boolean; text?: ReactNode }) {
  const ok = useEditable();
  const knob = (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={!ok || disabled} onClick={() => onChange(!on)} className={`relative block h-6 w-11 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${on ? "bg-primary" : "bg-[#8499a3]"}`}>
      <span className={`absolute top-[3px] left-[3px] size-[18px] rounded-full bg-white transition-transform ${on ? "translate-x-5" : ""}`} />
    </button>
  );
  if (!text) return knob;
  return <div className="flex items-start justify-between gap-4"><div className="text-[15px]/[24px]">{text}</div>{knob}</div>;
}

export function Tabs({ items, value, onChange, label }: { items: [string, string][]; value: string; onChange: (id: string) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="no-scrollbar flex shrink-0 gap-6 overflow-x-auto border-b border-line text-[15px] whitespace-nowrap">
      {items.map(([id, name]) => (
        <button key={id} type="button" aria-current={id === value ? "true" : undefined} onClick={() => onChange(id)} className={`relative h-11 shrink-0 -outline-offset-2 ${id === value ? "font-semibold text-link" : "text-muted hover:text-link"}`}>
          {name}{id === value && <span className="absolute inset-x-0 bottom-0 h-[3px] bg-link" />}
        </button>
      ))}
    </div>
  );
}

/** ตารางเลื่อนแนวนอนเองเมื่อจอแคบ */
export function Table({ head, children, min = 720 }: { head: ReactNode[]; children: ReactNode; min?: number }) {
  return (
    <div className="relative overflow-x-auto border-line max-md:not-first:border-t max-md:group-data-titled/card:border-t">
      <table role="table" className="w-full border-collapse text-left text-[14px]/[22px] max-md:block md:min-w-(--min)" style={{ "--min": `${min}px` } as CSSProperties}>
        <thead className="border-y border-line bg-soft text-[13px]/[20px] text-muted max-md:hidden">
          <tr>{head.map((h, i) => <th key={i} scope="col" className="px-3 py-2.5 font-medium whitespace-nowrap first:pl-5 last:pr-5">{h}</th>)}</tr>
        </thead>
        <tbody role="rowgroup" className="max-md:block [&>tr]:border-b [&>tr]:border-line [&>tr:last-child]:border-0 md:[&_td]:px-3 md:[&_td]:py-3 md:[&_td:first-child]:pl-5 md:[&_td:last-child]:pr-5">{children}</tbody>
      </table>
    </div>
  );
}

/** แถวของตาราง บนมือถือวางเป็นกริด 3 ช่อง ช่องขวาสุดกว้างเท่าสวิตช์หรือปุ่ม */
export const Row = ({ children, className = "" }: { children: ReactNode; className?: string }) => <tr role="row" className={`max-md:grid max-md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] max-md:items-center max-md:gap-x-3 max-md:gap-y-3 max-md:px-5 max-md:py-4 ${className}`}>{children}</tr>;

const spans = { 1: "", 2: "max-md:col-span-2", 3: "max-md:col-span-3" };
/** ช่องของตาราง: at คือลำดับบนมือถือ span คือจำนวนช่องกริดที่กิน label แทนหัวตารางที่ซ่อนไว้บนมือถือ */
export function Cell({ at, span = 1, label, end = false, line = false, className = "", children }: { at: number; span?: 1 | 2 | 3; label?: ReactNode; /** ชิดขวาบนมือถือ */ end?: boolean; /** ชื่อกับค่าอยู่บรรทัดเดียวกัน */ line?: boolean; className?: string; children: ReactNode }) {
  return (
    <td role="cell" style={{ order: at }} className={`max-md:min-w-0 ${spans[span]} ${end ? "max-md:justify-self-end" : ""} ${line ? "max-md:flex max-md:items-center max-md:justify-between max-md:gap-3" : ""} ${className}`}>
      {label && <span className={`text-[13px]/[20px] font-normal text-muted md:hidden ${line ? "shrink-0" : "block"}`}>{label}</span>}
      {children}
    </td>
  );
}

/** เลขหน้าที่โชว์ เกิน 7 หน้าเหลือหน้าแรก หน้าสุดท้าย และหน้ารอบหน้าปัจจุบัน 0 = จุดไข่ปลา */
function pageNumbers(page: number, last: number) {
  const all = Array.from({ length: last + 1 }, (_, i) => i + 1);
  if (last < 7) return all;
  const near = all.filter((n) => n === 1 || n === last + 1 || Math.abs(n - 1 - page) < 2 || (page < 3 && n < 5) || (page > last - 3 && n > last - 3));
  return near.flatMap((n, i) => (i && n - near[i - 1] > 1 ? [0, n] : [n]));
}

/** แบ่งหน้ารายการ filter = ตัวกรองที่ใช้อยู่ เปลี่ยนเมื่อไรกลับไปหน้าแรก, auto = ซ่อนแถบเลขหน้าถ้ามีหน้าเดียว, from = ลำดับของแถวแรก */
export function usePages<T>(list: T[], size: number, { filter = "", auto = false }: { filter?: string; auto?: boolean } = {}) {
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(filter);
  if (seen !== filter) {
    setSeen(filter);
    setAt(0);
  }
  const last = Math.max(0, Math.ceil(list.length / size) - 1);
  const page = Math.min(at, last);
  const from = page * size;
  const go = (to: number, bar: Element | null) => {
    setAt(to);
    // หน้าใหม่เริ่มอ่านจากแถวแรก ไม่ใช่ท้ายตาราง 84 = แถบบนกับระยะห่าง
    const top = bar?.parentElement?.getBoundingClientRect().top ?? 0;
    if (top < 68) window.scrollBy({ top: top - 84 });
  };
  const step = (label: string, to: number, Icon: typeof ArrowLeft, before: boolean) => (
    <button type="button" aria-label={label} disabled={to < 0 || to > last} onClick={(e) => go(to, e.currentTarget.closest("nav"))} className={`${button.plain} max-md:w-10 max-md:px-0`}>
      {before && <Icon size={16} />}<span className="max-md:hidden">{label}</span>{!before && <Icon size={16} />}
    </button>
  );
  const pager = list.length > 0 && !(auto && last === 0) && (
    <nav aria-label="แบ่งหน้า" className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-[14px]/[22px] text-muted">
      <span role="status">{from + 1}–{Math.min(list.length, from + size)} จาก {list.length}</span>
      <span className="flex items-center gap-1.5">
        {step("ก่อนหน้า", page - 1, ChevronLeft, true)}
        <span className="min-w-12 text-center md:hidden">{page + 1} / {last + 1}</span>
        {pageNumbers(page, last).map((n, i) => (n ? (
          <button key={n} type="button" aria-label={`หน้า ${n}`} aria-current={n === page + 1 ? "page" : undefined} onClick={(e) => go(n - 1, e.currentTarget.closest("nav"))} className={`grid h-10 min-w-10 place-items-center rounded-[10px] px-2 font-semibold max-md:hidden ${n === page + 1 ? "bg-tint text-link" : "text-ink hover:bg-soft"}`}>{n}</button>
        ) : <span key={`gap${i}`} className="px-1 max-md:hidden">…</span>))}
        {step("ถัดไป", page + 1, ChevronRight, false)}
      </span>
    </nav>
  );
  return { rows: list.slice(from, from + size), pager, from, toEnd: () => setAt(Infinity), toStart: () => setAt(0) };
}

const iconButton = "grid size-9 shrink-0 place-items-center rounded-[9px] text-muted hover:bg-soft hover:text-link disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-muted";
export function IconButton({ label, children, ...rest }: { label: string; children: ReactNode } & ComponentProps<"button">) {
  const ok = useEditable();
  return <button type="button" {...rest} aria-label={label} title={label} disabled={!ok || rest.disabled} className={iconButton}>{children}</button>;
}
/** row = รายการเรียงแนวนอน ใช้ลูกศรซ้ายขวา */
export function Mover<T>({ list, at, name, row = false, onChange }: { list: T[]; at: number; name: string; row?: boolean; onChange: (list: T[]) => void }) {
  const [Back, Next] = row ? [ArrowLeft, ArrowRight] : [ArrowUp, ArrowDown];
  const [back, next] = row ? ["ไปก่อนหน้า", "ไปถัดไป"] : ["ขึ้น", "ลง"];
  const go = (to: number) => {
    const next = [...list];
    [next[at], next[to]] = [next[to], next[at]];
    onChange(next);
  };
  return (
    <span className="flex">
      <IconButton label={`เลื่อน ${name} ${back}`} disabled={at === 0} onClick={() => go(at - 1)}><Back size={17} /></IconButton>
      <IconButton label={`เลื่อน ${name} ${next}`} disabled={at === list.length - 1} onClick={() => go(at + 1)}><Next size={17} /></IconButton>
    </span>
  );
}
export const RemoveButton = ({ name, onClick, disabled }: { name: string; onClick: () => void; disabled?: boolean }) => <IconButton label={`ลบ ${name}`} onClick={onClick} disabled={disabled}><Trash2 size={17} /></IconButton>;

export const Thumb = ({ id, className = "size-12" }: { id: string; className?: string }) => <Image src={photoOf(id)} alt="" className={`${className} shrink-0 rounded-[9px] object-cover`} />;
/** กรอบกว้างเท่ากันเพื่อให้โลโก้ในตารางตรงแนว */
export const LogoBox = ({ id }: { id: ProviderId }) => <span className="flex w-[104px] shrink-0 items-center"><ProviderLogo id={id} size={24} /></span>;
export const TextLink = ({ href, children }: { href: string; children: ReactNode }) => <Link href={href} className={link}>{children}</Link>;
export const Empty = ({ children }: { children: ReactNode }) => <p className="px-5 py-12 text-center text-[15px]/[24px] text-muted">{children}</p>;

/** กล่องข้อความกลางจอ ใช้ <dialog> จริงจึงกด Esc ปิดและคุมโฟกัสให้เอง */
export function Modal({ title, onClose, wide = false, children }: { title: string; onClose: () => void; wide?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()} className={`m-auto w-[calc(100%-32px)] rounded-[20px] bg-white text-ink shadow-[0_18px_48px_rgba(8,26,38,.28)] ${wide ? "max-w-[820px]" : "max-w-[440px]"}`}>
      <div className="flex h-[62px] items-center border-b border-line pr-3 pl-6">
        <h2 className="min-w-0 flex-1 truncate text-[18px]/[28px] font-bold">{title}</h2>
        <button type="button" aria-label="ปิด" onClick={() => ref.current?.close()} className="grid size-10 place-items-center rounded-full hover:bg-soft"><X size={20} /></button>
      </div>
      <div className="px-6 pt-5 pb-6">{children}</div>
    </dialog>
  );
}

type Ask = { title: string; text: string; action: string; danger?: boolean };
let openAsk: ((a: Ask & { done: (yes: boolean) => void }) => void) | null = null;
/** ถามยืนยันก่อนทำ คืน true เมื่อกดปุ่มยืนยัน */
export const confirm = (a: Ask) => new Promise<boolean>((done) => (openAsk ? openAsk({ ...a, done }) : done(false)));
export function ConfirmHost() {
  const [ask, setAsk] = useState<(Ask & { done: (yes: boolean) => void }) | null>(null);
  useEffect(() => {
    openAsk = setAsk;
    return () => { openAsk = null; };
  }, []);
  if (!ask) return null;
  const end = (yes: boolean) => { ask.done(yes); setAsk(null); };
  return (
    <Modal title={ask.title} onClose={() => end(false)}>
      <p className="text-[15px]/[24px] text-muted">{ask.text}</p>
      <div className="mt-6 flex justify-end gap-2.5">
        <button type="button" onClick={() => end(false)} className={button.plain}>ยกเลิก</button>
        <button type="button" onClick={() => end(true)} className={ask.danger ? button.danger : button.primary}>{ask.action}</button>
      </div>
    </Modal>
  );
}

/** มีค่าที่ยังไม่บันทึกอยู่ไหม โครงหน้าใช้ถามก่อนออกจากหน้า */
export const unsaved = { now: false };

export type Draft<V> = { value: V; dirty: boolean; set: (patch: Partial<V>) => void; save: () => void; /** บันทึกค่าที่ส่งมาแทนค่าที่กำลังแก้ */ saveWith: (value: V) => void; cancel: () => void; reset: () => void; changed: boolean };

/** ค่าที่กำลังแก้ ยังไม่มีผลจนกว่าจะกดบันทึก what คือข้อความในประวัติการแก้ไข */
export function useDraft<T extends object, K extends keyof T>(from: Settings<T>, keys: K[], what: string): Draft<Pick<T, K>> {
  const { area, who } = use(Access);
  const over = from.store.use();
  const all = from.merge(over);
  const pick = (o: T) => Object.fromEntries(keys.map((k) => [k, o[k]])) as Pick<T, K>;
  const [edit, setEdit] = useState<Pick<T, K> | null>(null);
  const saved = pick(all);
  const dirty = edit !== null && !same(edit, saved);
  useEffect(() => {
    unsaved.now = dirty;
    if (!dirty) return;
    const stop = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", stop);
    return () => {
      unsaved.now = false;
      window.removeEventListener("beforeunload", stop);
    };
  }, [dirty]);
  const write = (value: Pick<T, K>) => {
    from.save(value as unknown as Partial<T>);
    setEdit(null);
    unsaved.now = false;
    addLog(what, area, who);
    toast("บันทึกแล้ว");
  };
  return {
    value: edit ?? saved,
    dirty,
    changed: keys.some((k) => k in over),
    set: (patch) => setEdit((e) => ({ ...(e ?? saved), ...patch })),
    save: () => write(edit ?? saved),
    saveWith: write,
    cancel: () => setEdit(null),
    reset: async () => {
      if (!(await confirm({ title: "คืนค่าเริ่มต้น?", text: "ค่าที่แก้ไว้ในหน้านี้จะหายไปทั้งหมด และหน้าเว็บจะกลับไปใช้ค่าเริ่มต้น", action: "คืนค่าเริ่มต้น", danger: true }))) return;
      from.reset(keys);
      setEdit(null);
      addLog(`คืนค่าเริ่มต้น: ${what}`, area, who);
      toast("คืนค่าเริ่มต้นแล้ว");
    },
  };
}

export function ResetButton({ draft }: { draft: Pick<Draft<unknown>, "changed" | "reset"> }) {
  return draft.changed ? <EditButton onClick={draft.reset}>คืนค่าเริ่มต้น</EditButton> : null;
}

/** แถบบันทึก อยู่ล่างจอที่เดียวกันทุกหน้า โผล่เมื่อมีค่าที่ยังไม่บันทึก */
export function SaveBar({ draft, error }: { draft: Pick<Draft<unknown>, "dirty" | "save" | "cancel">; error?: string }) {
  if (!draft.dirty) return null;
  return (
    <div className="sticky bottom-4 z-20 mt-auto flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white py-3 pr-3 pl-5 shadow-[0_12px_32px_rgba(16,52,68,.18)]">
      <p role="status" className="text-[15px]/[24px] font-medium">{error ? <span className="text-[#a01323]">{error}</span> : "ยังไม่ได้บันทึก"}</p>
      <div className="flex gap-2.5">
        <button type="button" onClick={draft.cancel} className={button.plain}>ยกเลิก</button>
        <button type="button" onClick={draft.save} disabled={Boolean(error)} className={button.primary}>บันทึก</button>
      </div>
    </div>
  );
}

/** รับไฟล์รูปจากการเลือกหรือลากมาวาง แล้วส่งรหัสรูปให้ onAdd */
export function useUpload(onAdd: (ids: string[]) => void, multiple = false) {
  const ok = useEditable();
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  // ระหว่างย่อรูปผู้ใช้อาจแก้ค่าอื่น จึงเรียก onAdd ของการวาดครั้งล่าสุดเสมอ
  const latest = useRef<typeof onAdd | null>(null);
  useLayoutEffect(() => {
    latest.current = onAdd;
    return () => { latest.current = null; };
  });
  const send = async (files: File[]) => {
    if (!ok || busy || !files.length) return;
    setBusy(true);
    setErrors([]);
    const all = await Promise.all((multiple ? files : files.slice(0, 1)).map(addUpload));
    const ids = all.flatMap((r) => ("id" in r ? r.id : []));
    // วาดให้เสร็จก่อน เผื่อ section อื่นอัปโหลดเสร็จพร้อมกันจะได้ไม่ทับกัน
    flushSync(() => { if (ids.length) latest.current?.(ids); });
    setErrors(all.flatMap((r) => ("error" in r ? r.error : r.warning ?? [])));
    setBusy(false);
  };
  const hasFiles = (e: DragEvent) => e.dataTransfer.types.includes("Files");
  const drop = {
    onDragOver: (e: DragEvent) => { if (hasFiles(e)) { e.preventDefault(); setOver(ok); } },
    onDragLeave: (e: DragEvent) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false); },
    onDrop: (e: DragEvent) => { if (hasFiles(e)) { e.preventDefault(); setOver(false); void send([...e.dataTransfer.files]); } },
  };
  return { busy, over, errors, send, drop, multiple, ok };
}
type Uploading = ReturnType<typeof useUpload>;

/** ช่องเลือกไฟล์ box = กรอบเส้นประ ไม่ใส่ = ปุ่ม */
export function UploadInput({ up, label, name = label, box = false, className = "" }: { up: Uploading; label: string; /** ชื่อสำหรับโปรแกรมอ่านหน้าจอ */ name?: string; box?: boolean; className?: string }) {
  const off = !up.ok || up.busy;
  const look = box
    ? `flex flex-col items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-dashed px-3 py-4 text-center ${up.over ? "border-primary bg-tint" : "border-[#8fb3c4] bg-soft"} ${off ? "" : "hover:border-primary hover:bg-tint"}`
    : `${button.plain} self-start`;
  return (
    <label className={`${look} relative has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary ${off ? "cursor-not-allowed opacity-60" : "cursor-pointer"} ${className}`}>
      <input type="file" aria-label={name} accept={uploadTypes.join()} multiple={up.multiple} disabled={off} onChange={(e) => { void up.send([...(e.target.files ?? [])]); e.target.value = ""; }} className="sr-only" />
      <Upload size={box ? 22 : 17} className={box ? "text-link" : ""} />
      <span className={box ? "text-[14px]/[22px] font-semibold text-link" : ""}>{up.busy ? "กำลังอัปโหลด…" : label}</span>
      {box && <span className="text-[13px]/[20px] text-muted">{up.multiple ? "หรือลากรูปมาวาง" : uploadHint}</span>}
    </label>
  );
}
export const UploadErrors = ({ up }: { up: Uploading }) => up.errors.length > 0 && <ul role="alert" className="text-[13px]/[20px] text-[#a01323]">{up.errors.map((e, i) => <li key={i}>{e}</li>)}</ul>;

/** รูปเดียวที่เปลี่ยนได้ด้วยการอัปโหลด id ว่าง = ยังไม่มีรูป */
export function PhotoField({ label, id, error, contain = false, onChange }: { label: string; id: string; error?: string; /** โชว์ทั้งรูป ไม่ตัดขอบ ใช้กับโลโก้ */ contain?: boolean; onChange: (id: string) => void }) {
  const up = useUpload(([p]) => onChange(p));
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-1.5" {...up.drop}>
      <span className="text-[14px]/[22px] font-medium">{label}</span>
      {id ? (
        <div className="flex items-center gap-4 max-[359px]:flex-wrap">
          <span className={`shrink-0 rounded-[9px] ${up.over ? "ring-2 ring-primary" : ""} ${contain ? "border border-line p-2.5" : ""}`}><Thumb id={id} className={contain ? "h-10 w-[126px] object-contain!" : "h-[84px] w-[126px]"} /></span>
          <span className="flex min-w-0 flex-col gap-1.5"><UploadInput up={up} label="อัปโหลดรูปใหม่" name={`อัปโหลดรูปใหม่ ${label}`} /><span className="text-[13px]/[20px] text-balance text-muted">{uploadHint}</span></span>
        </div>
      ) : <UploadInput box up={up} label="อัปโหลดรูป" name={`อัปโหลดรูป ${label}`} className="min-h-[132px]" />}
      <UploadErrors up={up} />
      {error && <span className="text-[13px]/[20px] text-[#a01323]">{error}</span>}
    </div>
  );
}

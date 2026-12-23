"use client";

import { ChartNoAxesCombined, ChevronRight, FileText, ShieldCheck, UserRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { addDays, formatDate, formatRange } from "@/lib/dates";
import { direct, money, useBookings } from "@/lib/direct";
import { accessOf, clicks, clickShare, logStore, office, roleIds, roles, samplelog, session, type Role } from "@/lib/office";
import { site } from "@/lib/settings";
import { Logo } from "../Brand";
import { card } from "../ui";
import { Badge, Card, LogoBox, Page, TextLink } from "./ui";

const icons: Record<Role, LucideIcon> = { owner: ShieldCheck, admin: UserRound, editor: FileText, viewer: ChartNoAxesCombined };

/** เดโม่ไม่มี server ตรวจรหัสผ่าน จึงให้เลือกบทบาทแทน และไม่มีช่องให้กรอกรหัสจริง */
export function Login() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-10">
      <div className={`${card} w-full max-w-[460px] rounded-[20px] p-6 sm:p-7`}>
        <Logo width={150} className="-ml-1" />
        <h1 className="mt-5 text-[22px]/[32px] font-bold">เข้าสู่ระบบหลังบ้าน</h1>
        <p className="mt-1 text-[15px]/[24px] text-muted">เลือกบทบาทเพื่อดูว่าแต่ละคนเห็นอะไร</p>
        <ul className="mt-5 flex flex-col gap-2.5">
          {roleIds.map((id) => {
            const Icon = icons[id];
            return (
              <li key={id}>
                <button type="button" onClick={() => session.set(id)} className="flex w-full items-center gap-3.5 rounded-xl border border-line py-3 pr-3 pl-3.5 text-left hover:bg-soft">
                  <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-tint text-link"><Icon size={20} /></span>
                  <span className="min-w-0 flex-1"><b className="block text-[15px]/[24px] font-semibold">{roles[id].name}</b><span className="block text-[13px]/[20px] text-muted">{roles[id].about}</span></span>
                  <ChevronRight size={18} className="text-muted" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <Link href="/th" className="mt-5 text-[14px]/[22px] font-semibold text-link hover:underline">กลับไปหน้าเว็บ</Link>
    </main>
  );
}

const num = (n: number) => n.toLocaleString("en-US");
const sum = (list: { n: number }[]) => list.reduce((a, b) => a + b.n, 0);

/** กราฟเส้นคลิกต่อวัน ชี้หรือเลื่อนด้วยลูกศรเพื่อดูค่าของแต่ละวัน */
export function ClickChart({ data }: { data: typeof clicks }) {
  const [at, setAt] = useState<number | null>(null);
  const W = 1000, H = 220, top = 600;
  const x = (i: number) => (i / (data.length - 1)) * W;
  const y = (n: number) => H - (n / top) * H;
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(d.n).toFixed(1)}`).join("");
  const spot = at === null ? null : data[at];
  const every = Math.ceil(data.length / 5);
  return (
    <div className="flex gap-3">
      <div aria-hidden className="flex h-[220px] flex-col justify-between text-right text-[13px]/[1px] text-muted">{[600, 400, 200, 0].map((n) => <span key={n}>{n}</span>)}</div>
      <div className="min-w-0 flex-1">
        <div
          tabIndex={0}
          role="slider"
          aria-label="คลิกต่อวัน"
          aria-valuemin={0}
          aria-valuemax={data.length - 1}
          aria-valuenow={at ?? data.length - 1}
          aria-valuetext={`${formatDate(data[at ?? data.length - 1].day)} ${num(data[at ?? data.length - 1].n)} คลิก`}
          onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setAt(Math.max(0, Math.min(data.length - 1, Math.round(((e.clientX - b.left) / b.width) * (data.length - 1))))); }}
          onPointerLeave={() => setAt(null)}
          onFocus={() => setAt((v) => v ?? data.length - 1)}
          onBlur={() => setAt(null)}
          onKeyDown={(e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); setAt((v) => Math.max(0, Math.min(data.length - 1, (v ?? data.length - 1) + d))); } }}
          className="relative h-[220px]"
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full overflow-visible">
            {[0, 200, 400, 600].map((n) => <line key={n} x1={0} x2={W} y1={y(n)} y2={y(n)} stroke="var(--color-line)" vectorEffect="non-scaling-stroke" />)}
            <path d={`${line}L${W} ${H}L0 ${H}Z`} fill="var(--color-tint)" opacity={0.6} />
            <path d={line} fill="none" stroke="var(--color-primary)" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            {at !== null && <line x1={x(at)} x2={x(at)} y1={0} y2={H} stroke="var(--color-muted)" vectorEffect="non-scaling-stroke" />}
          </svg>
          {spot && at !== null && (
            <>
              <span className="absolute size-2.5 -translate-1/2 rounded-full bg-primary ring-2 ring-white" style={{ left: `${x(at) / 10}%`, top: y(spot.n) }} />
              <span className={`pointer-events-none absolute top-0 rounded-[10px] border border-line bg-white px-3 py-1.5 text-[13px]/[20px] whitespace-nowrap shadow-[0_8px_24px_rgba(16,52,68,.14)] ${at > data.length / 2 ? "-translate-x-[calc(100%+10px)]" : "translate-x-2.5"}`} style={{ left: `${x(at) / 10}%` }}>
                <b className="block text-[15px]/[22px] font-bold">{num(spot.n)} คลิก</b><span className="text-muted">{formatDate(spot.day)}</span>
              </span>
            </>
          )}
        </div>
        <div aria-hidden className="mt-2.5 flex justify-between text-[13px]/[20px] text-muted">{data.filter((_, i) => i % every === 0 || i === data.length - 1).slice(0, 6).map((d) => <span key={d.day}>{formatDate(d.day).replace(/ \d{4}$/, "")}</span>)}</div>
      </div>
    </div>
  );
}

export function Overview() {
  const s = site.merge(site.store.use());
  const o = office.merge(office.store.use());
  const access = accessOf(o, session.use() ?? "viewer");
  const log = [...logStore.use(), ...samplelog].slice(0, 5);
  const total = sum(clicks);
  const shown = s.hotels.filter((h) => h.on);
  const count = (n: number, text: string, href: string, area: keyof typeof access) => (n && access[area] ? [{ n, text, href }] : []);
  const { deals } = direct.merge(direct.store.use());
  const bookings = useBookings();
  const todo = [
    ...count(deals.filter((d) => d.status === "review").length, "โรงแรมรอตรวจก่อนเปิดขาย", "/th/admin/direct", "direct"),
    ...count(bookings.filter((b) => b.status === "pending").length, "คำขอจองรอโรงแรมรับ", "/th/admin/bookings", "direct"),
    ...count(new Set(bookings.filter((b) => money(b).due).map((b) => b.hotel)).size, "โรงแรมรอรับเงินโอน", "/th/admin/payouts", "direct"),
    ...count(s.providers.filter((p) => p.on && !p.affiliate).length, "เว็บจองยังไม่มีรหัส affiliate", "/th/admin/providers", "partners"),
    ...count(shown.filter((h) => h.gallery.length < 3).length, "ที่พักมีรูปไม่ถึง 3 รูป", "/th/admin/hotels", "hotels"),
    ...count(s.footer.contacts.filter((c) => c.on && !c.href).length, "ช่องทางติดต่อยังไม่มีลิงก์", "/th/admin/footer", "content"),
    ...count(o.words.filter((w) => !w.en || !w.zh).length, "ข้อความยังแปลไม่ครบ", "/th/admin/languages", "content"),
    ...count(o.admins.filter((a) => a.status === "invited").length, "คำเชิญผู้ดูแลยังไม่ตอบรับ", "/th/admin/admins", "users"),
  ];
  const tiles = [
    ["คลิกไปเว็บจอง 30 วัน", num(total)],
    ["ที่พักที่แสดง", `${shown.length}`],
    ["เมืองที่แสดง", `${s.cities.filter((c) => c.on).length}`],
    ["สมาชิก", num(o.members.length)],
  ] as const;
  return (
    <Page title="ภาพรวม">
      <dl className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {tiles.map(([k, v]) => (
          <div key={k} className={`${card} flex flex-col gap-1 rounded-2xl px-5 py-4`}>
            <dt className="text-[14px]/[22px] text-muted">{k}</dt>
            <dd className="text-[28px]/[38px] font-bold tracking-[-0.4px]">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <Card title="คลิกไปเว็บจองต่อวัน" about={formatRange(clicks[0].day, addDays(clicks[0].day, clicks.length - 1))} action={access.reports > 0 && <TextLink href="/th/admin/reports">ดูรายงาน</TextLink>}>
          <ClickChart data={clicks} />
        </Card>
        <Card title="งานที่ต้องจัดการ" flush>
          <ul className="border-t border-line">
            {todo.map((t) => (
              <li key={t.text} className="border-b border-line last:border-0">
                <Link href={t.href} className="flex min-h-[54px] items-center gap-3 px-5 py-2.5 text-[14px]/[22px] hover:bg-soft"><b className="w-7 text-[17px] font-bold text-link">{t.n}</b><span className="flex-1">{t.text}</span><ChevronRight size={16} className="text-muted" /></Link>
              </li>
            ))}
            {!todo.length && <li className="px-5 py-8 text-center text-[14px]/[22px] text-muted">ไม่มีงานค้าง</li>}
          </ul>
        </Card>
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Card title="เว็บจอง" flush>
          <ul className="border-t border-line">
            {s.providers.map((p) => (
              <li key={p.id} className="flex h-[54px] items-center gap-3 border-b border-line px-5 text-[14px]/[22px] last:border-0">
                <LogoBox id={p.id} /><span className="flex-1 text-muted">{num(Math.round(total * clickShare[p.id]))} คลิก</span>
                <Badge tone={!p.on ? "off" : p.id === "expedia" ? "warn" : "good"}>{!p.on ? "ปิดอยู่" : p.id === "expedia" ? "ดึงราคาช้า" : "ทำงานปกติ"}</Badge>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="แก้ไขล่าสุด" flush action={access.system > 0 && <TextLink href="/th/admin/log">ดูทั้งหมด</TextLink>}>
          <ul className="border-t border-line">
            {log.slice(0, 4).map((l, i) => (
              <li key={i} className="flex min-h-[54px] items-center justify-between gap-4 border-b border-line px-5 py-2 text-[14px]/[22px] last:border-0"><span className="min-w-0 truncate">{l.what}</span><span className="shrink-0 text-[13px] text-muted">{l.who}</span></li>
            ))}
          </ul>
        </Card>
      </div>
    </Page>
  );
}

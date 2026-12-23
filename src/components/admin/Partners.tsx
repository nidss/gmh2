"use client";

import { Pencil, RefreshCw } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { offerUrl, type ProviderId } from "@/lib/data";
import { addDays, formatDate, formatRange } from "@/lib/dates";
import { clicks, clickShare, office } from "@/lib/office";
import { site, type ProviderData } from "@/lib/settings";
import { defaultSearch } from "@/lib/store";
import { card, toast } from "../ui";
import { ClickChart } from "./Start";
import { Badge, Card, Cell, EditButton, Empty, Field, IconButton, Input, LogoBox, Mover, Page, ResetButton, Row, SaveBar, Select, Table, Tabs, TextArea, TextLink, Thumb, Toggle, useDraft, useEditable, usePages } from "./ui";

const num = (n: number) => n.toLocaleString("en-US");

export function ProviderList() {
  const router = useRouter();
  const d = useDraft(site, ["providers"], "แก้รายการเว็บจอง");
  const { hotels } = site.merge(site.store.use());
  const { providers } = d.value;
  const on = providers.filter((p) => p.on).length;
  const { rows, pager, from } = usePages(providers, 10);
  return (
    <Page title="เว็บจอง" preview="/th#how" about="เว็บที่ปิดจะไม่มีราคาบนหน้าเว็บ ลำดับในตารางคือลำดับโลโก้ในหน้าแรก" actions={<ResetButton draft={d} />}>
      <Card flush className="overflow-hidden">
        <Table min={780} head={["ลำดับ", "เว็บจอง", "รหัส affiliate", "ที่พักที่มีราคา", "เปิดใช้", <span key="a" className="sr-only">จัดการ</span>]}>
          {rows.map((p, i) => (
            <Row key={p.id} className="md:h-[68px]">
              <Cell at={6} span={3} line label="ลำดับ" className="md:w-[140px]"><span className="flex items-center gap-1"><span className="w-5 text-muted">{from + i + 1}</span><Mover list={providers} at={from + i} name={p.name} onChange={(next) => d.set({ providers: next })} /></span></Cell>
              <Cell at={1} span={2}><span className="flex items-center gap-4"><LogoBox id={p.id} /><TextLink href={`/th/admin/providers/edit?id=${p.id}`}>{p.name}</TextLink></span></Cell>
              <Cell at={3} label="รหัส affiliate">{p.affiliate ? <span className="font-medium">{p.affiliate}</span> : <Badge tone="warn">ยังไม่ใส่</Badge>}</Cell>
              <Cell at={4} label="ที่พักที่มีราคา">{hotels.filter((h) => h.offers.some((o) => o.provider === p.id)).length} แห่ง</Cell>
              <Cell at={2} end><Toggle on={p.on} disabled={p.on && on === 1} onChange={(v) => d.set({ providers: providers.map((x) => (x.id === p.id ? { ...x, on: v } : x)) })} label={`เปิดใช้ ${p.name}`} /></Cell>
              <Cell at={5} end><span className="flex justify-end max-md:-mr-2"><IconButton label={`ตั้งค่า ${p.name}`} disabled={d.dirty} onClick={() => router.push(`/th/admin/providers/edit?id=${p.id}`)}><Pencil size={17} /></IconButton></span></Cell>
            </Row>
          ))}
        </Table>
        {pager}
      </Card>
      {on === 1 && <p className="text-[14px]/[22px] text-muted">ต้องเปิดไว้อย่างน้อย 1 เว็บ ไม่งั้นหน้าเว็บจะไม่มีราคาให้แสดง</p>}
      <SaveBar draft={d} />
    </Page>
  );
}

const slots = [["{affiliate}", "รหัส affiliate"], ["{hotel}", "ชื่อที่พัก"], ["{checkin}", "วันเช็กอิน"], ["{checkout}", "วันเช็กเอาต์"], ["{guests}", "จำนวนคน"], ["{rooms}", "จำนวนห้อง"]];

export function ProviderEdit() {
  const id = useSearchParams().get("id");
  const back = { href: "/th/admin/providers", label: "เว็บจอง" };
  const d = useDraft(site, ["providers"], `ตั้งค่าเว็บจอง ${site.merge(site.store.get()).providers.find((p) => p.id === id)?.name ?? ""}`);
  const p = d.value.providers.find((x) => x.id === id);
  const ok = useEditable();
  if (!p) return <Page title="ไม่พบเว็บจองนี้" back={back}><Card><Empty><TextLink href={back.href}>กลับไปรายการเว็บจอง</TextLink></Empty></Card></Page>;
  const set = (patch: Partial<ProviderData>) => d.set({ providers: d.value.providers.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  const sample = { hotel: "โรงแรมม่านฟ้าริมอ่าว", checkin: defaultSearch.checkIn, checkout: defaultSearch.checkOut, guests: 2, rooms: 1 };
  const url = offerUrl(p, sample);
  const bad = !/^https:\/\/[^\s/]+\./.test(p.url) || !/^https:\/\/[^\s/{]+\./.test(p.link);
  const only = p.on && d.value.providers.filter((x) => x.on).length === 1;
  return (
    <Page title={p.name} back={back}>
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Card title="ลิงก์ affiliate" about="ใช้ตอนผู้ใช้กดดูข้อเสนอ แล้วเว็บพาไปหน้าจอง">
            <Field label="รหัส affiliate" hint="รหัสนี้เห็นได้ในลิงก์อยู่แล้ว ไม่ใช่รหัสลับ"><Input value={p.affiliate} onChange={(e) => set({ affiliate: e.target.value.trim() })} placeholder="เช่น 1234567" /></Field>
            <Field label="รูปแบบลิงก์" hint="กดค่าด้านล่างเพื่อเติมต่อท้าย ตรวจชื่อพารามิเตอร์กับคู่มือของเว็บจองก่อนใช้จริง"><TextArea rows={2} value={p.link} onChange={(e) => set({ link: e.target.value.replace(/\s/g, "") })} /></Field>
            <div className="flex flex-wrap gap-2">{slots.map(([slot, name]) => <button key={slot} type="button" disabled={!ok} onClick={() => set({ link: p.link + slot })} className="h-8 rounded-lg border border-line px-2.5 text-[13px] hover:bg-soft disabled:opacity-50"><b className="font-semibold">{slot}</b> {name}</button>)}</div>
            <Field label="หน้าแรกของเว็บ" hint="ใช้เมื่อยังไม่ใส่รหัส affiliate"><Input value={p.url} onChange={(e) => set({ url: e.target.value.trim() })} /></Field>
          </Card>
          <Card title="ตัวอย่างลิงก์ที่ได้" about={`${sample.hotel} · ${formatRange(sample.checkin, sample.checkout)} · 2 คน 1 ห้อง`}>
            <p className="rounded-xl bg-soft px-4 py-3 text-[14px]/[22px] [overflow-wrap:anywhere]">{url}</p>
            {!p.affiliate && <p className="text-[14px]/[22px] text-muted">ยังไม่มีรหัส affiliate ลิงก์จึงไปหน้าแรกของเว็บ และจะไม่ได้ค่าคอมมิชชัน</p>}
          </Card>
        </div>
        <div className="flex flex-col gap-5">
          <Card title="สถานะ"><LogoBox id={p.id} /><Toggle on={p.on} disabled={only} onChange={(on) => set({ on })} label={`เปิดใช้ ${p.name}`} text={<>แสดงราคาจากเว็บนี้<span className="block text-[13px]/[20px] text-muted">{only ? "ต้องเปิดไว้อย่างน้อย 1 เว็บ" : "ปิดแล้วราคาจะหายจากทุกหน้า"}</span></>} /></Card>
          <Card title="API key">
            <Field label="กุญแจสำหรับดึงราคา" hint="ยังไม่เปิดให้ใส่กุญแจ"><Input disabled placeholder="ยังใส่ไม่ได้" /></Field>
          </Card>
        </div>
      </div>
      <SaveBar draft={d} error={bad ? "ลิงก์ต้องขึ้นต้นด้วย https://" : undefined} />
    </Page>
  );
}

const jobs: { id: ProviderId; last: string; took: string; got: number; tone: "good" | "warn"; state: string }[] = [
  { id: "agoda", last: "วันนี้ 12:00", took: "42 วินาที", got: 15, tone: "good", state: "สำเร็จ" },
  { id: "trip", last: "วันนี้ 12:00", took: "38 วินาที", got: 15, tone: "good", state: "สำเร็จ" },
  { id: "booking", last: "วันนี้ 12:01", took: "51 วินาที", got: 15, tone: "good", state: "สำเร็จ" },
  { id: "expedia", last: "วันนี้ 12:03", took: "3 นาที 12 วินาที", got: 14, tone: "warn", state: "ช้ากว่าปกติ" },
];
const problems = [
  ["วันนี้ 12:03", "Expedia", "เว็บจองตอบช้า ดึงใหม่ 2 ครั้งจึงสำเร็จ"],
  ["วันนี้ 06:02", "Expedia", "ไม่มีราคาของ ลมทะเล เรสซิเดนซ์"],
  ["เมื่อวาน 18:00", "Trip.com", "ดึงราคาไม่สำเร็จ 1 ครั้ง ใช้ราคาจากรอบก่อนแทน"],
];

export function FetchPage() {
  const d = useDraft(office, ["fetch"], "ตั้งรอบดึงราคา");
  const { providers } = site.merge(site.store.use());
  const f = d.value.fetch;
  const set = (patch: Partial<typeof f>) => d.set({ fetch: { ...f, ...patch } });
  return (
    <Page title="การดึงราคา" actions={<EditButton onClick={() => toast("ยังดึงราคาไม่ได้ ต้องเชื่อมต่อเว็บจองก่อน")}><RefreshCw size={16} />ดึงราคาตอนนี้</EditButton>}>
      <Card title="สถานะล่าสุด" flush className="overflow-hidden">
        <Table min={720} head={["เว็บจอง", "ดึงล่าสุด", "ใช้เวลา", "ที่พักที่ได้ราคา", "สถานะ"]}>
          {jobs.map((j) => {
            const on = providers.find((p) => p.id === j.id)?.on;
            return <Row key={j.id} className="md:h-14"><Cell at={1}><LogoBox id={j.id} /></Cell><Cell at={3} label="ดึงล่าสุด">{j.last}</Cell><Cell at={4} label="ใช้เวลา">{j.took}</Cell><Cell at={5} label="ที่พักที่ได้ราคา">{j.got} จาก 15</Cell><Cell at={2} span={2} end><Badge tone={on ? j.tone : "off"}>{on ? j.state : "ปิดอยู่"}</Badge></Cell></Row>;
          })}
        </Table>
      </Card>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Card title="รอบการดึงราคา">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="ดึงทุก"><Select value={f.every} onChange={(e) => set({ every: e.target.value })} options={[["1", "1 ชั่วโมง"], ["3", "3 ชั่วโมง"], ["6", "6 ชั่วโมง"], ["12", "12 ชั่วโมง"], ["24", "24 ชั่วโมง"]]} /></Field>
            <Field label="เริ่มรอบแรกเวลา"><Select value={f.from} onChange={(e) => set({ from: e.target.value })} options={Array.from({ length: 24 }, (_, h) => `${h}`.padStart(2, "0") + ":00").map((t) => [t, t])} /></Field>
          </div>
          <Toggle on={f.retry} onChange={(retry) => set({ retry })} label="ดึงใหม่เองเมื่อไม่สำเร็จ" text={<>ดึงใหม่เองเมื่อไม่สำเร็จ<span className="block text-[13px]/[20px] text-muted">ลองอีก 3 ครั้ง ห่างกัน 5 นาที</span></>} />
          <Toggle on={f.alert} onChange={(alert) => set({ alert })} label="ส่งอีเมลเมื่อดึงไม่ได้ทั้งรอบ" text="ส่งอีเมลเมื่อดึงไม่ได้ทั้งรอบ" />
        </Card>
        <Card title="ปัญหาที่พบ" flush>
          <ul className="border-t border-line">
            {problems.map(([at, who, what]) => <li key={at} className="border-b border-line px-5 py-3 text-[14px]/[22px] last:border-0"><span className="block">{what}</span><span className="text-[13px] text-muted">{who} · {at}</span></li>)}
          </ul>
        </Card>
      </div>
      <SaveBar draft={d} />
    </Page>
  );
}

const weights = [0.17, 0.14, 0.12, 0.1, 0.09, 0.08];
const ranges: [string, string][] = [["7", "7 วัน"], ["14", "14 วัน"], ["30", "30 วัน"]];

export function ClickReport() {
  const [days, setDays] = useState("30");
  const { hotels, providers, cities } = site.merge(site.store.use());
  const data = clicks.slice(-Number(days));
  const total = data.reduce((a, b) => a + b.n, 0);
  const share = [...providers].sort((a, b) => clickShare[b.id] - clickShare[a.id]).map((p) => ({ ...p, n: Math.round(total * clickShare[p.id]) }));
  const best = data.reduce((a, b) => (b.n > a.n ? b : a));
  const top = ["hotel-1", "hotel-7", "hotel-2", "hotel-10", "hotel-13", "hotel-6"].map((id, i) => ({ h: hotels.find((x) => x.id === id), n: Math.round(total * weights[i]) })).filter((x) => x.h);
  const download = () => {
    const text = `\ufeffวันที่,คลิก\n${data.map((d) => `${d.day},${d.n}`).join("\n")}`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    a.download = `clicks-${days}d.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <Page title="รายงานคลิก" actions={<button type="button" onClick={download} className="inline-flex h-10 items-center rounded-[10px] border border-line bg-white px-4 text-[14px] font-semibold hover:bg-soft">ดาวน์โหลด CSV</button>}>
      <Tabs label="ช่วงเวลา" items={ranges} value={days} onChange={setDays} />
      <dl className="grid gap-4 sm:grid-cols-3">
        {[["คลิกทั้งหมด", num(total)], ["เฉลี่ยต่อวัน", num(Math.round(total / data.length))], ["วันที่คลิกมากสุด", `${formatDate(best.day).replace(/ \d{4}$/, "")} · ${num(best.n)}`]].map(([k, v]) => (
          <div key={k} className={`${card} rounded-2xl px-5 py-4`}><dt className="text-[14px]/[22px] text-muted">{k}</dt><dd className="text-[24px]/[34px] font-bold tracking-[-0.3px]">{v}</dd></div>
        ))}
      </dl>
      <Card title="คลิกต่อวัน" about={formatRange(data[0].day, addDays(data[0].day, data.length - 1))}><ClickChart key={days} data={data} /></Card>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Card title="แยกตามเว็บจอง">
          <ul className="flex flex-col gap-4">
            {share.map((p) => (
              <li key={p.id} title={`${p.name} ${num(p.n)} คลิก`} className="grid grid-cols-[104px_1fr_auto] items-center gap-3 text-[14px]/[22px]">
                <LogoBox id={p.id} />
                <span className="h-3.5"><span className="block h-full rounded-r-[4px] bg-primary" style={{ width: `${(p.n / share[0].n) * 100}%` }} /></span>
                <span className="w-[104px] text-right"><b className="font-semibold">{num(p.n)}</b> <span className="text-muted">({Math.round(clickShare[p.id] * 100)}%)</span></span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="ที่พักที่คลิกมากสุด" flush>
          <ol className="border-t border-line">
            {top.map(({ h, n }, i) => (
              <li key={h!.id} className="flex items-center gap-3 border-b border-line px-5 py-2.5 text-[14px]/[22px] last:border-0">
                <span className="w-4 text-muted">{i + 1}</span><Thumb id={h!.photo} className="size-10" />
                <span className="min-w-0 flex-1"><span className="block truncate font-medium">{h!.name}</span><span className="text-[13px] text-muted">{cities.find((c) => c.id === h!.city)?.name}</span></span>
                <b className="font-semibold">{num(n)}</b>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </Page>
  );
}

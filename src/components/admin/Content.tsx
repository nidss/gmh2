"use client";

import { Plus } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import cn from "@/assets/flags/cn.svg";
import th from "@/assets/flags/th.svg";
import us from "@/assets/flags/us.svg";
import { baht, safeLink } from "@/lib/data";
import { styles } from "@/lib/content";
import { direct } from "@/lib/direct";
import { office } from "@/lib/office";
import { library, photoOf, site, type HotelData, type LegalData, type PhotoItem } from "@/lib/settings";
import { useUploads } from "@/lib/uploads";
import { contactLogos } from "../Footer";
import { Badge, Card, Cell, confirm, EditButton, Empty, Field, Input, Modal, Mover, Page, PhotoField, RemoveButton, ResetButton, Row, SaveBar, SearchInput, Select, Table, Tabs, TextArea, TextLink, Thumb, Toggle, useDraft, useEditable, usePages } from "./ui";

const row = "flex flex-wrap items-center gap-3 border-b border-line px-5 py-3 last:border-0";

export function HomePage() {
  const d = useDraft(site, ["home"], "แก้หน้าแรก");
  const { home } = d.value;
  const set = (patch: Partial<typeof home>) => d.set({ home: { ...home, ...patch } });
  const sub: Record<string, string> = { recommended: "/th/admin/recommended", faq: "/th/admin/faq", destinations: "/th/admin/cities" };
  return (
    <Page title="หน้าแรก" actions={<ResetButton draft={d} />}>
      <Card title="ส่วนบนสุด">
        <div className="grid items-start gap-5 xl:grid-cols-2">
          <div className="flex flex-col gap-4">
            <Field label="หัวข้อใหญ่"><Input value={home.title} onChange={(e) => set({ title: e.target.value })} /></Field>
            <Field label="ข้อความใต้หัวข้อ"><Input value={home.sub} onChange={(e) => set({ sub: e.target.value })} /></Field>
            <PhotoField label="รูปพื้นหลัง" id={home.photo} onChange={(photo) => set({ photo })} />
          </div>
          <div>
            <p className="pb-1.5 text-[14px]/[22px] font-medium">ตัวอย่าง</p>
            <div className="relative h-[236px] overflow-hidden rounded-xl text-white">
              <Image src={photoOf(home.photo)} alt="" className="absolute inset-0 size-full object-cover" />
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,29,59,.75),rgba(8,32,59,.33)_53%,transparent_90%)]" />
              <div className="absolute inset-x-6 top-1/2 -translate-y-1/2"><p className="text-[25px]/[36px] font-bold">{home.title}</p><p className="mt-1 text-[14px]/[22px]">{home.sub}</p></div>
            </div>
          </div>
        </div>
      </Card>
      <Card title="รูปในส่วนเลือกตามสไตล์การพัก">
        <div className="grid gap-5 md:grid-cols-2">
          {styles.map((s) => <PhotoField key={s.id} label={s.title} id={home.styles?.[s.id] ?? s.id} onChange={(photo) => set({ styles: { ...home.styles, [s.id]: photo } })} />)}
        </div>
      </Card>
      <Card title="ส่วนต่าง ๆ ในหน้า" about="เรียงจากบนลงล่างตามหน้าเว็บ" flush>
        <ul className="border-t border-line">
          {home.sections.map((s, i) => (
            <li key={s.id} className={row}>
              <span className="w-5 text-[14px] text-muted">{i + 1}</span>
              <Mover list={home.sections} at={i} name={s.title} onChange={(sections) => set({ sections })} />
              <Input aria-label={`หัวข้อส่วนที่ ${i + 1}`} value={s.title} onChange={(e) => set({ sections: home.sections.map((x) => (x.id === s.id ? { ...x, title: e.target.value } : x)) })} className="flex-1 basis-[240px] max-md:order-1" />
              <span className="text-[14px] max-md:ml-auto md:w-[92px]">{sub[s.id] && <TextLink href={sub[s.id]}>แก้เนื้อหา</TextLink>}</span>
              <span className="md:ml-auto"><Toggle on={s.on} onChange={(on) => set({ sections: home.sections.map((x) => (x.id === s.id ? { ...x, on } : x)) })} label={`แสดงส่วน ${s.title}`} /></span>
            </li>
          ))}
        </ul>
      </Card>
      <SaveBar draft={d} error={!home.title.trim() || home.sections.some((s) => !s.title.trim()) ? "หัวข้อว่างไม่ได้" : undefined} />
    </Page>
  );
}

export function Recommended() {
  const d = useDraft(site, ["recommended"], "แก้ที่พักแนะนำ");
  const all = site.merge(site.store.use());
  const r = d.value.recommended;
  const ok = useEditable();
  const [text, setText] = useState("");
  const set = (patch: Partial<typeof r>) => d.set({ recommended: { ...r, ...patch } });
  const key = r.auto ? "pool" : "ids";
  const ids = r[key];
  const get = (id: string) => all.hotels.find((h) => h.id === id);
  const city = (h: HotelData) => all.cities.find((c) => c.id === h.city)?.name;
  const found = all.hotels.filter((h) => h.on && `${h.name} ${city(h)}`.includes(text.trim()));
  const chosen = usePages(ids, 10, { filter: key, auto: true });
  const more = usePages(found.filter((h) => !ids.includes(h.id)), 10, { filter: `${key} ${text}`, auto: true });
  const modes = [
    { auto: true, title: "เลือกให้ตามประเทศของผู้ใช้", text: "ที่พักในประเทศเดียวกับผู้ใช้ขึ้นก่อน ไม่ครบ 4 แห่งค่อยเติมจากประเทศอื่น" },
    { auto: false, title: "จัดเองทุกตำแหน่ง", text: "ทุกคนเห็นที่พักชุดเดียวกันตามลำดับที่จัดไว้" },
  ];
  const line = (h: HotelData) => <><Thumb id={h.photo} className="size-11" /><span className="min-w-0 flex-1 text-[14px]/[22px]"><span className="block truncate font-medium">{h.name}</span><span className="text-[13px] text-muted">{city(h)} · {h.offers.length ? baht(Math.min(...h.offers.map((o) => o.price)), 0) : "ยังไม่มีราคา"}</span></span></>;
  return (
    <Page title="ที่พักแนะนำ" actions={<ResetButton draft={d} />}>
      <fieldset disabled={!ok} className="grid gap-4 md:grid-cols-2">
        <legend className="sr-only">วิธีเลือกที่พักแนะนำ</legend>
        {modes.map((m) => (
          <label key={m.title} className={`flex gap-3 rounded-2xl border bg-white px-5 py-4 ${r.auto === m.auto ? "border-primary ring-1 ring-primary" : "border-line"}`}>
            <input type="radio" name="mode" checked={r.auto === m.auto} onChange={() => set({ auto: m.auto })} className="mt-1 size-4 shrink-0 accent-primary" />
            <span><b className="block text-[15px]/[24px] font-semibold">{m.title}</b><span className="text-[14px]/[22px] text-muted">{m.text}</span></span>
          </label>
        ))}
      </fieldset>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Card title={r.auto ? `ที่พักที่ให้เลือกได้ (${ids.length})` : `ที่พักที่จัดไว้ (${ids.length})`} about={r.auto ? "หน้าแรกจะหยิบ 4 แห่งจากรายการนี้" : "แสดงทุกแห่งในรายการนี้ แถวละ 4"} flush>
          <ul className="border-t border-line">
            {chosen.rows.map((id, k) => {
              const i = chosen.from + k;
              const h = get(id);
              return h && (
                <li key={id} className="flex items-center gap-3 border-b border-line px-5 py-2.5 last:border-0">
                  {!r.auto && <span className="w-4 text-[14px] text-muted">{i + 1}</span>}{line(h)}
                  <span className="flex">{!r.auto && <Mover list={ids} at={i} name={h.name} onChange={(next) => set({ [key]: next })} />}<RemoveButton name={h.name} disabled={ids.length === 1} onClick={() => set({ [key]: ids.filter((x) => x !== id) })} /></span>
                </li>
              );
            })}
          </ul>
          {chosen.pager}
        </Card>
        <Card title="เพิ่มที่พัก" flush>
          <div className="px-5 pb-3.5"><SearchInput label="ค้นหาชื่อที่พักหรือเมือง" value={text} onChange={setText} /></div>
          <ul className="border-t border-line">
            {more.rows.map((h) => <li key={h.id} className="flex items-center gap-3 border-b border-line px-5 py-2.5 last:border-0">{line(h)}<EditButton aria-label={`เพิ่ม ${h.name}`} onClick={() => set({ [key]: [...ids, h.id] })}>เพิ่ม</EditButton></li>)}
            {!more.rows.length && <Empty>ไม่มีที่พักให้เพิ่มแล้ว</Empty>}
          </ul>
          {more.pager}
        </Card>
      </div>
      <SaveBar draft={d} />
    </Page>
  );
}

export function Faq() {
  const d = useDraft(site, ["faq"], "แก้คำถามที่พบบ่อย");
  const { faq } = d.value;
  const change = (i: number, patch: Partial<(typeof faq)[number]>) => d.set({ faq: faq.map((f, k) => (k === i ? { ...f, ...patch } : f)) });
  return (
    <Page title="คำถามที่พบบ่อย" preview="/th#faq" about="โชว์ท้ายหน้าแรก คำถามแรกจะเปิดคำตอบไว้ให้" actions={<><ResetButton draft={d} /><EditButton kind="primary" onClick={() => d.set({ faq: [...faq, { q: "", a: "", on: true }] })}><Plus size={17} />เพิ่มคำถาม</EditButton></>}>
      <ul className="flex flex-col gap-4">
        {faq.map((f, i) => (
          <li key={i} className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-center gap-2 pb-3">
              <b className="flex-1 text-[14px]/[22px] font-semibold text-muted">ข้อที่ {i + 1}</b>
              <Mover list={faq} at={i} name={`ข้อที่ ${i + 1}`} onChange={(next) => d.set({ faq: next })} />
              <RemoveButton name={`ข้อที่ ${i + 1}`} onClick={async () => { if (!f.q || (await confirm({ title: "ลบคำถามนี้?", text: `"${f.q}" จะหายจากหน้าแรกหลังกดบันทึก`, action: "ลบคำถาม", danger: true }))) d.set({ faq: faq.filter((_, k) => k !== i) }); }} />
              <Toggle on={f.on} onChange={(on) => change(i, { on })} label={`แสดงข้อที่ ${i + 1}`} />
            </div>
            <div className="flex flex-col gap-3">
              <Input aria-label={`คำถามข้อที่ ${i + 1}`} placeholder="คำถาม" value={f.q} onChange={(e) => change(i, { q: e.target.value })} className="font-semibold" />
              <TextArea aria-label={`คำตอบข้อที่ ${i + 1}`} placeholder="คำตอบ" rows={2} value={f.a} onChange={(e) => change(i, { a: e.target.value })} />
            </div>
          </li>
        ))}
      </ul>
      {!faq.length && <Card><Empty>ยังไม่มีคำถาม</Empty></Card>}
      <SaveBar draft={d} error={faq.some((f) => !f.q.trim() || !f.a.trim()) ? "ใส่คำถามและคำตอบให้ครบทุกข้อ" : undefined} />
    </Page>
  );
}

export function Footer() {
  const d = useDraft(site, ["footer"], "แก้ท้ายเว็บและช่องทางติดต่อ");
  const f = d.value.footer;
  const set = (patch: Partial<typeof f>) => d.set({ footer: { ...f, ...patch } });
  const contact = (id: string, patch: object) => set({ contacts: f.contacts.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
  const help = (i: number, patch: object) => set({ help: f.help.map((h, k) => (k === i ? { ...h, ...patch } : h)) });
  return (
    <Page title="ท้ายเว็บและการติดต่อ" actions={<ResetButton draft={d} />}>
      <Card title="ช่องทางการติดต่อ" about="ช่องที่ยังไม่มีลิงก์จะขึ้นข้อความว่ายังไม่เปิดใช้งานเมื่อกด" flush>
        <ul className="border-t border-line">
          {f.contacts.map((c, i) => (
            <li key={c.id} className={row}>
              <Mover list={f.contacts} at={i} name={c.name} onChange={(contacts) => set({ contacts })} />
              <span className="flex w-[126px] items-center gap-2.5 text-[15px] font-medium"><svg viewBox="0 0 24 24" width={20} height={20} fill={contactLogos[c.id].color} aria-hidden><path d={contactLogos[c.id].path} /></svg>{c.name}</span>
              <Input aria-label={`ลิงก์ ${c.name}`} placeholder="https://" value={c.href} onChange={(e) => contact(c.id, { href: e.target.value.trim() })} className="flex-1 basis-[240px]" />
              <Toggle on={c.on} onChange={(on) => contact(c.id, { on })} label={`แสดง ${c.name}`} />
            </li>
          ))}
        </ul>
      </Card>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Card title="ข้อความ">
          <Field label="ใต้โลโก้"><TextArea rows={2} value={f.intro} onChange={(e) => set({ intro: e.target.value })} /></Field>
          <Field label="แถบล่างสุด"><Input value={f.note} onChange={(e) => set({ note: e.target.value })} /></Field>
          <Field label="จำนวนเมืองในแถวจุดหมาย" hint="หยิบจากจุดหมายยอดนิยมตามลำดับ"><Select value={f.cities} onChange={(e) => set({ cities: Number(e.target.value) })} options={[4, 5, 6, 7, 8].map((n) => [`${n}`, `${n} เมือง`])} /></Field>
        </Card>
        <Card title="ลิงก์ในแถวช่วยเหลือ" about="Sitemap อยู่ล่างสุดเสมอ" flush>
          <ul className="border-t border-line">
            {f.help.map((h, i) => (
              <li key={h.href} className={row}>
                <Mover list={f.help} at={i} name={h.label} onChange={(next) => set({ help: next })} />
                <Input aria-label={`ชื่อลิงก์ ${h.href}`} value={h.label} onChange={(e) => help(i, { label: e.target.value })} className="flex-1" />
                <Toggle on={h.on} onChange={(on) => help(i, { on })} label={`แสดง ${h.label}`} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <SaveBar draft={d} error={f.contacts.some((c) => c.href && !safeLink(c.href)) ? "ลิงก์ติดต่อต้องขึ้นต้นด้วย https://" : f.help.some((h) => !h.label.trim()) ? "ชื่อลิงก์ว่างไม่ได้" : undefined} />
    </Page>
  );
}

export function LegalEditor() {
  const d = useDraft(site, ["privacy", "terms"], "แก้นโยบายและข้อตกลง");
  const [id, setId] = useState<"privacy" | "terms">("privacy");
  const doc = d.value[id];
  const set = (patch: Partial<LegalData>) => d.set({ [id]: { ...doc, ...patch } });
  const part = (i: number, patch: object) => set({ sections: doc.sections.map((s, k) => (k === i ? { ...s, ...patch } : s)) });
  return (
    <Page title="นโยบายและข้อตกลง" preview={id === "privacy" ? "/th/privacy-policy" : "/th/terms-of-service"} actions={<ResetButton draft={d} />}>
      <Tabs label="เอกสาร" items={[["privacy", "นโยบายความเป็นส่วนตัว"], ["terms", "ข้อตกลงการใช้งาน"]]} value={id} onChange={(v) => setId(v as typeof id)} />
      <Card title="ส่วนต้น">
        <div className="grid gap-4 sm:grid-cols-[1fr_240px]">
          <Field label="ชื่อเอกสาร"><Input value={doc.title} onChange={(e) => set({ title: e.target.value })} /></Field>
          <Field label="วันที่อัปเดตล่าสุด"><Input value={doc.updated} onChange={(e) => set({ updated: e.target.value })} /></Field>
        </div>
        <Field label="ย่อหน้าเปิด"><TextArea key={id} rows={4} value={doc.intro} onChange={(e) => set({ intro: e.target.value })} /></Field>
      </Card>
      <Card title={`หัวข้อ (${doc.sections.length})`} about="เว้นบรรทัดว่างเพื่อขึ้นย่อหน้าใหม่ ขึ้นต้นด้วย - เพื่อทำรายการ และใส่ ** ครอบคำที่ต้องการให้หนา" action={<EditButton onClick={() => set({ sections: [...doc.sections, { title: "หัวข้อใหม่", body: "" }] })}><Plus size={17} />เพิ่มหัวข้อ</EditButton>} flush>
        <ul className="border-t border-line">
          {doc.sections.map((s, i) => (
            <li key={`${id}${i}`} className="border-b border-line last:border-0">
              <details open={i === 0} className="group">
                <summary className="flex min-h-[56px] list-none items-center gap-3 px-5 py-1.5 text-[15px]/[24px] font-semibold -outline-offset-2 [&::-webkit-details-marker]:hidden">
                  <span className="flex-1">{i + 1}. {s.title}</span>
                  <span className="text-[14px] font-semibold text-link group-open:hidden">แก้ไข</span><span className="hidden text-[14px] font-semibold text-link group-open:inline">ย่อ</span>
                </summary>
                <div className="flex flex-col gap-3 px-5 pb-5">
                  <div className="flex items-center gap-2">
                    <Input aria-label={`ชื่อหัวข้อที่ ${i + 1}`} value={s.title} onChange={(e) => part(i, { title: e.target.value })} />
                    <Mover list={doc.sections} at={i} name={s.title} onChange={(sections) => set({ sections })} />
                    <RemoveButton name={s.title} disabled={doc.sections.length === 1} onClick={async () => { if (await confirm({ title: "ลบหัวข้อนี้?", text: `หัวข้อ "${s.title}" จะหายจากเอกสารหลังกดบันทึก`, action: "ลบหัวข้อ", danger: true })) set({ sections: doc.sections.filter((_, k) => k !== i) }); }} />
                  </div>
                  <TextArea aria-label={`เนื้อหาหัวข้อที่ ${i + 1}`} rows={8} value={s.body} onChange={(e) => part(i, { body: e.target.value })} />
                </div>
              </details>
            </li>
          ))}
        </ul>
      </Card>
      <SaveBar draft={d} error={[d.value.privacy, d.value.terms].some((x) => !x.title.trim() || x.sections.some((s) => !s.title.trim())) ? "ชื่อเอกสารและชื่อหัวข้อว่างไม่ได้" : undefined} />
    </Page>
  );
}

export function SeoPage() {
  const d = useDraft(office, ["seo"], "แก้ SEO");
  const [id, setId] = useState("home");
  const s = d.value.seo.find((x) => x.id === id)!;
  const set = (patch: Partial<typeof s>) => d.set({ seo: d.value.seo.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  const [host, name] = ["nidss.github.io", "Go More Hub"];
  return (
    <Page title="SEO" actions={<ResetButton draft={d} />}>
      <Tabs label="หน้า" items={d.value.seo.map((x) => [x.id, x.name])} value={id} onChange={setId} />
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Card title={s.name} about={s.path}>
          <Field label="ชื่อบนแท็บและผลค้นหา" hint={`${s.title.length} ตัวอักษร แนะนำไม่เกิน 60`}><Input value={s.title} onChange={(e) => set({ title: e.target.value })} /></Field>
          <Field label="คำอธิบาย" hint={`${s.description.length} ตัวอักษร แนะนำไม่เกิน 155`}><TextArea value={s.description} onChange={(e) => set({ description: e.target.value })} /></Field>
          <Toggle on={s.index} onChange={(index) => set({ index })} label="ให้เครื่องมือค้นหาเก็บหน้านี้" text="ให้เครื่องมือค้นหาเก็บหน้านี้" />
          <p className="text-[13px]/[20px] text-muted">คำในวงเล็บปีกกา เช่น {"{เมือง}"} จะถูกแทนด้วยค่าจริงของแต่ละหน้า</p>
        </Card>
        <Card title="ตัวอย่างในผลค้นหา">
          <div className="rounded-xl border border-line p-4">
            <p className="text-[13px]/[20px] text-muted">{name} · {host}{s.path}</p>
            <p className="mt-1 text-[18px]/[27px] font-medium text-link">{s.title || "ยังไม่มีชื่อ"}</p>
            <p className="mt-1 text-[14px]/[22px] text-muted">{s.description || "ยังไม่มีคำอธิบาย"}</p>
          </div>
          {!s.index && <Badge tone="off">หน้านี้จะไม่ขึ้นในผลค้นหา</Badge>}
        </Card>
      </div>
      <SaveBar draft={d} error={d.value.seo.some((x) => !x.title.trim()) ? "ชื่อบนแท็บว่างไม่ได้" : undefined} />
    </Page>
  );
}

const flags = { th: [th, "ภาษาไทย"], en: [us, "English"], "zh-Hans": [cn, "简体中文"] } as const;

export function Languages() {
  const langs = useDraft(site, ["languages"], "แก้ภาษาที่เปิดใช้");
  const words = useDraft(office, ["words"], "แก้คำแปล");
  const list = words.value.words;
  const { rows, pager } = usePages(list, 10);
  const done = (k: "en" | "zh") => list.filter((w) => w[k].trim()).length;
  // มีสองชุดค่าแต่แถบบันทึกเดียว บันทึกเฉพาะชุดที่แก้
  const both = { dirty: langs.dirty || words.dirty, save: () => { if (langs.dirty) langs.save(); if (words.dirty) words.save(); }, cancel: () => { langs.cancel(); words.cancel(); } };
  return (
    <Page title="ภาษา" actions={<ResetButton draft={langs.changed ? langs : words} />}>
      <div className="grid gap-4 md:grid-cols-3">
        {langs.value.languages.map((l) => {
          const [flag, name] = flags[l.id];
          const n = l.id === "th" ? list.length : done(l.id === "en" ? "en" : "zh");
          return (
            <div key={l.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-white px-5 py-4">
              <div className="flex items-center gap-3"><Image src={flag} alt="" width={28} height={21} className="rounded-[3px] ring-1 ring-black/10" /><b lang={l.id} className="flex-1 text-[16px]/[24px] font-semibold">{name}</b><Toggle on={l.on} disabled={l.id === "th"} onChange={(on) => langs.set({ languages: langs.value.languages.map((x) => (x.id === l.id ? { ...x, on } : x)) })} label={`แสดง ${name} ในเมนูภาษา`} /></div>
              <p className="text-[14px]/[22px] text-muted">{l.id === "th" ? "ภาษาหลัก ปิดไม่ได้" : `แปลแล้ว ${n} จาก ${list.length} ข้อความ`}</p>
            </div>
          );
        })}
      </div>
      <Card title="คำแปล" flush className="overflow-hidden">
        <Table min={760} head={["ไทย", "English", <span key="zh" lang="zh-Hans">简体中文</span>]}>
          {rows.map((w) => (
            <Row key={w.id}>
              <Cell at={0} span={3} className="font-medium max-md:text-[15px] md:w-[28%]">{w.th}</Cell>
              {(["en", "zh"] as const).map((k, i) => <Cell key={k} at={i + 1} span={3} line label={k === "en" ? "English" : <span lang="zh-Hans">简体中文</span>}><Input aria-label={`${w.th} ภาษา${k === "en" ? "อังกฤษ" : "จีน"}`} lang={k === "en" ? "en" : "zh-Hans"} placeholder="ยังไม่แปล" value={w[k]} onChange={(e) => words.set({ words: list.map((x) => (x.id === w.id ? { ...x, [k]: e.target.value } : x)) })} className="h-10! max-md:max-w-[230px]" /></Cell>)}
            </Row>
          ))}
        </Table>
        {pager}
      </Card>
      <SaveBar draft={both} />
    </Page>
  );
}

export function Media() {
  const [group, setGroup] = useState("");
  const [open, setOpen] = useState<PhotoItem | null>(null);
  const s = site.merge(site.store.use());
  const { deals } = direct.merge(direct.store.use());
  const all: PhotoItem[] = [...library, ...useUploads().map((u): PhotoItem => ({ ...u, group: "อัปโหลด" }))];
  const uses = (id: string) => [
    ...s.hotels.filter((h) => h.photo === id || h.gallery.some((g) => g.photo === id)).map((h): [string, string] => [h.name, `/th/admin/hotels/edit?id=${h.id}&tab=photos`]),
    ...s.cities.filter((c) => c.photo === id).map((c): [string, string] => [`เมือง ${c.name}`, `/th/admin/cities/edit?id=${c.id}`]),
    ...(s.home.photo === id ? [["หน้าแรก", "/th/admin/home"] as [string, string]] : []),
    ...styles.filter((x) => (s.home.styles?.[x.id] ?? x.id) === id).map((x): [string, string] => [`เลือกตามสไตล์: ${x.title}`, "/th/admin/home"]),
    ...((s.general.logo ?? "logo") === id ? [["โลโก้", "/th/admin/general"] as [string, string]] : []),
    ...deals.flatMap((d) => d.rooms.filter((r) => r.photo === id).map((r): [string, string] => [`ห้อง ${r.name} · ${s.hotels.find((h) => h.id === d.id)?.name ?? d.id}`, `/th/admin/direct/edit?id=${d.id}`])),
  ];
  const groups = ["ที่พัก", "เมือง", "หน้าเว็บ", "อัปโหลด"];
  const { rows, pager } = usePages(all.filter((p) => !group || p.group === group), 20, { filter: group });
  return (
    <Page title="คลังรูป" about={`${all.length} รูป กดรูปเพื่อดูว่าใช้ที่ไหน แล้วไปอัปโหลดรูปใหม่ที่หน้านั้น`}>
      <Tabs label="หมวดรูป" items={[["", "ทั้งหมด"], ...groups.map((g): [string, string] => [g, g])]} value={group} onChange={setGroup} />
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
        {rows.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => setOpen(p)} className="flex w-full flex-col overflow-hidden rounded-2xl border border-line bg-white text-left hover:shadow-[0_8px_24px_rgba(16,52,68,.08)]">
              <Image src={p.src} alt="" className={`aspect-[4/3] w-full ${p.id === "logo" ? "object-contain p-6" : "object-cover"}`} />
              <span className="w-full px-3.5 py-2.5"><span className="block truncate text-[14px]/[22px] font-medium">{p.name}</span><span className="text-[13px]/[20px] text-muted">{uses(p.id).length ? `ใช้อยู่ ${uses(p.id).length} ที่` : "ยังไม่ได้ใช้"}</span></span>
            </button>
          </li>
        ))}
      </ul>
      {!rows.length && <Card><Empty>ยังไม่มีรูปที่อัปโหลด</Empty></Card>}
      {pager}
      {open && (
        <Modal title={open.name} onClose={() => setOpen(null)}>
          <Image src={open.src} alt="" className="max-h-[260px] w-full rounded-xl object-cover" />
          <p className="mt-3 text-[14px]/[22px] text-muted">{open.group} · {open.src.width} × {open.src.height} พิกเซล</p>
          <p className="mt-3 text-[14px]/[22px] font-semibold">ใช้อยู่ที่</p>
          <ul className="mt-1 text-[14px]/[26px]">{uses(open.id).map(([n, href]) => <li key={href + n}><TextLink href={href}>{n}</TextLink></li>)}{!uses(open.id).length && <li className="text-muted">ยังไม่ได้ใช้</li>}</ul>
        </Modal>
      )}
    </Page>
  );
}

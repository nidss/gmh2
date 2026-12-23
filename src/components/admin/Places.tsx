"use client";

import { Pencil, Plus } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { baht, providers } from "@/lib/data";
import { allReviews, same, site, type CityData } from "@/lib/settings";
import { Badge, button, Card, Cell, confirm, EditButton, Empty, Field, IconButton, Input, Modal, Mover, Page, PhotoField, RemoveButton, ResetButton, Row, SaveBar, SearchInput, Select, Table, Tabs, TextLink, Thumb, Toggle, useDraft, usePages } from "./ui";

const num = (n: number) => n.toLocaleString("en-US");
const digits = (s: string) => Number(s.replace(/\D/g, ""));

export function CityList() {
  const router = useRouter();
  const d = useDraft(site, ["cities"], "แก้รายการเมือง");
  const { countries, hotels } = site.merge(site.store.use());
  const [tab, setTab] = useState("popular");
  const { cities } = d.value;
  const popular = tab === "popular";
  const list = cities.filter((c) => c.popular === popular);
  const { rows, pager, from } = usePages(list, 10, { filter: tab });
  // เก็บเมืองยอดนิยมไว้ก่อนเสมอ ลำดับในแต่ละแท็บคือลำดับบนหน้าเว็บ
  const put = (next: CityData[]) => d.set({ cities: popular ? [...next, ...cities.filter((c) => !c.popular)] : [...cities.filter((c) => c.popular), ...next] });
  const remove = async (c: CityData) => {
    if (await confirm({ title: "ลบเมืองนี้?", text: `${c.name} จะหายจากหน้าจุดหมายและช่องค้นหาหลังกดบันทึก ที่พักในเมืองนี้จะไม่แสดงด้วย`, action: "ลบเมือง", danger: true })) d.set({ cities: cities.filter((x) => x.id !== c.id) });
  };
  return (
    <Page title="เมือง" preview="/th/hotels" about="จุดหมายยอดนิยม 6 เมืองแรกโชว์ในหน้าแรก ที่เหลือโชว์ในหน้าจุดหมาย" actions={<><ResetButton draft={d} /><EditButton kind="primary" onClick={() => router.push("/th/admin/cities/edit?id=new")}><Plus size={17} />เพิ่มเมือง</EditButton></>}>
      <Tabs label="กลุ่มเมือง" items={[["popular", `จุดหมายยอดนิยม (${cities.filter((c) => c.popular).length})`], ["more", `จุดหมายน่าสนใจ (${cities.filter((c) => !c.popular).length})`]]} value={tab} onChange={setTab} />
      <Card flush className="overflow-hidden">
        <Table min={820} head={["ลำดับ", "เมือง", "จำนวนที่พัก", "ราคาเริ่มต้น", "ที่พักในระบบ", "แสดงผล", <span key="a" className="sr-only">จัดการ</span>]}>
          {rows.map((c, i) => (
            <Row key={c.id}>
              <Cell at={7} span={2} end><span className="flex items-center gap-1"><span className="w-5 text-muted">{from + i + 1}</span><Mover list={list} at={from + i} name={c.name} onChange={put} /></span></Cell>
              <Cell at={1} span={2}><span className="flex items-center gap-3"><Thumb id={c.photo} /><span><span className="block text-[15px]"><TextLink href={`/th/admin/cities/edit?id=${c.id}`}>{c.name}</TextLink></span><span className="text-muted">{countries.find((x) => x.id === c.country)?.name}</span></span></span></Cell>
              <Cell at={3} label="จำนวนที่พัก">{num(c.count)}</Cell>
              <Cell at={4} label="ราคาเริ่มต้น">{baht(c.from, 0)}</Cell>
              <Cell at={6} label="ที่พักในระบบ">{hotels.filter((h) => h.city === c.id).length || <span className="text-muted">ยังไม่มี</span>}</Cell>
              <Cell at={2} end><Toggle on={c.on} onChange={(on) => put(list.map((x) => (x.id === c.id ? { ...x, on } : x)))} label={`แสดง ${c.name}`} /></Cell>
              <Cell at={5} end><span className="flex justify-end max-md:-mr-2"><IconButton label={`แก้ไข ${c.name}`} disabled={d.dirty} onClick={() => router.push(`/th/admin/cities/edit?id=${c.id}`)}><Pencil size={17} /></IconButton><RemoveButton name={c.name} onClick={() => remove(c)} /></span></Cell>
            </Row>
          ))}
        </Table>
        {pager}
      </Card>
      <SaveBar draft={d} />
    </Page>
  );
}

const blank: CityData = { id: "", name: "", country: "th", count: 0, from: 0, photo: "", popular: false, on: true };

export function CityEdit() {
  const router = useRouter();
  const id = useSearchParams().get("id") ?? "";
  const isNew = id === "new";
  const back = { href: "/th/admin/cities", label: "เมือง" };
  const { countries, cities } = site.merge(site.store.use());
  const d = useDraft(site, ["cities"], isNew ? "เพิ่มเมือง" : `แก้เมือง ${cities.find((c) => c.id === id)?.name ?? ""}`);
  const [key] = useState(() => `city-${Date.now().toString(36)}`);
  const at = isNew ? key : id;
  const found = d.value.cities.find((c) => c.id === at);
  const c = found ?? (isNew ? { ...blank, id: key } : null);
  if (!c) return <Page title="ไม่พบเมืองนี้" back={back}><Card><Empty>เมืองนี้อาจถูกลบไปแล้ว <TextLink href={back.href}>กลับไปรายการเมือง</TextLink></Empty></Card></Page>;
  const set = (patch: Partial<CityData>) => {
    const next = { ...c, ...patch };
    const rest = d.value.cities.filter((x) => x.id !== at);
    // ย้ายกลุ่มแล้วไปต่อท้ายกลุ่มใหม่ ไม่งั้นอยู่ตำแหน่งเดิม
    const list = found && next.popular === found.popular ? d.value.cities.map((x) => (x.id === at ? next : x)) : next.popular ? [...rest.filter((x) => x.popular), next, ...rest.filter((x) => !x.popular)] : [...rest, next];
    d.set({ cities: same(list, cities) ? cities : list });
  };
  return (
    <Page title={isNew ? "เพิ่มเมือง" : c.name || "ไม่มีชื่อ"} back={back} preview={isNew ? "/th/hotels" : `/th/hotels?city=${c.id}`}>
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_340px]">
        <Card title="ข้อมูลเมือง">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="ชื่อเมือง"><Input value={c.name} onChange={(e) => set({ name: e.target.value })} /></Field>
            <Field label="ประเทศ"><Select value={c.country} onChange={(e) => set({ country: e.target.value })} options={countries.map((x) => [x.id, x.name])} /></Field>
            <Field label="จังหวัดหรือรัฐ" hint="โชว์ในเส้นทางด้านบนของหน้า เว้นว่างได้"><Input value={c.province ?? ""} onChange={(e) => set({ province: e.target.value || undefined })} /></Field>
            <Field label="กลุ่ม"><Select value={c.popular ? "popular" : "more"} onChange={(e) => set({ popular: e.target.value === "popular" })} options={[["popular", "จุดหมายยอดนิยม"], ["more", "จุดหมายน่าสนใจ"]]} /></Field>
            <Field label="จำนวนที่พัก"><Input inputMode="numeric" value={c.count || ""} onChange={(e) => set({ count: digits(e.target.value) })} /></Field>
            <Field label="ราคาเริ่มต้น (บาท)"><Input inputMode="numeric" value={c.from || ""} onChange={(e) => set({ from: digits(e.target.value) })} /></Field>
          </div>
          <p className="text-[13px]/[20px] text-muted">เมื่อต่อข้อมูลจากเว็บจองแล้ว จำนวนที่พักและราคาเริ่มต้นจะคิดให้เอง</p>
        </Card>
        <div className="flex flex-col gap-5">
          <Card title="การแสดงผล"><Toggle on={c.on} onChange={(on) => set({ on })} label="แสดงบนหน้าเว็บ" text={<>แสดงบนหน้าเว็บ<span className="block text-[13px]/[20px] text-muted">ปิดแล้วที่พักในเมืองนี้จะไม่แสดงด้วย</span></>} /></Card>
          <Card title="รูปเมือง"><PhotoField label="ใช้ในการ์ดจุดหมาย" id={c.photo} onChange={(photo) => set({ photo })} /></Card>
        </div>
      </div>
      <SaveBar draft={{ ...d, save: () => { d.save(); if (isNew) router.push("/th/admin/cities"); } }} error={!c.name.trim() ? "ใส่ชื่อเมืองก่อนบันทึก" : !c.photo ? "อัปโหลดรูปเมืองก่อนบันทึก" : undefined} />
    </Page>
  );
}

export function CountryList() {
  const d = useDraft(site, ["countries"], "แก้รายการประเทศ");
  const { cities, hotels } = site.merge(site.store.use());
  const { countries } = d.value;
  const [text, setText] = useState("");
  const [add, setAdd] = useState<{ id: string; name: string } | null>(null);
  const { rows, pager, toStart } = usePages(countries.filter((c) => `${c.name} ${c.id}`.includes(text.trim().toLowerCase())), 12, { filter: text });
  const change = (id: string, patch: object) => d.set({ countries: countries.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
  const code = add?.id.trim().toLowerCase() ?? "";
  const error = !add ? "" : !/^[a-z]{2}$/.test(code) ? "รหัสต้องเป็นตัวอักษรอังกฤษ 2 ตัว" : countries.some((c) => c.id === code) ? "มีประเทศนี้แล้ว" : !add.name.trim() ? "ใส่ชื่อประเทศ" : "";
  return (
    <Page title="ประเทศ" preview="/th/hotels" about={`แสดงอยู่ ${countries.filter((c) => c.on).length} จาก ${countries.length} ประเทศ ปิดประเทศแล้วเมืองและที่พักในประเทศนั้นจะไม่แสดงด้วย`} actions={<><ResetButton draft={d} /><EditButton kind="primary" onClick={() => setAdd({ id: "", name: "" })}><Plus size={17} />เพิ่มประเทศ</EditButton></>}>
      <Card flush>
        <div className="p-4"><SearchInput label="ค้นหาชื่อหรือรหัสประเทศ" value={text} onChange={setText} /></div>
        {rows.length ? (
          <Table min={760} head={["รหัส", "ชื่อที่แสดง", "จำนวนที่พัก", "เมืองในระบบ", "ที่พักในระบบ", "แสดงผล"]}>
            {rows.map((c) => {
              const own = cities.filter((x) => x.country === c.id);
              return (
                <Row key={c.id}>
                  <Cell at={3} label="รหัส" className="font-semibold uppercase">{c.id}</Cell>
                  <Cell at={1} span={2} className="md:w-[280px]"><Input aria-label={`ชื่อประเทศ ${c.id}`} value={c.name} onChange={(e) => change(c.id, { name: e.target.value })} className="h-10!" /></Cell>
                  <Cell at={4} span={2} label="จำนวนที่พัก">{num(c.count)}</Cell>
                  <Cell at={5} label="เมืองในระบบ">{own.length || <span className="text-muted">ยังไม่มี</span>}</Cell>
                  <Cell at={6} span={2} label="ที่พักในระบบ">{hotels.filter((h) => own.some((x) => x.id === h.city)).length || <span className="text-muted">ยังไม่มี</span>}</Cell>
                  <Cell at={2} end><Toggle on={c.on} onChange={(on) => change(c.id, { on })} label={`แสดง ${c.name}`} /></Cell>
                </Row>
              );
            })}
          </Table>
        ) : <Empty>ไม่พบประเทศนี้</Empty>}
        {pager}
      </Card>
      <SaveBar draft={d} error={countries.some((c) => !c.name.trim()) ? "ชื่อประเทศว่างไม่ได้" : undefined} />
      {add && (
        <Modal title="เพิ่มประเทศ" onClose={() => setAdd(null)}>
          <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); if (error) return; d.set({ countries: [{ id: code, name: add.name.trim(), count: 0, on: true }, ...countries] }); setText(""); toStart(); setAdd(null); }}>
            <Field label="รหัสประเทศ" hint="ตาม ISO 3166 เช่น qa คือกาตาร์"><Input autoFocus maxLength={2} value={add.id} onChange={(e) => setAdd({ ...add, id: e.target.value })} /></Field>
            <Field label="ชื่อที่แสดง"><Input value={add.name} onChange={(e) => setAdd({ ...add, name: e.target.value })} /></Field>
            <p role="status" className="min-h-5 text-[13px]/[20px] text-[#a01323]">{(add.id || add.name) && error}</p>
            <button disabled={Boolean(error)} className={`${button.primary} self-end`}>เพิ่มประเทศ</button>
          </form>
        </Modal>
      )}
    </Page>
  );
}

export function Amenities() {
  const d = useDraft(site, ["amenities"], "แก้สิ่งอำนวยความสะดวก");
  const { hotels } = site.merge(site.store.use());
  const { amenities } = d.value;
  const { rows, pager, from } = usePages(amenities, 12);
  const change = (id: string, patch: object) => d.set({ amenities: amenities.map((a) => (a.id === id ? { ...a, ...patch } : a)) });
  return (
    <Page title="สิ่งอำนวยความสะดวก" preview="/th/hotels?all=1" about="ลำดับในตารางคือลำดับในตัวกรองของหน้าผลการค้นหา" actions={<ResetButton draft={d} />}>
      <Card flush className="overflow-hidden">
        <Table min={680} head={["ลำดับ", "ชื่อที่แสดง", "ที่พักที่มี", "ให้ใช้เป็นตัวกรอง"]}>
          {rows.map((a, i) => (
            <Row key={a.id}>
              <Cell at={4} span={2} end className="md:w-[140px]"><span className="flex items-center gap-1"><span className="w-5 text-muted">{from + i + 1}</span><Mover list={amenities} at={from + i} name={a.name} onChange={(next) => d.set({ amenities: next })} /></span></Cell>
              <Cell at={1} span={2}><Input aria-label={`ชื่อของ ${a.id}`} value={a.name} onChange={(e) => change(a.id, { name: e.target.value })} className="h-10! max-w-[340px]" /></Cell>
              <Cell at={3} label="ที่พักที่มี">{hotels.filter((h) => h.amenities.includes(a.id)).length} แห่ง</Cell>
              <Cell at={2} end><Toggle on={a.filter} onChange={(filter) => change(a.id, { filter })} label={`ใช้ ${a.name} เป็นตัวกรอง`} /></Cell>
            </Row>
          ))}
        </Table>
        {pager}
      </Card>
      <SaveBar draft={d} error={amenities.some((a) => !a.name.trim()) ? "ชื่อว่างไม่ได้" : undefined} />
    </Page>
  );
}

export function ReviewList() {
  const d = useDraft(site, ["hiddenReviews"], "ซ่อนหรือแสดงรีวิว");
  const { hotels } = site.merge(site.store.use());
  const withReviews = hotels.filter((h) => allReviews[h.id]);
  const [hotel, setHotel] = useState("hotel-1");
  const [level, setLevel] = useState("");
  const all = (allReviews[hotel]?.list ?? []).map((r, i) => ({ ...r, key: `${hotel}#${i}` })).filter((r) => !level || (level === "low" ? r.score < 7 : r.score >= 7));
  const { rows, pager } = usePages(all, 8, { filter: `${hotel} ${level}` });
  const hidden = d.value.hiddenReviews;
  return (
    <Page title="รีวิว" preview={`/th/hotels/${hotel}#reviews`} about="รีวิวมาจากเว็บจอง แก้ข้อความไม่ได้ ซ่อนได้เฉพาะรีวิวที่ผิดกฎ เช่น คำหยาบหรือข้อมูลส่วนตัว" actions={<ResetButton draft={d} />}>
      <Card flush>
        <div className="flex flex-wrap gap-2.5 p-4">
          <Select free aria-label="ที่พัก" value={hotel} onChange={(e) => setHotel(e.target.value)} options={withReviews.map((h) => [h.id, h.name])} className="w-[280px]!" />
          <Select free aria-label="คะแนน" value={level} onChange={(e) => setLevel(e.target.value)} options={[["", "ทุกคะแนน"], ["low", "ต่ำกว่า 7"], ["high", "7 ขึ้นไป"]]} className="w-[160px]!" />
        </div>
        {rows.length ? (
          <Table min={820} head={["คะแนน", "รีวิว", "จาก", "สถานะ", "แสดงผล"]}>
            {rows.map((r) => {
              const on = !hidden.includes(r.key);
              return (
                <Row key={r.key}>
                  <Cell at={1} className="font-bold max-md:text-[18px]">{r.score.toFixed(1)}</Cell>
                  <Cell at={4} span={3} className="md:max-w-[520px]"><span lang={r.lang}>{r.text}</span><span className="block text-[13px] text-muted">{r.author} · {r.when}<span className="md:hidden"> · {providers[r.source].name}</span></span></Cell>
                  <Cell at={5} className="whitespace-nowrap max-md:hidden">{providers[r.source].name}</Cell>
                  <Cell at={2} end><Badge tone={on ? "good" : "off"}>{on ? "แสดงอยู่" : "ซ่อนอยู่"}</Badge></Cell>
                  <Cell at={3} end><Toggle on={on} onChange={(v) => d.set({ hiddenReviews: v ? hidden.filter((k) => k !== r.key) : [...hidden, r.key] })} label="แสดงรีวิวนี้" /></Cell>
                </Row>
              );
            })}
          </Table>
        ) : <Empty>ไม่มีรีวิวที่ตรงกับตัวกรอง</Empty>}
        {pager}
      </Card>
      <SaveBar draft={d} />
    </Page>
  );
}

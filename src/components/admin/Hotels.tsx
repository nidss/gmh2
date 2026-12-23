"use client";

import { Pencil, Plus, Star } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { areaNames, baht, hotelHref, type Amenity, type Area as CityArea, type Offer, type ProviderId } from "@/lib/data";
import { dealNames, direct } from "@/lib/direct";
import { addLog } from "@/lib/office";
import { allReviews, site, type HotelData } from "@/lib/settings";
import { ProviderLogo } from "../Brand";
import { Checkbox, Stars, toast } from "../ui";
import { Badge, button, Card, Cell, confirm, EditButton, Empty, Field, IconButton, Input, Mover, Page, PhotoField, RemoveButton, ResetButton, Row, SaveBar, SearchInput, Select, Table, Tabs, TextArea, TextLink, Thumb, Toggle, UploadErrors, UploadInput, useDraft, useEditable, usePages, useUpload } from "./ui";

const HotelMap = dynamic(() => import("../HotelMap"), { ssr: false });
const low = (h: HotelData) => (h.offers.length ? Math.min(...h.offers.map((o) => o.price)) : 0);
const editUrl = (id: string, tab = "") => `/th/admin/hotels/edit?id=${id}${tab && `&tab=${tab}`}`;
const starOptions: [string, string][] = [1, 2, 3, 4, 5].map((n) => [`${n}`, `${n} ดาว`]);

export function HotelList() {
  const router = useRouter();
  const d = useDraft(site, ["hotels"], "แก้รายการที่พัก");
  const { cities, providers } = site.merge(site.store.use());
  const { hotels } = d.value;
  const selling = direct.merge(direct.store.use()).deals.filter((x) => x.status === "live");
  // รวมราคาห้องของโรงแรมที่ดีลตรงด้วย เพราะผู้ใช้เห็นราคานั้นเป็นราคาต่ำสุดได้
  const lowest = (h: HotelData) => Math.min(...h.offers.map((o) => o.price), ...(selling.find((x) => x.id === h.id)?.rooms ?? []).filter((x) => x.on).map((x) => x.price));
  const [text, setText] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const cityName = (id: string) => cities.find((c) => c.id === id)?.name ?? "ไม่มีเมืองนี้แล้ว";
  const found = hotels.filter((h) => `${h.name} ${cityName(h.city)}`.toLowerCase().includes(text.trim().toLowerCase()) && (!city || h.city === city) && (!state || h.on === (state === "on")));
  const { rows, pager } = usePages(found, 10, { filter: `${city} ${state} ${text}` });
  const change = (id: string, patch: Partial<HotelData>) => d.set({ hotels: hotels.map((h) => (h.id === id ? { ...h, ...patch } : h)) });
  const remove = async (h: HotelData) => {
    if (await confirm({ title: "ลบที่พักนี้?", text: `${h.name} จะหายจากผลการค้นหาและหน้าแรกหลังกดบันทึก รูปในคลังยังอยู่ ถ้าแค่ไม่อยากให้แสดง ให้ปิดสวิตช์แสดงผลแทน`, action: "ลบที่พัก", danger: true })) d.set({ hotels: hotels.filter((x) => x.id !== h.id) });
  };
  return (
    <Page title="ที่พัก" preview="/th/hotels?all=1" about={`แสดงอยู่ ${hotels.filter((h) => h.on).length} จาก ${hotels.length} ที่พัก`} actions={<><ResetButton draft={d} /><EditButton kind="primary" onClick={() => router.push("/th/admin/hotels/new")}><Plus size={17} />เพิ่มที่พัก</EditButton></>}>
      <Card flush>
        <div className="flex flex-wrap gap-2.5 p-4">
          <SearchInput label="ค้นหาชื่อที่พักหรือเมือง" value={text} onChange={setText} />
          <Select free aria-label="เมือง" value={city} onChange={(e) => setCity(e.target.value)} className="max-md:flex-1 max-md:basis-[45%] md:w-[180px]!" options={[["", "ทุกเมือง"], ...cities.filter((c) => hotels.some((h) => h.city === c.id)).map((c): [string, string] => [c.id, c.name])]} />
          <Select free aria-label="สถานะ" value={state} onChange={(e) => setState(e.target.value)} className="max-md:flex-1 max-md:basis-[45%] md:w-[150px]!" options={[["", "ทุกสถานะ"], ["on", "แสดงอยู่"], ["off", "ปิดอยู่"]]} />
        </div>
        {rows.length ? (
          <Table min={860} head={["ที่พัก", "เว็บจอง", "ราคาต่ำสุด", "คะแนนรีวิว", "แสดงผล", <span key="a" className="sr-only">จัดการ</span>]}>
            {rows.map((h) => (
              <Row key={h.id}>
                <Cell at={1} span={2}>
                  <span className="flex items-center gap-3">
                    <Thumb id={h.photo} />
                    <span><span className="flex flex-wrap items-center gap-x-2 text-[15px]"><TextLink href={editUrl(h.id)}>{h.name}</TextLink><Stars n={h.stars} size={11} /></span><span className="text-muted">{cityName(h.city)}</span></span>
                  </span>
                </Cell>
                <Cell at={3} span={3}><span className="flex flex-wrap items-center gap-2.5">{selling.some((x) => x.id === h.id) && <Badge tone="info">ดีลตรง</Badge>}{providers.filter((p) => h.offers.some((o) => o.provider === p.id)).map((p) => <ProviderLogo key={p.id} id={p.id} size={17} />)}</span></Cell>
                <Cell at={4} label="ราคาต่ำสุด" className="font-semibold whitespace-nowrap">{lowest(h) < Infinity ? baht(lowest(h), 0) : <Badge tone="warn">ยังไม่มีราคา</Badge>}</Cell>
                <Cell at={5} label="คะแนนรีวิว" className="whitespace-nowrap">{allReviews[h.id] ? <span className="flex items-center gap-1.5"><Star size={14} className="text-star" fill="currentColor" />{allReviews[h.id]!.score.toFixed(1)}</span> : <span className="text-muted">ยังไม่มี</span>}</Cell>
                <Cell at={2} end><Toggle on={h.on} onChange={(on) => change(h.id, { on })} label={`แสดง ${h.name} บนหน้าเว็บ`} /></Cell>
                <Cell at={6} end className="max-md:self-end"><span className="flex justify-end max-md:-mr-2"><IconButton label={`แก้ไข ${h.name}`} onClick={() => router.push(editUrl(h.id))} disabled={d.dirty}><Pencil size={17} /></IconButton><RemoveButton name={h.name} onClick={() => remove(h)} /></span></Cell>
              </Row>
            ))}
          </Table>
        ) : <Empty>ไม่มีที่พักที่ตรงกับตัวกรอง</Empty>}
        {pager}
      </Card>
      <SaveBar draft={d} />
    </Page>
  );
}

const tabs: [string, string][] = [["info", "ข้อมูล"], ["photos", "รูป"], ["offers", "ข้อเสนอราคา"], ["place", "ที่ตั้ง"]];
const back = { href: "/th/admin/hotels", label: "ที่พัก" };

export function HotelEdit() {
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  const d = useDraft(site, ["hotels"], `แก้ข้อมูล ${site.merge(site.store.get()).hotels.find((h) => h.id === id)?.name ?? ""}`);
  const all = site.merge(site.store.use());
  const h = d.value.hotels.find((x) => x.id === id);
  const tab = tabs.find(([t]) => t === params.get("tab"))?.[0] ?? "info";
  if (!h) return <Page title="ไม่พบที่พักนี้" back={back}><Card><Empty>ที่พักนี้อาจถูกลบไปแล้ว <TextLink href="/th/admin/hotels">กลับไปรายการที่พัก</TextLink></Empty></Card></Page>;
  const set = (patch: Partial<HotelData>) => d.set({ hotels: d.value.hotels.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  const error = !h.name.trim() ? "ใส่ชื่อที่พักก่อนบันทึก" : h.offers.some((o) => !(o.price > 0) || !o.room.trim()) ? "ใส่ชื่อห้องและราคาให้ครบทุกข้อเสนอ" : !Number.isFinite(h.position.lat) || !Number.isFinite(h.position.lng) || Math.abs(h.position.lat) > 85 || Math.abs(h.position.lng) > 180 ? "พิกัดไม่ถูกต้อง" : undefined;
  const part = { h, set, all };
  return (
    <Page title={h.name || "ไม่มีชื่อ"} back={back} preview={hotelHref(h.id)}>
      <Tabs label="ส่วนของที่พัก" items={tabs} value={tab} onChange={(t) => window.history.replaceState(null, "", `?id=${id}&tab=${t}`)} />
      {tab === "info" && <Info {...part} />}
      {tab === "photos" && <Photos {...part} />}
      {tab === "offers" && <Offers {...part} />}
      {tab === "place" && <Place {...part} />}
      <SaveBar draft={d} error={error} />
    </Page>
  );
}
type Part = { h: HotelData; set: (patch: Partial<HotelData>) => void; all: ReturnType<typeof site.merge> };

export function AmenityCard({ h, set, all }: Part) {
  const ok = useEditable();
  const flip = (key: "amenities" | "highlights", a: Amenity) => {
    const has = h[key].includes(a);
    const next = has ? h[key].filter((x) => x !== a) : [...h[key], a];
    // เลือกให้เด่นได้เฉพาะสิ่งที่มีจริง
    set(key === "amenities" ? { amenities: next, highlights: has ? h.highlights.filter((x) => x !== a) : h.highlights } : { highlights: next });
  };
  return (
    <Card title="สิ่งอำนวยความสะดวก" about="ช่องซ้ายคือมีในที่พัก ช่องขวาคือให้โชว์ในผลการค้นหาด้วย เลือกได้ 4 ข้อ">
      <ul className="grid gap-x-8 sm:grid-cols-2">
        {all.amenities.map((a) => {
          const has = h.amenities.includes(a.id);
          const star = h.highlights.includes(a.id);
          return (
            <li key={a.id} className="flex min-h-11 items-center justify-between border-b border-line text-[15px]/[24px]">
              <Checkbox label={a.name} disabled={!ok} checked={has} onChange={() => flip("amenities", a.id)} />
              <Checkbox label={<span className="sr-only">โชว์{a.name}ในผลการค้นหา</span>} size={15} disabled={!ok || !has || (!star && h.highlights.length >= 4)} checked={star} onChange={() => flip("highlights", a.id)} />
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function Info({ h, set, all }: Part) {
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[1fr_340px]">
      <div className="flex min-w-0 flex-col gap-5">
        <Card title="ข้อมูลหลัก">
          <Field label="ชื่อที่พัก"><Input value={h.name} onChange={(e) => set({ name: e.target.value })} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="ระดับดาว"><Select value={h.stars} onChange={(e) => set({ stars: Number(e.target.value) })} options={starOptions} /></Field>
            <Field label="เมือง"><Select value={h.city} onChange={(e) => set({ city: e.target.value, area: undefined, nearCentral: undefined })} options={all.cities.map((c) => [c.id, c.name])} /></Field>
          </div>
          <Field label="คำอธิบาย" hint="โชว์ในหัวข้อภาพรวมของหน้าที่พัก"><TextArea rows={4} value={h.overview} onChange={(e) => set({ overview: e.target.value })} /></Field>
        </Card>
        <AmenityCard {...{ h, set, all }} />
      </div>
      <div className="flex flex-col gap-5">
        <Card title="การแสดงผล"><Toggle on={h.on} onChange={(on) => set({ on })} label="แสดงบนหน้าเว็บ" text={<>แสดงบนหน้าเว็บ<span className="block text-[13px]/[20px] text-muted">ปิดแล้วข้อมูลยังอยู่ เปิดคืนได้ทุกเมื่อ</span></>} /></Card>
        <Card title="รูปหลัก"><PhotoField label="ใช้ในผลการค้นหาและหน้าแรก" id={h.photo} onChange={(photo) => set({ photo })} /></Card>
      </div>
    </div>
  );
}

const categories = ["ภายนอกที่พัก", "ตัวอย่างห้องพัก", "ห้องน้ำ", "ล็อบบี้", "สระว่ายน้ำ", "อาหารและเครื่องดื่ม", "สปาและฟิตเนส", "สถานที่ใกล้เคียง"];
type Shot = HotelData["gallery"][number];

export function Photos({ h, set }: Pick<Part, "h" | "set">) {
  const of = (c: string) => h.gallery.filter((g) => g.category === c);
  // เก็บรวมเป็นรายการเดียวเรียงตามหมวด หน้าเว็บจึงโชว์ลำดับเดียวกับหน้านี้
  const put = (c: string, list: Shot[]) => set({ gallery: categories.flatMap((x) => (x === c ? list : of(x))) });
  const first = categories.flatMap(of)[0];
  return (
    <>
      <p className="text-[14px]/[22px] text-muted">รวม {h.gallery.length} รูป รูปแรกสุดเป็นรูปใหญ่ในหน้าที่พัก หมวดที่ไม่มีรูปจะไม่แสดงบนหน้าเว็บ คำบรรยายช่วยคนที่ใช้โปรแกรมอ่านหน้าจอ</p>
      {categories.map((c) => <PhotoSection key={c} name={c} hotel={h.name} list={of(c)} first={first} last={h.gallery.length === 1} onChange={(list) => put(c, list)} />)}
    </>
  );
}

function PhotoSection({ name, hotel, list, first, last, onChange }: { name: string; hotel: string; list: Shot[]; first?: Shot; /** ทั้งที่พักเหลือรูปเดียว ลบไม่ได้ */ last: boolean; onChange: (list: Shot[]) => void }) {
  const up = useUpload((ids) => onChange([...list, ...ids.map((photo) => ({ photo, alt: `${name} ${hotel}`, category: name }))]), true);
  return (
    <div {...up.drop} className={`rounded-2xl ${up.over ? "ring-2 ring-primary" : ""}`}>
      <Card title={<>{name}<span className="text-[14px] font-normal text-muted">{list.length ? `${list.length} รูป` : "ยังไม่มีรูป"}</span></>}>
        <ul aria-label={`รูปหมวด${name}`} className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
          <li className="flex"><UploadInput box up={up} label="อัปโหลดรูป" name={`อัปโหลดรูป ${name}`} className="min-h-[136px] flex-1" /></li>
          {list.map((g, i) => (
            <li key={i} className="flex min-w-0 flex-col gap-2 rounded-xl border border-line p-2">
              <span className="relative block"><Thumb id={g.photo} className="aspect-[4/3] w-full" />{g === first && <span className="absolute top-2 left-2"><Badge tone="info">รูปใหญ่</Badge></span>}</span>
              <Input aria-label={`คำบรรยาย${name} รูปที่ ${i + 1}`} value={g.alt} onChange={(e) => onChange(list.map((x, k) => (k === i ? { ...x, alt: e.target.value } : x)))} className="h-10! text-[14px]!" />
              <span className="flex justify-between"><Mover row list={list} at={i} name={`${name} รูปที่ ${i + 1}`} onChange={onChange} /><RemoveButton name={`${name} รูปที่ ${i + 1}`} disabled={last} onClick={() => onChange(list.filter((_, k) => k !== i))} /></span>
            </li>
          ))}
        </ul>
        <UploadErrors up={up} />
      </Card>
    </div>
  );
}

function Offers({ h, set, all }: Part) {
  const change = (i: number, patch: Partial<Offer>) => set({ offers: h.offers.map((o, k) => (k === i ? { ...o, ...patch } : o)) });
  const ok = useEditable();
  const deal = direct.merge(direct.store.use()).deals.find((x) => x.id === h.id);
  const { rows, pager, from, toEnd } = usePages(h.offers, 10, { auto: true });
  const add = () => {
    toEnd();
    const provider = all.providers.find((p) => !h.offers.some((o) => o.provider === p.id))?.id ?? all.providers[0].id;
    set({ offers: [...h.offers, { id: `${provider}-${Date.now().toString(36)}`, provider, room: "Deluxe Room", breakfast: false, freeCancel: false, price: low(h) || 1000 }] });
  };
  return (
    <>
      <Card title="ข้อเสนอจากเว็บจอง" about="ราคาต่อ 1 คืน 1 ห้อง รวมภาษีและค่าธรรมเนียม" action={<EditButton onClick={add}><Plus size={17} />เพิ่มข้อเสนอ</EditButton>} flush>
        {h.offers.length ? (
          <Table min={820} head={["เว็บจอง", "ห้อง", "ราคา (บาท)", "อาหารเช้า", "ยกเลิกฟรี", <span key="a" className="sr-only">จัดการ</span>]}>
            {rows.map((o, k) => { const i = from + k; return (
              <Row key={o.id}>
                <Cell at={1} span={2} className="md:w-[190px]"><Select aria-label={`เว็บจองของข้อเสนอที่ ${i + 1}`} value={o.provider} onChange={(e) => change(i, { provider: e.target.value as ProviderId })} options={all.providers.map((p) => [p.id, p.on ? p.name : `${p.name} (ปิดอยู่)`])} /></Cell>
                <Cell at={3} span={3}><Input aria-label={`ห้องของข้อเสนอที่ ${i + 1}`} value={o.room} onChange={(e) => change(i, { room: e.target.value })} /></Cell>
                <Cell at={4} label="ราคา (บาท)" className="max-md:self-start md:w-[150px]"><Input aria-label={`ราคาของข้อเสนอที่ ${i + 1}`} inputMode="numeric" value={o.price || ""} onChange={(e) => change(i, { price: Number(e.target.value.replace(/\D/g, "")) })} className="max-md:mt-1 md:text-right" /></Cell>
                <Cell at={5} label="อาหารเช้า" className="max-md:self-start"><Checkbox label="รวม" disabled={!ok} checked={o.breakfast} onChange={() => change(i, { breakfast: !o.breakfast })} /></Cell>
                <Cell at={6} label="ยกเลิกฟรี" className="max-md:self-start"><Checkbox label="ได้" disabled={!ok} checked={o.freeCancel} onChange={() => change(i, { freeCancel: !o.freeCancel })} /></Cell>
                <Cell at={2} end><span className="flex justify-end"><RemoveButton name={`ข้อเสนอที่ ${i + 1}`} onClick={() => set({ offers: h.offers.filter((_, k) => k !== i) })} /></span></Cell>
              </Row>
            ); })}
          </Table>
        ) : <Empty>ยังไม่มีราคาจากเว็บจอง ที่พักจะแสดงบนหน้าเว็บเมื่อมีข้อเสนออย่างน้อย 1 รายการ หรือมีสัญญาที่เปิดขาย</Empty>}
        {pager}
      </Card>
      <Card title="ราคาที่จองกับ Go More Hub" about="โรงแรมที่ทำสัญญากับเราตั้งราคาและห้องว่างเอง" action={<TextLink href={deal ? `/th/admin/direct/edit?id=${h.id}` : `/th/admin/direct/new?hotel=${h.id}`}>{deal ? "ดูสัญญา" : "เพิ่มสัญญา"}</TextLink>}>
        <p className="flex items-center gap-2.5 text-[15px]/[24px]">{deal ? <><Badge tone={dealNames[deal.status].tone}>{dealNames[deal.status].name}</Badge>{deal.rooms.filter((r) => r.on).length} ห้อง</> : "ที่พักนี้ยังไม่มีสัญญา"}</p>
      </Card>
      <Card title="ราคาเมื่อวาน" about="ใช้คิดป้าย ลด % บนหน้าแรก เว้นว่างถ้าราคาไม่ได้ลด">
        <Field label="ราคาต่ำสุดเมื่อวาน (บาท)" className="max-w-[240px]" hint={h.yesterday && h.yesterday > low(h) ? `ป้ายจะขึ้นว่า ลด ${Math.floor((1 - low(h) / h.yesterday) * 100)}%` : "ตอนนี้ไม่มีป้ายลดราคา"}><Input inputMode="numeric" value={h.yesterday ?? ""} onChange={(e) => set({ yesterday: Number(e.target.value.replace(/\D/g, "")) || undefined })} /></Field>
      </Card>
    </>
  );
}

function Place({ h, set }: Part) {
  const ok = useEditable();
  const [text, setText] = useState({ lat: `${h.position.lat}`, lng: `${h.position.lng}` });
  const move = (key: "lat" | "lng", v: string) => {
    setText({ ...text, [key]: v });
    set({ position: { ...h.position, [key]: v.trim() ? Number(v) : NaN } });
  };
  const valid = Math.abs(h.position.lat) <= 85 && Math.abs(h.position.lng) <= 180;
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[1fr_1fr]">
      <Card title="ที่อยู่">
        <Field label="ที่อยู่ที่แสดง"><Input value={h.address} onChange={(e) => set({ address: e.target.value })} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="ละติจูด"><Input inputMode="decimal" value={text.lat} onChange={(e) => move("lat", e.target.value)} /></Field>
          <Field label="ลองจิจูด"><Input inputMode="decimal" value={text.lng} onChange={(e) => move("lng", e.target.value)} /></Field>
        </div>
        {h.city === "pattaya" && (
          <>
            <Field label="ย่านในพัทยา" hint="ใช้กับตัวกรองย่านในผลการค้นหา"><Select value={h.area ?? ""} onChange={(e) => set({ area: (e.target.value || undefined) as CityArea | undefined })} options={[["", "ไม่ระบุ"], ...Object.entries(areaNames)]} /></Field>
            <Checkbox label="อยู่ใกล้เซ็นทรัล พัทยา ในรัศมี 1.5 กม." disabled={!ok} checked={Boolean(h.nearCentral)} onChange={(e) => set({ nearCentral: e.target.checked || undefined })} className="text-[15px]/[24px]" />
          </>
        )}
      </Card>
      <Card title="หมุดบนแผนที่" about="ตรวจว่าหมุดตรงที่พักก่อนบันทึก">
        <div className="relative h-[320px] overflow-hidden rounded-xl bg-soft">{valid ? <HotelMap key={`${h.position.lat},${h.position.lng}`} name={h.name} position={h.position} /> : <Empty>พิกัดไม่ถูกต้อง</Empty>}</div>
      </Card>
    </div>
  );
}

export function HotelNew() {
  const router = useRouter();
  const all = site.merge(site.store.use());
  const open = all.cities.filter((c) => c.on);
  const [v, setV] = useState({ name: "", city: open[0]?.id ?? "", stars: "4", address: "", photo: "" });
  const [prices, setPrices] = useState(() => all.providers.filter((p) => p.on).map((p) => ({ provider: p.id, name: p.name, room: "Deluxe Room", price: "" })));
  const priced = prices.filter((p) => Number(p.price) > 0);
  const [tried, setTried] = useState(false);
  const put = (key: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [key]: e.target.value });
  const setPrice = (i: number, patch: Partial<(typeof prices)[number]>) => setPrices(prices.map((p, k) => (k === i ? { ...p, ...patch } : p)));
  const create = () => {
    setTried(true);
    if (!v.name.trim() || !v.photo) return;
    const id = `new-${Date.now().toString(36)}`;
    const near = all.hotels.find((h) => h.city === v.city)?.position ?? { lat: 13.7563, lng: 100.5018 };
    const hotel: HotelData = {
      id, name: v.name.trim(), stars: Number(v.stars), city: v.city, address: v.address.trim() || all.cities.find((c) => c.id === v.city)!.name, position: near, photo: v.photo, gallery: [{ photo: v.photo, alt: v.name.trim(), category: categories[0] }],
      amenities: ["wifi", "aircon"], highlights: ["wifi", "aircon"], overview: "", offers: priced.map((p) => ({ id: `${p.provider}-1`, provider: p.provider, room: p.room.trim() || "Deluxe Room", breakfast: false, freeCancel: false, price: Number(p.price) })), on: false,
    };
    site.save({ hotels: [hotel, ...all.hotels] });
    addLog(`เพิ่มที่พัก ${hotel.name}`, "hotels");
    toast("สร้างที่พักแล้ว ตรวจหมุดที่แท็บที่ตั้งก่อนเปิดแสดง");
    router.push(editUrl(id));
  };
  return (
    <Page title="เพิ่มที่พัก" back={back} about="กรอกข้อมูลเท่าที่จำเป็นก่อน ที่พักจะยังไม่แสดงบนหน้าเว็บจนกว่าจะเปิดเอง">
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Card title="ข้อมูลหลัก">
            <Field label="ชื่อที่พัก" error={tried && !v.name.trim() ? "ใส่ชื่อที่พัก" : undefined}><Input value={v.name} onChange={put("name")} placeholder="เช่น บ้านสวนริมน้ำ" /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="เมือง"><Select value={v.city} onChange={put("city")} options={open.map((c) => [c.id, c.name])} /></Field>
              <Field label="ระดับดาว"><Select value={v.stars} onChange={put("stars")} options={starOptions} /></Field>
            </div>
            <Field label="ที่อยู่ที่แสดง"><Input value={v.address} onChange={put("address")} placeholder="เช่น หาดกะตะ · ภูเก็ต" /></Field>
          </Card>
          <Card title="ราคาจากเว็บจอง" about="ใส่ราคาเฉพาะเว็บที่มีที่พักนี้ ถ้าเป็นโรงแรมที่ดีลตรง เว้นว่างได้ทุกเว็บ เพิ่มหรือแก้ทีหลังได้ที่แท็บข้อเสนอราคา" flush>
            <ul className="border-t border-line">
              {prices.map((p, i) => (
                <li key={p.provider} className="grid grid-cols-[1fr_120px] items-center gap-x-4 gap-y-2.5 border-b border-line px-5 py-3 last:border-0 sm:grid-cols-[130px_1fr_150px]">
                  <span className="max-sm:col-span-2"><ProviderLogo id={p.provider} size={22} /></span>
                  <Input aria-label={`ห้องที่ ${p.name}`} value={p.room} onChange={(e) => setPrice(i, { room: e.target.value })} />
                  <Input aria-label={`ราคาต่อคืนที่ ${p.name} (บาท)`} inputMode="numeric" value={p.price} onChange={(e) => setPrice(i, { price: e.target.value.replace(/\D/g, "") })} placeholder="บาทต่อคืน" className="text-right" />
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <Card title="รูปหลัก"><PhotoField label="ใช้ในผลการค้นหาและหน้าแรก" id={v.photo} error={tried && !v.photo ? "อัปโหลดรูปหลักก่อน" : undefined} onChange={(photo) => setV({ ...v, photo })} /></Card>
      </div>
      <div className="flex gap-2.5">
        <EditButton kind="primary" onClick={create}>สร้างที่พัก</EditButton>
        <button type="button" onClick={() => router.push("/th/admin/hotels")} className={button.plain}>ยกเลิก</button>
      </div>
    </Page>
  );
}

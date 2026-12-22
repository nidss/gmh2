"use client";

import { ArrowLeftRight, ArrowRight, CalendarDays, Check, ChevronDown, ChevronRight, ExternalLink, MapPin, Search, UsersRound } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import hero from "@/assets/photos/hero.webp";
import styleFamily from "@/assets/photos/style-family.webp";
import stylePet from "@/assets/photos/style-pet.webp";
import stylePool from "@/assets/photos/style-pool.webp";
import styleSea from "@/assets/photos/style-sea.webp";
import { amenityNames, baht, bestPerProvider, cities, getCity, getHotel, minPrice, providerIds, type Hotel } from "@/lib/data";
import { formatRange } from "@/lib/dates";
import { commitSearch, defaultSearch, draftStore, guestText, historyStore, recentStore, searchStore, stay, type Search as SearchValue } from "@/lib/store";
import { ProviderLogo } from "./Brand";
import { CityField, DateField, GuestField, Text } from "./SearchFields";
import { btn, card, Checkbox, link, SaveButton, Stars } from "./ui";

const quick = [["breakfast", "รวมอาหารเช้า"], ["cancel", "ยกเลิกฟรี"], ["pool", "สระว่ายน้ำ"], ["parking", "ที่จอดรถ"]];
const quickMore = [["wifi", "Wi-Fi ฟรี"], ["beach", "ติดทะเล"], ["restaurant", "ห้องอาหาร"], ["family", "เหมาะสำหรับครอบครัว"], ["pets", "รับสัตว์เลี้ยง"]];

export function Home() {
  return (
    <main className="bg-canvas">
      <div className="wrap pt-3.5">
        <Hero />
        <Resume />
        <Destinations />
        <Recommended />
        <Styles />
        <HowItWorks />
        <Faq />
      </div>
    </main>
  );
}

function Hero() {
  const draft = draftStore.use();
  const router = useRouter();
  const [ask, setAsk] = useState(0);
  const [filters, setFilters] = useState<string[]>([]);
  const [more, setMore] = useState(false);
  const divider = "hidden h-12 w-px bg-line lg:block";
  const big = "lg:[&>span:last-child]:text-[17px]";
  return (
    <section className="relative">
      <div className="absolute inset-x-0 top-0 h-[270.7px] overflow-hidden rounded-[22px]">
        <Image src={hero} alt="" preload className="size-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,29,59,.75),rgba(8,32,59,.33)_53%,transparent_90%)]" />
      </div>
      <div className="relative px-4 pt-10 text-white md:px-[52px] lg:pt-[59.8px]">
        <div className="lg:pl-[23px]">
          <h1 className="text-[27px]/[38px] font-bold sm:text-[32px]/[42px] md:text-[46px]/[60.7px]">เทียบราคาที่พักในที่เดียว</h1>
          <p className="text-[15px]/[24px] md:mt-1 md:text-[17px]/[26.3px]">ดูราคาจากหลายเว็บพร้อมกัน แล้วเลือกดีลที่คุ้มที่สุด</p>
        </div>
        <form
          role="search"
          aria-label="ค้นหาที่พัก"
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.city) return setAsk((n) => n + 1);
            commitSearch();
            router.push(`/th/hotels?city=${draft.city}${filters.length ? `&f=${filters.join(",")}` : ""}`);
          }}
          className="mt-8 rounded-[20px] bg-white px-4 pt-4 pb-[18px] text-ink shadow-[0_16px_38px_rgba(16,52,68,.12)] md:mt-[43.9px] md:px-[27px] md:pt-[23px]"
        >
          <div className="grid gap-1 lg:flex lg:items-center">
            <CityField openSignal={ask} className="h-[62px] lg:w-[304.3px] lg:shrink" buttonClass="gap-3.5 px-3.5">
              <MapPin size={24} className="text-link" />
              <Text label="จุดหมายปลายทาง" value={getCity(draft.city)?.name ?? "อยากไปที่ไหน?"} className={big} />
            </CityField>
            <span className={divider} />
            <DateField className="h-[62px] lg:w-[317px] lg:shrink" buttonClass="gap-3.5 px-3.5 lg:px-[27px]">
              <CalendarDays size={24} className="text-link" />
              <Text label="เช็กอิน / เช็กเอาต์" value={formatRange(draft.checkIn, draft.checkOut)} className={big} />
            </DateField>
            <span className={divider} />
            <GuestField className="h-[62px] lg:w-[318px] lg:shrink" buttonClass="gap-3.5 px-3.5 lg:px-[27px]">
              <UsersRound size={24} className="text-link" />
              <Text label="ผู้เข้าพักและห้องพัก" value={guestText(draft)} className={big} />
            </GuestField>
            <button className={`${btn} h-[54px] gap-[9px] rounded-[14px] text-[17px] lg:ml-auto lg:h-[62px] lg:w-[149px]`}><Search size={20} />ค้นหา</button>
          </div>
          <div className="mt-3.5 flex flex-wrap items-center gap-x-[27px] gap-y-2 border-t border-line pt-[19px] text-[15px]/[24.8px] md:text-[16px]/[24.8px]">
            {[...quick, ...(more ? quickMore : [])].map(([id, label]) => (
              <Checkbox key={id} size={19} label={label} checked={filters.includes(id)} onChange={(e) => setFilters((l) => (e.target.checked ? [...l, id] : l.filter((x) => x !== id)))} />
            ))}
            <button type="button" aria-expanded={more} onClick={() => setMore(!more)} className="flex items-center gap-2 text-[14px] font-semibold text-link">
              {more ? "ดูน้อยลง" : "ดูเพิ่มเติม"}<ChevronDown size={16} className={`transition-transform ${more ? "rotate-180" : ""}`} />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

function SectionHead({ title, sub, action }: { title: string; sub?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
      <div>
        <h2 className="text-[24px]/[36px] font-bold md:text-[28px]/[40px]">{title}</h2>
        {sub && <div className="text-[15px]/[24px] text-muted">{sub}</div>}
      </div>
      {action}
    </div>
  );
}
const More = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className={`flex items-center gap-[7px] text-[14px]/[22px] ${link}`}>{children}<ArrowRight size={17} /></Link>
);

function Resume() {
  const history = historyStore.use();
  const recent = recentStore.use();
  // ผู้ใช้ใหม่ยังไม่มีประวัติ ใช้ชุดตัวอย่างตาม design ไปก่อน
  const search: SearchValue = history[0] ?? { ...defaultSearch, city: "pattaya" };
  const seen = (recent.length ? recent : ["hotel-1", "hotel-4"]).map(getHotel).filter((h): h is Hotel => Boolean(h)).slice(0, 2);
  const box = `${card} flex min-h-[92px] items-center gap-3.5 rounded-2xl py-3 pr-4 pl-3 transition-shadow hover:shadow-[0_8px_24px_rgba(16,52,68,.08)]`;
  const body = (kind: string, title: string, sub: string) => (
    <>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px]/[20px] text-muted">{kind}</span>
        <span className="block truncate text-[16px]/[24px] font-semibold">{title}</span>
        <span className="block truncate text-[14px]/[22px] text-muted">{sub}</span>
      </span>
      <ChevronRight size={18} className="text-muted" />
    </>
  );
  return (
    <section className="flex flex-col gap-5 pt-10">
      <SectionHead title="ดูต่อจากครั้งก่อน" action={<More href="/th/recent">ดูประวัติทั้งหมด</More>} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Link href={`/th/hotels?city=${search.city}`} className={box} onClick={() => { draftStore.set(search); searchStore.set(search); }}>
          <span className="grid size-[68px] shrink-0 place-items-center rounded-[10px] bg-tint text-link"><Search size={24} /></span>
          {body("ค้นหาล่าสุด", getCity(search.city)?.name ?? "", `${formatRange(search.checkIn, search.checkOut, { year: false })} · ${guestText(search)}`)}
        </Link>
        {seen.map((h) => (
          <Link key={h.id} href={`/th/hotels/${h.id}`} className={box}>
            <Image src={h.photo} alt="" className="size-[68px] shrink-0 rounded-[10px] object-cover" />
            {body("ดูล่าสุด", h.name, `ต่ำสุด ${baht(minPrice(h), 0)} จาก ${bestPerProvider(h.offers).length} เว็บ`)}
          </Link>
        ))}
      </div>
    </section>
  );
}

function Destinations() {
  const s = searchStore.use();
  return (
    <section className="flex flex-col gap-5 pt-[72px]">
      <SectionHead title="จุดหมายยอดนิยม" sub={`ราคาเริ่มต้นต่อคืน รวมภาษี สำหรับ ${formatRange(s.checkIn, s.checkOut)}`} action={<More href="/th/hotels">ดูจุดหมายทั้งหมด</More>} />
      <CityCards />
    </section>
  );
}

export function CityCards() {
  return (
    <div className="grid grid-cols-2 gap-[15.6px] sm:grid-cols-3 lg:grid-cols-6">
      {cities.map((c) => (
        <Link key={c.id} href={`/th/hotels?city=${c.id}`} className="group relative h-[248px] overflow-hidden rounded-2xl text-white">
          <Image src={c.photo} alt="" className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />
          <span className="absolute inset-x-0 bottom-0 h-[150px] bg-[linear-gradient(180deg,rgba(8,26,38,0),rgba(8,26,38,.62)_55%,rgba(8,26,38,.88))]" />
          <span className="absolute bottom-[15px] left-4 flex flex-col">
            <span className="text-[18px]/[27px] font-bold">{c.name}</span>
            <span className="text-[14px]/[21px]">{c.count} ที่พัก</span>
            <span className="text-[14px]/[22px] font-semibold">เริ่มที่ {baht(c.from, 0)}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

function Recommended() {
  const s = searchStore.use();
  const { nights, rooms, units } = stay(s);
  const [desc, setDesc] = useState(false);
  const list = ["hotel-3", "hotel-2", "hotel-1"].map((id) => getHotel(id)!).sort((a, b) => (minPrice(a) - minPrice(b)) * (desc ? -1 : 1));
  const low = Math.min(...list.map(minPrice));
  return (
    <section className="pt-[72px]">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 pb-[17px]">
        <div>
          <h2 className="text-[26px]/[38px] font-bold md:text-[30px]/[39.6px]">ที่พักแนะนำในพัทยา</h2>
          <p className="text-[15px]/[25px] text-muted">
            <span className="text-link">เริ่มที่ <b className="text-[16.5px]">{baht(low * units)}</b></span> · {formatRange(s.checkIn, s.checkOut, { dash: "–" })} · รวม {nights} คืน {rooms} ห้อง · เทียบจาก 4 เว็บ
          </p>
        </div>
        <button type="button" onClick={() => setDesc(!desc)} className="flex items-center gap-1.5 text-[15px]/[24px] text-muted">
          เรียงตาม <b className="font-semibold text-ink">{desc ? "ราคาสูงสุด" : "ราคาต่ำสุด"}</b><ChevronDown size={16} className="text-ink" />
        </button>
      </div>
      <div className="grid gap-[27.3px] md:grid-cols-2 lg:grid-cols-3">
        {list.map((h) => <HotelCard key={h.id} hotel={h} units={units} stayText={`${nights} คืน ${rooms} ห้อง`} lowest={minPrice(h) === low} />)}
      </div>
      <div className="flex justify-end pt-6 pb-1.5"><More href="/th/hotels?city=pattaya">ดูที่พักทั้งหมด</More></div>
    </section>
  );
}

function HotelCard({ hotel: h, units, stayText, lowest }: { hotel: Hotel; units: number; stayText: string; lowest: boolean }) {
  const offers = bestPerProvider(h.offers);
  const spread = offers[offers.length - 1].price - offers[0].price;
  return (
    <article className={`${card} relative flex flex-col overflow-hidden rounded-[19px]`}>
      <Link href={`/th/hotels/${h.id}`} tabIndex={-1} aria-hidden><Image src={h.photo} alt="" className="h-[205px] w-full object-cover" /></Link>
      {lowest && <span className="absolute top-3.5 left-3.5 flex h-7 items-center rounded-3xl bg-primary px-[11px] text-[13px] font-semibold text-white">ต่ำสุดใน 3 แห่งนี้</span>}
      <SaveButton id={h.id} name={h.name} className="absolute top-3.5 right-3.5 size-[38px] bg-white text-[#363950] shadow-[0_1px_5px_rgba(0,0,0,.067)]" />
      <div className="flex flex-col gap-2 px-5 pt-[15px] pb-3">
        <h3 className="text-[20px]/[26.4px] font-bold"><Link href={`/th/hotels/${h.id}`} className="hover:text-link">{h.name}</Link></h3>
        <p className="flex items-center gap-2 text-[14px]/[22px] text-muted"><MapPin size={15} />พัทยา<span className="ml-1.5 flex"><Stars n={h.stars} /></span></p>
        <ul className="flex gap-3 text-[13px]/[20.2px] text-link">
          {h.tags.map((t) => <li key={t} className="flex items-center gap-1"><Check size={15} />{amenityNames[t]}</li>)}
        </ul>
      </div>
      <div className="mt-auto flex flex-col gap-3.5 px-5 pt-1 pb-5">
        <ul className="flex flex-col gap-0.5">
          {providerIds.map((id, i) => {
            const o = offers.find((x) => x.provider === id);
            const best = i === 0;
            return (
              <li key={id} className={`flex items-center justify-between px-3 ${best ? "h-[46px] rounded-[10px] bg-tint" : "h-9 text-[15px]/[23px] font-medium"}`}>
                <span className="flex items-center gap-2">
                  <ProviderLogo id={id} size={25.5} />
                  {best && <span className="rounded-md bg-success px-2 py-px text-[12px]/[18px] font-semibold text-white">ถูกสุด</span>}
                </span>
                {o ? <span className={best ? "text-[20px]/[30px] font-bold text-link" : ""}>{baht(o.price * units, 0)}</span> : <span className="font-normal text-muted">ไม่มีราคา</span>}
              </li>
            );
          })}
        </ul>
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[15px]/[23px] font-semibold text-success">ต่างกันสูงสุด {baht(spread * units, 0)}</p>
            <p className="text-[13px]/[20px] text-muted">ราคารวมภาษี {stayText}</p>
          </div>
          <Link href={`/th/hotels/${h.id}#prices`} className={`${btn} h-11 rounded-[11px] px-[18px] text-[15px]`}>ดูราคา {offers.length} เว็บ</Link>
        </div>
      </div>
    </article>
  );
}

const styles: { title: string; sub: string; photo: StaticImageData; f: string }[] = [
  { title: "ติดทะเล", sub: "พัทยา ภูเก็ต หัวหิน บางแสน", photo: styleSea, f: "beach" },
  { title: "มีสระว่ายน้ำ", sub: "พัทยา กรุงเทพฯ ภูเก็ต หัวหิน เชียงใหม่", photo: stylePool, f: "pool" },
  { title: "เหมาะกับครอบครัว", sub: "ที่พัก 3 แห่งในพัทยา", photo: styleFamily, f: "family" },
  { title: "รับสัตว์เลี้ยง", sub: "พัทยา กรุงเทพฯ เชียงใหม่ ภูเก็ต", photo: stylePet, f: "pets" },
];

function Styles() {
  return (
    <section className="flex flex-col gap-5 pt-[72px]">
      <SectionHead title="เลือกตามสไตล์การพัก" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {styles.map((s) => (
          <Link key={s.f} href={`/th/hotels?city=pattaya&f=${s.f}`} className={`${card} flex h-28 items-center gap-4 rounded-2xl p-[11px] transition-shadow hover:shadow-[0_8px_24px_rgba(16,52,68,.08)]`}>
            <Image src={s.photo} alt="" className="size-[88px] shrink-0 rounded-[10px] object-cover" />
            <span>
              <span className="block text-[17px]/[26px] font-semibold">{s.title}</span>
              <span className="block text-[14px]/[22px] text-muted">{s.sub}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

const steps = [
  { Icon: Search, title: "1. ค้นหา", text: "ใส่จุดหมาย วันเข้าพัก และจำนวนคนครั้งเดียว" },
  { Icon: ArrowLeftRight, title: "2. เทียบราคา", text: "ดูราคารวมภาษีจากหลายเว็บในหน้าเดียว เรียงจากถูกไปแพง" },
  { Icon: ExternalLink, title: "3. จองที่เว็บต้นทาง", text: "เลือกข้อเสนอที่ชอบ แล้วไปจองและจ่ายเงินที่เว็บนั้นโดยตรง" },
];

function HowItWorks() {
  return (
    <section id="how" className={`${card} mt-[72px] flex scroll-mt-6 flex-col gap-[30px] rounded-3xl px-5 pt-8 pb-8 md:px-12 md:pt-10 md:pb-9`}>
      <h2 className="text-[24px]/[36px] font-bold md:text-[28px]/[40px]">Go More Hub เทียบราคาให้อย่างไร</h2>
      <ol className="grid gap-8 md:grid-cols-3 md:gap-10">
        {steps.map(({ Icon, title, text }) => (
          <li key={title}>
            <span className="mb-3.5 grid size-12 place-items-center rounded-[14px] bg-tint text-link"><Icon size={23} /></span>
            <h3 className="text-[18px]/[28px] font-semibold">{title}</h3>
            <p className="mt-1 text-[15px]/[24px] text-pretty text-muted">{text}</p>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-x-9 gap-y-4 border-t border-line pt-6">
        <span className="text-[15px]/[24px] text-muted">เว็บที่เทียบให้</span>
        {providerIds.map((id) => <ProviderLogo key={id} id={id} size={34} />)}
      </div>
    </section>
  );
}

const faqs = [
  ["จองที่พักกับ Go More Hub ได้เลยไหม", "ไม่ได้ เราเทียบราคาให้อย่างเดียว เมื่อกดดูข้อเสนอ ระบบจะพาไปเว็บจองที่เลือก การจอง จ่ายเงิน และยกเลิกทำกับเว็บนั้นโดยตรง"],
  ["ราคาที่แสดงรวมภาษีและค่าธรรมเนียมแล้วหรือยัง", "รวมแล้ว ตามข้อมูลที่ได้รับจากเว็บจอง แต่บางที่พักอาจเก็บค่าใช้จ่ายเพิ่มเมื่อเข้าพัก"],
  ["ทำไมราคาบนเว็บจองไม่ตรงกับที่เห็นที่นี่", "ราคาและห้องว่างมาจากเว็บจองและอาจเปลี่ยนก่อนที่คุณจะจองเสร็จ ให้ยึดราคาสุดท้ายบนเว็บจอง"],
  ["ถ้าต้องการยกเลิกหรือเปลี่ยนวันต้องติดต่อใคร", "ติดต่อเว็บจองที่คุณใช้ เราไม่มีข้อมูลการจองและไม่สามารถแก้ไขแทนได้"],
];

function Faq() {
  return (
    <section id="faq" className="flex scroll-mt-0 flex-col justify-between gap-6 pt-[72px] pb-20 lg:flex-row">
      <SectionHeadFaq />
      <div className="flex w-full flex-col gap-3 lg:w-[800px]">
        {faqs.map(([q, a], i) => (
          <details key={q} open={i === 0} className={`${card} group rounded-[14px]`}>
            <summary className="flex list-none items-center justify-between gap-4 px-[21px] py-[17px] text-[16px]/[26px] font-semibold [&::-webkit-details-marker]:hidden">
              {q}<ChevronDown size={18} className="text-muted transition-transform group-open:rotate-180" />
            </summary>
            <p className="-mt-[9px] max-w-[720px] px-[21px] pb-[17px] text-[15px]/[25px] text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
const SectionHeadFaq = () => (
  <div>
    <h2 className="text-[24px]/[36px] font-bold md:text-[28px]/[40px]">คำถามที่พบบ่อย</h2>
    <p className="mt-1.5 text-[15px]/[24px] text-muted">เรื่องที่ควรรู้ก่อนกดไปจองที่เว็บอื่น</p>
  </div>
);

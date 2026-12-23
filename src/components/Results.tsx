"use client";

import { ArrowRight, ArrowUpRight, ChevronDown, ChevronRight, MapPin, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Fragment, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { amenityFilters, amenityNames, areaNames, baht, bestPerProvider, hotelHref, hotels, type Amenity, type Area, type Hotel, type Offer } from "@/lib/data";
import { countryName, getCity, getCountry, placeCrumbs, placeText } from "@/lib/places";
import { hotelReviews } from "@/lib/reviews";
import { draftStore, searchStore, stay } from "@/lib/store";
import { useTitle } from "@/lib/title";
import { track } from "@/lib/tracking";
import { pickCountry, useVisitorCountry } from "@/lib/visitor";
import { ProviderLogo } from "./Brand";
import { CountryPage, Destinations } from "./Destinations";
import { Conditions, OfferLink } from "./HotelDetail";
import { ReviewSummary } from "./Reviews";
import { SearchBar } from "./SearchBar";
import { onSelect, useListView } from "./Tracking";
import { btn, card, Checkbox, Crumbs, link, SaveButton, Stars } from "./ui";

/** ค่าในตัวกรอง: breakfast, cancel, hotel, central-mall, area:xxx หรือรหัสสิ่งอำนวยความสะดวก */
type Filter = string;


const offerFits = (o: Offer, f: Filter[]) => (!f.includes("breakfast") || o.breakfast) && (!f.includes("cancel") || o.freeCancel);

function hotelFits(h: Hotel, f: Filter[]) {
  const places = f.filter((x) => x.startsWith("area:") || x === "central-mall");
  // ย่านเลือกหลายอันแปลว่าอยู่ย่านไหนก็ได้ ส่วนสิ่งอำนวยความสะดวกต้องมีครบทุกข้อ
  if (places.length && !places.some((x) => (x === "central-mall" ? h.nearCentral : x === `area:${h.area}`))) return false;
  return f.every((x) => !(x in amenityNames) || h.amenities.includes(x as Amenity));
}
export function Results({ pageTitle }: { pageTitle: string }) {
  const popular: [Filter, string][] = [["breakfast", "รวมอาหารเช้า"], ["cancel", "ยกเลิกฟรี"], ...(["pool", "parking", "wifi"] as const).filter((a) => amenityFilters.includes(a)).map((a): [Filter, string] => [a, amenityNames[a]])];
  const params = useSearchParams();
  const cityId = params.get("city");
  const preset = params.get("f") ?? "";
  const city = getCity(cityId);
  // ?all=1 คือที่พักทุกประเทศ โดยประเทศของผู้ใช้ขึ้นก่อน
  const all = !city && params.has("all");
  const country = getCountry(params.get("country"));
  const place = city ?? country;
  const title = place ? `ที่พักใน${place.name}` : all ? "ที่พักทั้งหมด" : "จุดหมายยอดนิยม";
  const visitor = useVisitorCountry();
  const scope = city ? hotels.filter((h) => h.city === city.id) : hotels;
  const local = (h: Hotel) => all && getCity(h.city)!.country === visitor;
  const countOf = (f: Filter) => scope.filter((h) => hotelFits(h, [f])).length;
  const { nights, rooms, units } = stay(searchStore.use());
  const [filters, setFilters] = useState<Filter[]>(preset ? preset.split(",") : []);
  const [low, setLow] = useState("");
  const [high, setHigh] = useState("");
  const [stars, setStars] = useState(0);
  const [sort, setSort] = useState("low");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (cityId && getCity(cityId)) draftStore.set((d) => ({ ...d, city: cityId }));
  }, [cityId]);
  useEffect(() => setFilters(preset ? preset.split(",") : []), [preset]);

  // ไฟล์ static มีหน้าเดียวต่อทุกเมือง ชื่อบนแท็บจึงต้องตั้งฝั่ง client
  useTitle(title, pageTitle);

  const stayText = `${rooms} ห้อง ${nights} คืน`;
  const flip = (f: Filter) => setFilters((l) => (l.includes(f) ? l.filter((x) => x !== f) : [...l, f]));
  const reset = () => { setFilters([]); setLow(""); setHigh(""); setStars(0); };

  const rows = scope
    .filter((h) => hotelFits(h, filters) && h.stars >= stars)
    .map((h) => ({ hotel: h, offers: bestPerProvider(h.offers.filter((o) => offerFits(o, filters))) }))
    .filter(({ offers }) => {
      const p = offers.length ? offers[0].price * units : NaN;
      return offers.length > 0 && (!low || p >= Number(low)) && (!high || p <= Number(high));
    })
    .sort((a, b) => Number(local(b.hotel)) - Number(local(a.hotel)) || (sort === "stars" ? b.hotel.stars - a.hotel.stars : (a.offers[0].price - b.offers[0].price) * (sort === "high" ? -1 : 1)));
  const near = rows.filter((r) => local(r.hotel));
  const groups = near.length ? [{ title: `ที่พักใน${countryName(visitor)}`, rows: near }, { title: "ที่พักในประเทศอื่น", rows: rows.slice(near.length) }] : [{ title: "", rows }];

  useListView(title, groups.flatMap((g) => g.rows.map((r) => r.hotel)), Boolean(city || all));
  // เรียงหรือกรองแล้วรอให้หยุดเลือกก่อนค่อยนับ และไม่นับตัวกรองที่มากับลิงก์
  const picked = JSON.stringify([filters, low, high, stars, sort]);
  const counted = useRef(picked);
  useEffect(() => {
    if (picked === counted.current) return;
    const t = setTimeout(() => {
      counted.current = picked;
      track("filter_results", { filters: filters.join(",") || undefined, price_min: Number(low) || undefined, price_max: Number(high) || undefined, stars: stars || undefined, sort, results: rows.length });
    }, 800);
    return () => clearTimeout(t);
  }, [picked]);

  const option = (f: Filter, label: ReactNode, count?: number) => (
    <div key={f} className="flex min-h-[35px] items-center justify-between text-[14px]/[22px]">
      <Checkbox label={label} checked={filters.includes(f)} onChange={() => flip(f)} />
      {count !== undefined && <span className="text-[13px] text-muted">{count}</span>}
    </div>
  );
  const input = "h-[43px] w-full min-w-0 rounded-[10px] border border-line px-2 text-[13px] outline-none focus:border-primary";

  if (!city && !all) {
    return (
      <main className="wrap pt-3 pb-[60px]">
        <SearchBar />
        {country ? <CountryPage country={country} /> : <Destinations />}
      </main>
    );
  }

  return (
    <main className="wrap pt-3 pb-[60px]">
      <SearchBar />
      <Crumbs gap={10} className="pt-[21px] pb-3" items={city ? [...placeCrumbs(city), { label: city.name }] : [{ label: "หน้าแรก", href: "/th" }, { label: "ที่พักทั้งหมด" }]} />
      {city && !scope.length ? (
        <div className="py-10">
          <h1 className="text-[28px]/[37px] font-bold">{title}</h1>
          <p className="mt-2 text-muted">{city.count.toLocaleString("en-US")} ที่พัก · ยังไม่มีรายการที่พักของเมืองนี้</p>
          <Link href="/th/hotels?all=1" className={`${btn} mt-5 h-11 rounded-[11px] px-[18px] text-[14px]`}>ดูที่พักทั้งหมด</Link>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3 pb-4">
            <div>
              <h1 className="text-[28px]/[37px] font-bold">{title}</h1>
              {/* บอกจำนวนที่เหลือหลังเลือกตัวกรองให้ผู้ใช้ screen reader */}
              <p className="sr-only" aria-live="polite">{rows.length} ที่พัก</p>
            </div>
            <div className="flex flex-wrap gap-2.5 pb-1.5">
              {all && (
                <label className="relative flex items-center">
                  <span className="sr-only">แสดงที่พักในประเทศนี้ก่อน</span>
                  <MapPin size={16} className="pointer-events-none absolute left-3 text-link" />
                  <select value={visitor} onChange={(e) => pickCountry(e.target.value)} className="h-11 appearance-none rounded-[10px] border border-line bg-white pr-8 pl-8 text-[14px] font-medium">
                    {[...new Set([visitor, ...hotels.map((h) => getCity(h.city)!.country)])].map((id) => <option key={id} value={id}>{countryName(id)}</option>)}
                  </select>
                  <ChevronDown size={15} className="pointer-events-none absolute right-3 text-muted" />
                </label>
              )}
              <button type="button" aria-expanded={showFilters} onClick={() => setShowFilters(!showFilters)} className="h-11 rounded-[10px] border border-line px-3 text-[14px] font-medium lg:hidden">ตัวกรอง{filters.length ? ` (${filters.length})` : ""}</button>
              <label className="relative flex items-center">
                <span className="sr-only">เรียงตาม</span>
                <select value={sort} onChange={(e) => setSort(e.target.value)} className="h-11 appearance-none rounded-[10px] border border-line bg-white pr-8 pl-3 text-[14px] font-medium">
                  <option value="low">ราคาต่ำสุด</option>
                  <option value="high">ราคาสูงสุด</option>
                  <option value="stars">ดาวมากสุด</option>
                </select>
                <ChevronDown size={15} className="pointer-events-none absolute right-3 text-muted" />
              </label>
            </div>
          </div>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            <aside aria-label="ตัวกรอง" className={`${card} w-full shrink-0 overflow-hidden rounded-[18px] lg:block lg:w-[250px] ${showFilters ? "" : "hidden"}`}>
              <div className="flex flex-col gap-4 px-[21px] pt-5 pb-10">
                <div className="flex items-center justify-between">
                  <h2 className="text-[18px]/[25px] font-bold">ตัวกรอง</h2>
                  <button type="button" onClick={reset} className={`text-[14px] ${link}`}>ล้าง</button>
                </div>
                <Group title="ราคารวมทั้งหมด (บาท)">
                  <div className="mt-3 flex gap-[7px]">
                    <input inputMode="numeric" aria-label="ราคาต่ำสุด" placeholder="ต่ำสุด" value={low} onChange={(e) => setLow(e.target.value.replace(/\D/g, ""))} className={input} />
                    <input inputMode="numeric" aria-label="ราคาสูงสุด" placeholder="สูงสุด" value={high} onChange={(e) => setHigh(e.target.value.replace(/\D/g, ""))} className={input} />
                  </div>
                  <p className="mt-[17px] text-[13px]/[19.5px] text-muted">ตัวเลขแสดงจำนวนที่พักก่อนกรองราคาและเงื่อนไขห้องพัก</p>
                </Group>
                {city?.id === "pattaya" && <Group title="ย่านและสถานที่ใกล้เคียง">
                  {(Object.keys(areaNames) as Area[]).map((a) => option(`area:${a}`, areaNames[a], countOf(`area:${a}`)))}
                  {option("central-mall", <span>เซ็นทรัล พัทยา<span className="block text-[13px]/[20px] text-muted">ในรัศมี 1.5 กม.</span></span>, countOf("central-mall"))}
                </Group>}
                <Group title="ตัวกรองยอดนิยม">{popular.map(([f, l]) => option(f, l, f in amenityNames ? countOf(f) : undefined))}</Group>
                {amenityFilters.includes("beach") && <Group title="ที่พักริมทะเล">{option("beach", amenityNames.beach, countOf("beach"))}</Group>}
                <Group title="ประเภทที่พัก">{option("hotel", "โรงแรม", scope.length)}</Group>
                <Group title="สิ่งอำนวยความสะดวก">{amenityFilters.map((a) => option(a, amenityNames[a], countOf(a)))}</Group>
                <Group title="ระดับดาว">
                  <div className="mt-2 grid grid-cols-3 gap-[7px]">
                    {[3, 4, 5].map((n) => (
                      <button key={n} type="button" aria-pressed={stars === n} aria-label={`${n} ดาวขึ้นไป`} onClick={() => setStars(stars === n ? 0 : n)} className={`flex h-[35px] items-center justify-center gap-1.5 rounded-[9px] border text-[13px] font-semibold ${stars === n ? "border-primary bg-tint text-link" : "border-line hover:bg-soft"}`}>{n}+<Star size={12} /></button>
                    ))}
                  </div>
                </Group>
              </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col gap-4">
              {all && !near.length && rows.length > 0 && <p className="text-[15px]/[24px] text-muted">ยังไม่มีที่พักใน{countryName(visitor)}{rows.length < scope.length && "ที่ตรงกับตัวกรอง"} แสดงที่พักในประเทศอื่นแทน</p>}
              {groups.map((g) => g.rows.length > 0 && (
                <Fragment key={g.title}>
                  {g.title && <h2 className="text-[20px]/[30px] font-bold not-first:pt-4">{g.title}</h2>}
                  {g.rows.map(({ hotel, offers }, i) => <Row key={hotel.id} onClick={onSelect(title, hotel, g === groups[0] ? i : groups[0].rows.length + i)} hotel={hotel} offers={offers} units={units} stayText={stayText} place={city ? city.name : placeText(hotel.city)} />)}
                </Fragment>
              ))}
              {!rows.length && (
                <div className={`${card} flex flex-col items-center gap-3 rounded-2xl px-6 py-16 text-center`}>
                  <p className="font-bold">ไม่มีที่พักที่ตรงกับตัวกรอง</p>
                  <button type="button" onClick={reset} className={`${btn} h-11 rounded-[11px] px-[18px] text-[14px]`}>ล้างตัวกรอง</button>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </main>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={title}>
      <h3 className="mb-1.5 flex items-center gap-1.5 text-[14px]/[22px] font-semibold after:h-px after:flex-1 after:bg-line">{title}</h3>
      {children}
    </div>
  );
}

function Row({ onClick, hotel: h, offers, units, stayText, place }: { onClick: (e: MouseEvent) => void; hotel: Hotel; offers: Offer[]; units: number; stayText: string; place: string }) {
  const [open, setOpen] = useState(false);
  const [best, ...others] = offers;
  const shown = open ? others : others.slice(0, 2);
  const href = hotelHref(h.id);
  const reviews = hotelReviews[h.id];
  return (
    <article onClick={onClick} className={`${card} relative flex flex-col gap-4 rounded-2xl p-3 md:flex-row md:gap-0 md:pr-[21px]`}>
      <Link href={href} tabIndex={-1} aria-hidden className="relative h-[200px] shrink-0 overflow-hidden rounded-[11px] md:h-auto md:w-[160px] xl:w-[246.5px]">
        <Image src={h.photo} alt="" className="absolute inset-0 size-full object-cover" />
      </Link>
      <SaveButton id={h.id} name={h.name} className="absolute top-[21px] left-[21px] size-[38px] bg-white text-[#363950] shadow-[0_1px_5px_rgba(0,0,0,.067)]" />
      <div className="flex min-w-0 flex-1 flex-col px-1 md:px-[18px] md:pt-[7px] md:pb-[11px]">
        {/* แต่ละคำเป็น inline-block ชื่อจึงขึ้นบรรทัดใหม่ตรงช่องว่าง ไม่ตัดกลางคำ */}
        <div className="flex flex-wrap items-center gap-x-2.5">
          <h3 className="text-[20px]/[28px] font-bold"><Link href={href} className="hover:text-link">{h.name.split(" ").map((word) => <span key={word}><span className="inline-block">{word}</span> </span>)}</Link></h3>
          <Stars n={h.stars} />
        </div>
        <p className="mt-[5px] flex items-center gap-2 text-[14px]/[22px] text-muted"><MapPin size={14} />{place}</p>
        {reviews ? <ReviewSummary data={reviews} href={`${href}#reviews`} className="mt-2.5" /> : <p className="mt-2.5 text-[14px]/[22px] text-muted">ยังไม่มีรีวิว</p>}
        <p className="mt-2.5 max-w-[262px] text-[14px]/[22.4px] text-muted">{h.highlights.map((a, i) => <span key={a}><span className="whitespace-nowrap">{amenityNames[a]}{i < h.highlights.length - 1 && " ·"}</span> </span>)}</p>
        <Link href={href} className={`mt-auto flex items-center gap-1 pt-3 text-[14px]/[22px] ${link}`}>ดูรายละเอียด<ChevronRight size={15} /></Link>
      </div>
      <div className="border-line max-md:border-t max-md:pt-3 md:w-[330px] md:shrink-0 md:border-l md:pl-[19px] xl:w-[380px]">
        <div className="flex pt-1.5"><ProviderLogo id={best.provider} size={25} /></div>
        <Conditions offer={best} withRoom className="mt-0.5 text-[13px]/[18.9px]" />
        <div className="mt-[9px] flex items-center justify-between pb-[15px]">
          <div>
            <p className="text-[24px]/[30px] font-bold">{baht(best.price * units)}</p>
            <p className="text-[12.5px]/[20px] text-muted">รวม {stayText}</p>
          </div>
          <OfferLink hotel={h} offer={best} className={`${btn} h-11 w-[107.6px] gap-2 rounded-[11px] text-[14px]`}>{best.provider === "direct" ? <>จองเลย<ArrowRight size={17} /></> : <>ดูข้อเสนอ<ArrowUpRight size={17} /></>}</OfferLink>
        </div>
        {shown.map((o) => (
          <OfferLink key={o.id} hotel={h} offer={o} className="group flex h-[59px] flex-col justify-center gap-1 border-t border-line">
            <span className="flex items-center justify-between">
              <ProviderLogo id={o.provider} size={25.5} />
              <span className="flex items-center gap-[7px] text-[16px]/[20px] font-semibold group-hover:text-link">{baht(o.price * units)}{o.provider === "direct" ? <ArrowRight size={16} className="text-link" /> : <ArrowUpRight size={16} className="text-link" />}</span>
            </span>
            <Conditions offer={o} withRoom className="text-[13px]/[18.9px]" />
          </OfferLink>
        ))}
        {others.length > 2 && (
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-[38px] w-full items-end justify-center gap-2 border-t border-line text-[14px]/[22px] font-semibold text-link md:-mb-0.5">
            <span className="flex items-center gap-2">{open ? "ย่อราคา" : `ดูราคาอีก ${others.length - 2} เว็บ`}<ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} /></span>
          </button>
        )}
      </div>
    </article>
  );
}

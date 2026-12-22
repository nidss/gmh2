"use client";

import { ArrowUpRight, ChevronDown, ChevronRight, MapPin, MapPinned, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import map from "@/assets/photos/map-results.webp";
import { amenityNames, areaNames, baht, bestPerProvider, getCity, hotels, type Amenity, type Area, type Hotel, type Offer } from "@/lib/data";
import { draftStore, searchStore, stay } from "@/lib/store";
import { ProviderLogo } from "./Brand";
import { CityCards } from "./Home";
import { Conditions, OfferLink } from "./HotelDetail";
import { SearchBar } from "./SearchBar";
import { btn, card, Checkbox, Crumbs, link, SaveButton, Stars } from "./ui";

const MAP_URL = "https://www.openstreetmap.org/#map=13/12.92/100.88";

/** ค่าในตัวกรอง: breakfast, cancel, hotel, central-mall, area:xxx หรือรหัสสิ่งอำนวยความสะดวก */
type Filter = string;

const popular: [Filter, string][] = [["breakfast", "รวมอาหารเช้า"], ["cancel", "ยกเลิกฟรี"], ["pool", amenityNames.pool], ["parking", amenityNames.parking], ["wifi", amenityNames.wifi]];
const amenityOrder: Amenity[] = ["pool", "wifi", "parking", "beach", "aircon", "gym", "spa", "restaurant", "family", "shuttle", "pets"];

const offerFits = (o: Offer, f: Filter[]) => (!f.includes("breakfast") || o.breakfast) && (!f.includes("cancel") || o.freeCancel);

function hotelFits(h: Hotel, f: Filter[]) {
  const places = f.filter((x) => x.startsWith("area:") || x === "central-mall");
  // ย่านเลือกหลายอันแปลว่าอยู่ย่านไหนก็ได้ ส่วนสิ่งอำนวยความสะดวกต้องมีครบทุกข้อ
  if (places.length && !places.some((x) => (x === "central-mall" ? h.nearCentral : x === `area:${h.area}`))) return false;
  return f.every((x) => !(x in amenityNames) || h.amenities.includes(x as Amenity));
}
const countOf = (f: Filter) => hotels.filter((h) => hotelFits(h, [f])).length;

export function Results() {
  const params = useSearchParams();
  const cityId = params.get("city");
  const preset = params.get("f") ?? "";
  const city = getCity(cityId);
  const { nights, rooms, units } = stay(searchStore.use());
  const [filters, setFilters] = useState<Filter[]>(preset ? preset.split(",") : []);
  const [low, setLow] = useState("");
  const [high, setHigh] = useState("");
  const [stars, setStars] = useState(0);
  const [sort, setSort] = useState("low");
  const [showMap, setShowMap] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (cityId && getCity(cityId)) draftStore.set((d) => ({ ...d, city: cityId }));
  }, [cityId]);
  useEffect(() => setFilters(preset ? preset.split(",") : []), [preset]);

  const stayText = `${rooms} ห้อง ${nights} คืน`;
  const flip = (f: Filter) => setFilters((l) => (l.includes(f) ? l.filter((x) => x !== f) : [...l, f]));
  const reset = () => { setFilters([]); setLow(""); setHigh(""); setStars(0); };

  const rows = hotels
    .filter((h) => hotelFits(h, filters) && h.stars >= stars)
    .map((h) => ({ hotel: h, offers: bestPerProvider(h.offers.filter((o) => offerFits(o, filters))) }))
    .filter(({ offers }) => {
      const p = offers.length ? offers[0].price * units : NaN;
      return offers.length > 0 && (!low || p >= Number(low)) && (!high || p <= Number(high));
    })
    .sort((a, b) => (sort === "stars" ? b.hotel.stars - a.hotel.stars : (a.offers[0].price - b.offers[0].price) * (sort === "high" ? -1 : 1)));

  const option = (f: Filter, label: ReactNode, count?: number) => (
    <div key={f} className="flex min-h-[35px] items-center justify-between text-[14px]/[22px]">
      <Checkbox label={label} checked={filters.includes(f)} onChange={() => flip(f)} />
      {count !== undefined && <span className="text-[13px] text-muted">{count}</span>}
    </div>
  );
  const input = "h-[43px] w-full min-w-0 rounded-[10px] border border-line px-2 text-[13px] outline-none focus:border-primary";

  if (!city)
    return (
      <main className="wrap pt-3 pb-[60px]">
        <SearchBar />
        <h1 className="pt-8 pb-5 text-[28px]/[37px] font-bold">จุดหมายทั้งหมด</h1>
        <CityCards />
      </main>
    );

  return (
    <main className="wrap pt-3 pb-[60px]">
      <SearchBar />
      <Crumbs gap={10} className="pt-[21px] pb-3" items={[{ label: "ไทย", href: "/th/hotels" }, { label: city.province, href: "/th/hotels" }, { label: city.name }]} />
      {city.id !== "pattaya" ? (
        <div className="py-10">
          <h1 className="text-[28px]/[37px] font-bold">{city.name}</h1>
          <p className="mt-2 text-muted">ข้อมูลตัวอย่างในเวอร์ชันนี้มีรายการที่พักเฉพาะพัทยา</p>
          <Link href="/th/hotels?city=pattaya" className={`${btn} mt-5 h-11 rounded-[11px] px-[18px] text-[14px]`}>ดูที่พักในพัทยา</Link>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3 pb-4">
            <div>
              <h1 className="text-[28px]/[37px] font-bold">{city.name}</h1>
              <p className="text-[15px]/[25px] text-muted" aria-live="polite">{rows.length} ที่พัก · ราคารวม {stayText} รวมภาษีและค่าธรรมเนียม</p>
            </div>
            <div className="flex gap-2.5 pb-1.5">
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
              <button type="button" aria-pressed={showMap} onClick={() => setShowMap(!showMap)} className={`flex h-11 items-center gap-[7px] rounded-[11px] border px-[17px] text-[14px] font-semibold text-link max-lg:hidden ${showMap ? "border-link bg-tint" : "border-line bg-white hover:bg-soft"}`}><MapPinned size={17} />แผนที่</button>
            </div>
          </div>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            <aside aria-label="ตัวกรอง" className={`${card} w-full shrink-0 overflow-hidden rounded-[18px] lg:block lg:w-[250px] ${showFilters ? "" : "hidden"}`}>
              {showMap && (
                <div className="relative h-[151px]">
                  <Image src={map} alt="แผนที่พัทยา" className="size-full object-cover" />
                  <a href={MAP_URL} target="_blank" rel="noreferrer" className="absolute top-[45px] left-1/2 flex h-[41.7px] -translate-x-1/2 items-center gap-1.5 rounded-[26px] bg-white px-4 text-[14px] font-semibold whitespace-nowrap text-link shadow-[0_2px_12px_rgba(30,37,66,.19)]"><MapPin size={17} />ดูที่พักบนแผนที่</a>
                  <span className="absolute inset-x-2.5 bottom-2.5 rounded-xl bg-white px-2 py-0.5 text-[11px]/[16.5px]">OpenFreeMap © OpenMapTiles Data from OpenStreetMap</span>
                </div>
              )}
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
                <Group title="ย่านและสถานที่ใกล้เคียง">
                  {(Object.keys(areaNames) as Area[]).map((a) => option(`area:${a}`, areaNames[a], countOf(`area:${a}`)))}
                  {option("central-mall", <span>เซ็นทรัล พัทยา<span className="block text-[13px]/[20px] text-muted">ในรัศมี 1.5 กม.</span></span>, countOf("central-mall"))}
                </Group>
                <Group title="ตัวกรองยอดนิยม">{popular.map(([f, l]) => option(f, l, f in amenityNames ? countOf(f) : undefined))}</Group>
                <Group title="ที่พักริมทะเล">{option("beach", amenityNames.beach, countOf("beach"))}</Group>
                <Group title="ประเภทที่พัก">{option("hotel", "โรงแรม", hotels.length)}</Group>
                <Group title="สิ่งอำนวยความสะดวก">{amenityOrder.map((a) => option(a, amenityNames[a], countOf(a)))}</Group>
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
              {rows.map(({ hotel, offers }) => <Row key={hotel.id} hotel={hotel} offers={offers} units={units} stayText={stayText} />)}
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

function Row({ hotel: h, offers, units, stayText }: { hotel: Hotel; offers: Offer[]; units: number; stayText: string }) {
  const [open, setOpen] = useState(false);
  const [best, ...others] = offers;
  const shown = open ? others : others.slice(0, 2);
  const href = `/th/hotels/${h.id}`;
  return (
    <article className={`${card} relative flex flex-col gap-4 rounded-2xl p-3 md:flex-row md:gap-0 md:pr-[21px]`}>
      <Link href={href} tabIndex={-1} aria-hidden className="relative h-[200px] shrink-0 overflow-hidden rounded-[11px] md:h-auto md:w-[200px] xl:w-[246.5px]">
        <Image src={h.photo} alt="" className="absolute inset-0 size-full object-cover" />
      </Link>
      <SaveButton id={h.id} name={h.name} className="absolute top-[21px] left-[21px] size-[38px] bg-white text-[#363950] shadow-[0_1px_5px_rgba(0,0,0,.067)]" />
      <div className="flex flex-1 flex-col px-1 md:px-[18px] md:pt-[7px] md:pb-[11px]">
        <h2 className="text-[20px]/[28px] font-bold"><Link href={href} className="hover:text-link">{h.name}</Link></h2>
        <p className="mt-[5px] flex items-center gap-2 text-[14px]/[22px] text-muted"><MapPin size={14} />พัทยา<span className="ml-1 flex"><Stars n={h.stars} /></span></p>
        <p className="mt-[7px] max-w-[262px] text-[14px]/[22.4px] text-muted">{h.highlights.map((a, i) => <span key={a}><span className="whitespace-nowrap">{amenityNames[a]}{i < h.highlights.length - 1 && " ·"}</span> </span>)}</p>
        <Link href={href} className={`mt-auto flex items-center gap-1 pt-3 text-[14px]/[22px] ${link}`}>ดูรายละเอียด<ChevronRight size={15} /></Link>
      </div>
      <div className="border-line max-md:border-t max-md:pt-3 md:w-[330px] md:border-l md:pl-[19px] xl:w-[380px]">
        <div className="flex items-center justify-between pt-1.5">
          <ProviderLogo id={best.provider} size={25} />
          <span className="text-[13px] font-medium text-muted">ต่ำสุดจาก {bestPerProvider(h.offers).length} เว็บ</span>
        </div>
        <Conditions offer={best} withRoom className="mt-0.5 text-[13px]/[18.9px]" />
        <div className="mt-[9px] flex items-center justify-between pb-[15px]">
          <div>
            <p className="text-[24px]/[30px] font-bold">{baht(best.price * units)}</p>
            <p className="text-[12.5px]/[20px] text-muted">รวม {stayText}</p>
          </div>
          <OfferLink hotel={h} offer={best} className={`${btn} h-11 w-[107.6px] gap-2 rounded-[11px] text-[14px]`}>ดูข้อเสนอ<ArrowUpRight size={17} /></OfferLink>
        </div>
        {shown.map((o) => (
          <OfferLink key={o.id} hotel={h} offer={o} className="group flex h-[59px] flex-col justify-center gap-1 border-t border-line">
            <span className="flex items-center justify-between">
              <ProviderLogo id={o.provider} size={25.5} />
              <span className="flex items-center gap-[7px] text-[16px]/[20px] font-semibold group-hover:text-link">{baht(o.price * units)}<ArrowUpRight size={16} className="text-link" /></span>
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

"use client";

import { ArrowRight, ArrowUpRight, Building2, Check, ChevronDown, ChevronRight, Clock, MapPin, Share2, Sparkles, Utensils } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { amenityNames, baht, bestPerProvider, hotelHref, hotels, minPrice, sourceName, type Amenity, type Hotel, type Offer } from "@/lib/data";
import { formatRange } from "@/lib/dates";
import { liveDeal } from "@/lib/direct";
import { getCity, placeCrumbs } from "@/lib/places";
import { addRecent, draftStore, searchStore, stay } from "@/lib/store";
import { itemOf, stayParams, track, trackAffiliate } from "@/lib/tracking";
import { ProviderLogo } from "./Brand";
import { Gallery } from "./Gallery";
import { LocationCard } from "./LocationCard";
import { PriceSearch } from "./HotelSearch";
import { PriceTrend } from "./PriceTrend";
import { Reviews, ReviewSummary } from "./Reviews";
import { SearchBar } from "./SearchBar";
import { SearchGhost, useSearchMorph } from "./SearchMorph";
import { onSelect, useListView } from "./Tracking";
import { btn, card, Checkbox, Crumbs, link, SaveButton, Stars, toast } from "./ui";
import { hotelReviews } from "@/lib/reviews";

const h2 = "text-[24px]/[34px] font-bold tracking-[-0.3px]";

const amenityGroups: { title: string; Icon: typeof Building2; items: Amenity[]; wide?: boolean }[] = [
  { title: "ทั่วไป", Icon: Building2, items: ["wifi", "aircon", "parking", "family", "shuttle", "pets"], wide: true },
  { title: "กิจกรรมและสุขภาพ", Icon: Sparkles, items: ["pool", "gym", "spa", "beach"] },
  { title: "อาหารและเครื่องดื่ม", Icon: Utensils, items: ["restaurant"] },
];

export function HotelDetail({ hotel }: { hotel: Hotel }) {
  const morph = useSearchMorph();
  const search = searchStore.use();
  const { nights, rooms, units } = stay(search);
  const stayText = `${nights} คืน ${rooms} ห้อง`;
  const best = bestPerProvider(hotel.offers);
  const deal = liveDeal(hotel.id);
  const [timeIn, timeOut] = [deal?.checkIn ?? "14:00", deal?.checkOut ?? "12:00"];
  const reviews = hotelReviews[hotel.id];
  const full = hotel.gallery.length > 1;
  const city = getCity(hotel.city)!;
  const inCity = hotels.filter((h) => h.city === hotel.city);
  // เมืองที่มีที่พักเดียวไม่มีที่ใกล้เคียงให้โชว์ จึงแนะนำที่อื่นโดยเริ่มจากประเทศเดียวกัน
  const alone = inCity.length === 1;
  const same = (h: Hotel) => Number(getCity(h.city)!.country === city.country);
  const nearby = (alone ? hotels.filter((h) => same(h) || h.featured).sort((a, b) => same(b) - same(a)) : inCity).filter((h) => h.id !== hotel.id && h.offers.length).slice(0, 4);
  const nearbyTitle = alone ? "ที่พักอื่นที่น่าสนใจ" : "ที่พักใกล้เคียง";
  const moreHref = alone ? "/th/hotels?all=1" : `/th/hotels?city=${city.id}`;

  useEffect(() => {
    addRecent(hotel.id);
    // เข้าหน้าที่พักโดยตรงยังไม่มีเมืองในช่องค้นหา ให้ใส่เมืองของที่พักนี้
    if (!draftStore.get().city) draftStore.set((d) => ({ ...d, city: hotel.city }));
  }, [hotel.id, hotel.city]);

  useEffect(() => {
    const offer = bestPerProvider(hotel.offers)[0];
    track("view_item", stayParams(), { value: offer && offer.price * stay(searchStore.get()).units, items: [itemOf(hotel, offer)] });
    // นับครั้งเดียวต่อที่พัก เปลี่ยนวันแล้วนับเป็น search แทน
  }, [hotel.id]);
  useListView(nearbyTitle, nearby);

  const share = async () => {
    const data = { title: hotel.name, url: location.href };
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share(data);
      await navigator.clipboard.writeText(data.url);
      toast("คัดลอกลิงก์แล้ว");
    } catch (e) {
      if ((e as Error).name !== "AbortError") toast("คัดลอกลิงก์ไม่สำเร็จ");
    }
  };

  const topVisible = morph.place === "top" && !morph.moving;
  const slotVisible = morph.place === "price" && !morph.moving;

  return (
    <main className="bg-canvas">
      <div className="wrap relative">
        {/* แถบค้นหาบนสุด: sticky จนถึง section ราคา แล้วแปลงร่างลงไปในกล่องสีฟ้า */}
        <div ref={morph.topRef} inert={!topVisible} className={`sticky top-0 z-30 py-3 ${topVisible ? "" : "invisible"}`}>
          <SearchBar compact enabled={topVisible} />
        </div>

        <div className="flex min-h-14 flex-wrap items-center justify-between gap-2">
          <Crumbs
            items={[
              { label: "หน้าแรก", href: "/th" },
              ...placeCrumbs(city),
              { label: city.name, href: `/th/hotels?city=${city.id}` },
              { label: hotel.name },
            ]}
          />
          <div className="ml-auto flex gap-2.5">
            <button type="button" onClick={share} className="flex h-11 items-center gap-[7px] rounded-3xl bg-soft px-3 text-[15px] font-semibold hover:bg-tint">
              <Share2 size={18} />แชร์
            </button>
            <SaveButton id={hotel.id} name={hotel.name} className="size-11 bg-soft hover:bg-tint" />
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-5">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-x-3">
              <h1 className="text-[28px]/[38px] font-bold tracking-[-0.6px] md:text-[34px]/[45px]">{hotel.name}</h1>
              <Stars n={hotel.stars} size={18} gap={2} />
            </div>
            {reviews && <ReviewSummary data={reviews} href="#reviews" />}
            <p className="flex flex-wrap items-center gap-x-[7px] text-[15px]/[24px]">
              <MapPin size={17} className="text-muted" />{hotel.address}
              <a href="#location" className={link}>ดูบนแผนที่</a>
            </p>
            <p className="flex items-center gap-[7px] text-[15px]/[24px]"><Clock size={17} className="text-muted" />เช็กอิน {timeIn} · เช็กเอาต์ {timeOut}</p>
          </div>
          <div className={`${card} flex w-full items-center justify-between gap-7 rounded-2xl py-4 pr-4 pl-5 sm:w-auto`}>
            {best[0] ? <div>
              <p className="text-[13px]/[20px] text-muted">ถูกสุดจาก {sourceName(best[0].provider)}</p>
              <p className="text-[28px]/[38px] font-bold tracking-[-0.5px]">{baht(best[0].price * units)}</p>
              <p className="text-[13px]/[20px] text-muted">รวม {stayText}</p>
            </div> : <p className="text-[15px]/[24px] font-semibold">ไม่มีห้องว่าง<span className="block text-[13px]/[20px] font-normal text-muted">ลองเลือกวันอื่น</span></p>}
            <a href="#prices" className={`${btn} h-12 rounded-[11px] px-[18px] text-[15px]`}>{best[0] ? `ดูราคา ${best.length} เว็บ` : "เปลี่ยนวัน"}</a>
          </div>
        </div>

        <Gallery hotel={hotel} full={full} />

        <nav aria-label="ส่วนต่าง ๆ ของหน้า" className="no-scrollbar mt-3 flex h-[52px] gap-7 overflow-x-auto border-b border-line text-[15px]/[23px] font-medium whitespace-nowrap text-muted">
          <SectionLinks nearby={nearbyTitle} />
        </nav>

        <section id="prices" aria-labelledby="prices-title" className={`${card} mt-6 scroll-mt-5 rounded-[20px]`}>
          <div className="flex flex-col gap-3.5 rounded-t-[19px] bg-primary px-4 pt-[22px] pb-6 text-white md:px-6">
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <h2 className="text-[20px]/[30px] font-bold">วันเข้าพักและผู้เข้าพัก</h2>
              <p className="text-[14px]/[22px]">{deal ? "จองกับ Go More Hub ได้เลย หรือไปจองที่เว็บอื่น" : "จองและจ่ายเงินที่เว็บจองโดยตรง"}</p>
            </div>
            {/* กรอบโปร่งจองที่ไว้ให้แถบค้นหาบินลงมา */}
            <div className="relative rounded-[14px] bg-white/15">
              <div ref={morph.slotRef} inert={!slotVisible} className={slotVisible ? "text-ink" : "invisible text-ink"}>
                <PriceSearch enabled={slotVisible} />
              </div>
            </div>
          </div>
          <Offers hotel={hotel} units={units} stayText={stayText} />
        </section>
      </div>

      <div className="wrap mt-12 flex flex-col gap-8 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-11 lg:max-w-[820px]">
          <section id="overview" className="flex scroll-mt-6 flex-col gap-3 text-[16px]/[27px]">
            <h2 className={h2}>ภาพรวม</h2>
            <p className="text-pretty">{hotel.overview}</p>
            {best[0] && <p>ราคาเริ่มต้น {baht(best[0].price * units)} สำหรับ {stayText} เทียบจาก {best.length} เว็บจอง ช่วง {formatRange(search.checkIn, search.checkOut)}</p>}
          </section>

          <section id="amenities" className="flex scroll-mt-6 flex-col gap-4">
            <h2 className={h2}>สิ่งอำนวยความสะดวก</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {amenityGroups.map(({ title, Icon, items, wide }) => {
                const have = items.filter((a) => hotel.amenities.includes(a));
                if (!have.length) return null;
                return (
                  <div key={title} className={`${card} flex flex-col gap-3.5 rounded-2xl px-5 pt-[18px] pb-5 ${wide ? "md:col-span-2" : ""}`}>
                    <h3 className="flex items-center gap-3 text-[17px]/[26px] font-semibold"><IconBox Icon={Icon} />{title}</h3>
                    <ul className={`grid grid-cols-2 gap-y-2.5 text-[15px]/[23px] ${wide ? "md:grid-cols-4" : ""}`}>
                      {have.map((a) => (
                        <li key={a} className="flex items-center gap-2"><Check size={16} className="text-positive" />{amenityNames[a]}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
              {[["เช็กอิน", `ตั้งแต่ ${timeIn}`], ["เช็กเอาต์", `ก่อน ${timeOut}`]].map(([label, time]) => (
                <div key={label} className={`${card} flex items-center gap-3 rounded-2xl px-5 py-4`}>
                  <IconBox Icon={Clock} />
                  <h3 className="text-[17px]/[26px] font-semibold">{label}</h3>
                  <span className="ml-auto text-[15px]/[23px] font-semibold">{time}</span>
                </div>
              ))}
            </div>
          </section>

          {reviews ? <Reviews data={reviews} /> : (
            <section id="reviews" className="flex scroll-mt-6 flex-col gap-4">
              <h2 className={h2}>รีวิวผู้เข้าพัก</h2>
              <p className={`${card} rounded-[20px] p-6 text-[15px]/[24px] text-muted`}>ยังไม่มีรีวิวสำหรับที่พักนี้</p>
            </section>
          )}

          <PriceTrend hotel={hotel} />
        </div>

        <aside className="flex w-full flex-col gap-4 lg:w-[396px]">
          <LocationCard address={hotel.address} position={hotel.position} name={hotel.name} />
          {reviews && (
            <section className={`${card} rounded-[20px] px-6 py-5`}>
              <h2 className="mb-2.5 text-[18px]/[28px] font-bold">ใครเคยเข้าพักที่นี่</h2>
              <dl className="flex flex-col gap-2.5 text-[15px]/[23px]">
                {reviews.travellers.map(([k, v]) => (
                  <div key={k} className="flex justify-between"><dt>{k}</dt><dd className="font-semibold">{v}</dd></div>
                ))}
              </dl>
            </section>
          )}
          <Link href={moreHref} className={`${card} flex h-[52px] items-center justify-between rounded-[14px] px-5 text-[15px]/[23px] font-semibold text-link hover:bg-soft`}>
            {alone ? "ดูที่พักทั้งหมด" : `ดูที่พักทั้งหมด ${inCity.length} แห่งใน${city.name}`}<ChevronRight size={17} />
          </Link>
        </aside>
      </div>

      <section id="nearby" className="wrap flex scroll-mt-6 flex-col gap-[18px] pt-14 pb-[72px]">
        <div className="flex items-center justify-between gap-4">
          <h2 className={h2}>{nearbyTitle}{!alone && `ใน${city.name}`}</h2>
          <Link href={moreHref} className={`flex items-center gap-1 text-[14px]/[22px] whitespace-nowrap ${link}`}>ดูทั้งหมด<ChevronRight size={16} /></Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {nearby.map((h, i) => (
            <Link key={h.id} href={hotelHref(h.id)} onClick={onSelect(nearbyTitle, h, i)} className={`${card} group overflow-hidden rounded-2xl transition-shadow hover:shadow-[0_8px_24px_rgba(16,52,68,.1)]`}>
              <Image src={h.photo} alt={h.name} className="h-[190px] w-full object-cover" />
              <div className="flex flex-col gap-1.5 px-4 pt-3.5 pb-4">
                <h3 className="text-[17px]/[26px] font-bold group-hover:text-link">{h.name}</h3>
                <Stars n={h.stars} size={14} gap={2} />
                <p className="flex items-end justify-between">
                  <span className="text-[13px]/[22px] text-muted">เริ่มต้น {nights} คืน</span>
                  <span className="text-[19px]/[28px] font-bold">{baht(minPrice(h) * units)}</span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <SearchGhost morph={morph} />
    </main>
  );
}

function IconBox({ Icon }: { Icon: typeof Building2 }) {
  return <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-tint text-link"><Icon size={19} /></span>;
}

function SectionLinks({ nearby }: { nearby: string }) {
  const items = [["prices", "ราคา"], ["overview", "ภาพรวม"], ["location", "ที่ตั้ง"], ["amenities", "สิ่งอำนวยความสะดวก"], ["reviews", "รีวิว"], ["trend", "เทรนด์ราคา"], ["nearby", nearby]];
  const [active, setActive] = useState("prices");
  return items.map(([id, label]) => (
    <a key={id} href={`#${id}`} onClick={() => setActive(id)} aria-current={active === id ? "true" : undefined} className={`relative flex items-center ${active === id ? "font-semibold text-link" : "hover:text-link"}`}>
      {label}
      {active === id && <span className="absolute inset-x-0 bottom-0 h-[3px] bg-link" />}
    </a>
  ));
}

function Offers({ hotel, units, stayText }: { hotel: Hotel; units: number; stayText: string }) {
  const [breakfast, setBreakfast] = useState(false);
  const [cancel, setCancel] = useState(false);
  const [open, setOpen] = useState<string[]>([]);
  const list = hotel.offers.filter((o) => (!breakfast || o.breakfast) && (!cancel || o.freeCancel));
  const heads = bestPerProvider(list);
  return (
    <div className="px-4 pt-6 pb-3 md:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5">
        <div>
          <h2 id="prices-title" className={h2}>ราคาจาก {heads.length} เว็บ · {list.length} ข้อเสนอ</h2>
          <p className="text-[14px]/[22px] text-muted">ราคารวม {stayText} รวมภาษีและค่าธรรมเนียมแล้ว</p>
        </div>
        <div className="flex gap-5 text-[14px]/[22px] font-medium">
          <Checkbox label="รวมอาหารเช้า" checked={breakfast} onChange={(e) => setBreakfast(e.target.checked)} />
          <Checkbox label="ยกเลิกฟรี" checked={cancel} onChange={(e) => setCancel(e.target.checked)} />
        </div>
      </div>
      {!list.length && <p className="border-t border-line py-8 text-center text-muted">{hotel.offers.length ? "ไม่มีข้อเสนอที่ตรงกับเงื่อนไขนี้" : "ไม่มีห้องว่างในวันที่เลือก ลองเปลี่ยนวันเข้าพักด้านบน"}</p>}
      {heads.map((head, i) => {
        const rest = list.filter((o) => o.provider === head.provider && o.id !== head.id);
        const shown = open.includes(head.provider);
        return (
          <div key={head.provider} className="border-t border-line">
            <OfferRow hotel={hotel} offer={head} units={units} best={i === 0} />
            {shown && rest.map((o) => <OfferRow key={o.id} hotel={hotel} offer={o} units={units} />)}
            {rest.length > 0 && (
              <button
                type="button"
                aria-expanded={shown}
                onClick={() => setOpen((l) => (shown ? l.filter((x) => x !== head.provider) : [...l, head.provider]))}
                className="flex items-center gap-2.5 pt-1 pb-3.5 text-[14px]/[22px] font-semibold text-link"
              >
                {shown ? "ซ่อนข้อเสนอเพิ่มเติม" : `ดูอีก ${rest.length} ข้อเสนอ`}
                <ChevronDown size={16} className={`transition-transform ${shown ? "rotate-180" : ""}`} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

function OfferRow({ hotel, offer, units, best = false }: { hotel: Hotel; offer: Offer; units: number; best?: boolean }) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-4 md:min-h-[82px] md:grid-cols-[332px_1fr_auto_auto] md:py-0">
      <ProviderLogo id={offer.provider} size={28.9} />
      <div className="max-md:order-3">
        <p className="text-[15px]/[23.3px] font-semibold">{offer.room}</p>
        <Conditions offer={offer} className="text-[13px]/[20.2px]" />
      </div>
      <p className={`text-right text-[20px]/[31px] font-bold tracking-[-0.5px] ${best ? "text-link" : ""}`}>{baht(offer.price * units)}</p>
      <OfferLink hotel={hotel} offer={offer} className={`max-md:order-4 ${best ? btn : "inline-flex items-center justify-center border border-line bg-white font-semibold whitespace-nowrap hover:bg-soft"} h-11 w-[106.6px] gap-2 rounded-[11px] text-[14px]`}>
        {offer.provider === "direct" ? <>จองเลย<ArrowRight size={16} /></> : <>ดูข้อเสนอ<ArrowUpRight size={16} /></>}
      </OfferLink>
    </div>
  );
}

/** เปิดหน้ากำลังพาไปเว็บจองในแท็บใหม่ ผู้ใช้จะได้ไม่เสียหน้าที่เทียบราคาอยู่ ส่วนโรงแรมที่ดีลตรงจองต่อในแท็บเดิม */
export function OfferLink({ hotel, offer, className, children }: { hotel: Hotel; offer: Offer; className: string; children: React.ReactNode }) {
  if (offer.provider === "direct") return <Link href={`/th/book?hotel=${hotel.id}&room=${offer.id.replace("direct-", "")}`} aria-label={`จอง ${offer.room} กับ Go More Hub`} className={className}>{children}</Link>;
  return (
    <Link
      href={`/th/redirect?hotel=${hotel.id}&offer=${offer.id}`}
      target="_blank"
      onClick={() => trackAffiliate("affiliate_click", hotel, offer)}
      onAuxClick={(e) => e.button === 1 && trackAffiliate("affiliate_click", hotel, offer)}
      aria-label={`ดูข้อเสนอ ${offer.room} ที่ ${sourceName(offer.provider)} (เปิดแท็บใหม่)`}
      className={className}
    >
      {children}
    </Link>
  );
}

export function Conditions({ offer, withRoom = false, className = "" }: { offer: Offer; withRoom?: boolean; className?: string }) {
  const good = "font-medium text-positive";
  return (
    <p className={`text-muted ${className}`}>
      {withRoom && `${offer.room} · `}
      <span className={offer.breakfast ? good : ""}>{offer.breakfast ? "รวมอาหารเช้า" : "ไม่รวมอาหารเช้า"}</span>
      {" · "}
      <span className={offer.freeCancel ? good : ""}>{offer.freeCancel ? "ยกเลิกฟรี" : "ไม่มีสิทธิ์ยกเลิกฟรี"}</span>
    </p>
  );
}

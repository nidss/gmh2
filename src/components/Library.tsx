"use client";

import { ChevronRight, Heart, History, MapPin, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import emptyRecent from "@/assets/photos/empty-recent.webp";
import emptySaved from "@/assets/photos/empty-saved.webp";
import emptySearches from "@/assets/photos/empty-searches.webp";
import { baht, bestPerProvider, getHotel, hotelHref, minPrice, type Hotel } from "@/lib/data";
import { getCity, placeText } from "@/lib/places";
import { hotelReviews } from "@/lib/reviews";
import { formatRange } from "@/lib/dates";
import { draftStore, guestText, historyStore, recentStore, savedStore, searchStore } from "@/lib/store";
import { trackSearch } from "@/lib/tracking";
import { ReviewSummary } from "./Reviews";
import { onSelect, useListView } from "./Tracking";
import { btn, card, SaveButton, Stars } from "./ui";

type Tab = "saved" | "recent" | "searches";
const tabs = [
  { id: "saved", label: "ที่บันทึกไว้", Icon: Heart },
  { id: "recent", label: "ดูล่าสุด", Icon: History },
  { id: "searches", label: "ค้นหาล่าสุด", Icon: Search },
] as const;
const copy = {
  saved: { title: "ที่พักที่บันทึก", empty: "ยังไม่ได้บันทึกที่พัก", art: emptySaved },
  recent: { title: "ที่พักที่ดูล่าสุด", empty: "ยังไม่มีที่พักที่ดูล่าสุด", art: emptyRecent },
  searches: { title: "การค้นหาล่าสุด", empty: "ยังไม่มีประวัติการค้นหา", art: emptySearches },
};

/** หน้าที่บันทึก / ดูล่าสุด / ค้นหาล่าสุด ข้อมูลอยู่ในเบราว์เซอร์ของผู้ใช้เท่านั้น */
export function Library({ tab }: { tab: Tab }) {
  const saved = savedStore.use();
  const recent = recentStore.use();
  const searches = historyStore.use();
  searchStore.use(); // ราคาของโรงแรมที่ดีลตรงเปลี่ยนตามวันที่เลือก
  const { title, empty, art } = copy[tab];
  const list = (tab === "saved" ? saved : recent).map(getHotel).filter((h): h is Hotel => Boolean(h));
  const count = tab === "searches" ? searches.length : list.length;
  useListView(title, list, tab !== "searches");
  const clear = () => (tab === "recent" ? recentStore.set([]) : historyStore.set([]));

  return (
    <main className="mx-auto min-h-[708px] w-full max-w-[1440px] px-4 pt-10 pb-16 md:px-8 xl:px-[195px]">
      <nav aria-label="รายการของคุณ" className="no-scrollbar flex h-12 gap-7 overflow-x-auto border-b border-line text-[15px] font-medium whitespace-nowrap">
        {tabs.map(({ id, label, Icon }) => (
          <Link key={id} href={`/th/${id}`} aria-current={id === tab ? "page" : undefined} className={`relative flex items-center gap-[7px] ${id === tab ? "text-link" : "text-muted hover:text-link"}`}>
            <Icon size={17} />{label}
            {id === tab && <span className="absolute inset-x-0 bottom-0 h-[3px] bg-link" />}
          </Link>
        ))}
      </nav>
      <div className={`flex items-end justify-between gap-4 ${tab === "saved" ? "pt-9" : "pt-[26px]"}`}>
        <div>
          <h1 className="text-[28px]/[37px] font-bold">{title}</h1>
          <p className={`text-muted ${tab === "saved" ? "text-[15px]/[25px]" : "text-[14px]/[22px]"}`}>{tab === "saved" || count ? `${count} ${tab === "searches" ? "รายการ" : "ที่พัก"}` : "ผู้เยี่ยมชมในเบราว์เซอร์นี้"}</p>
        </div>
        {tab !== "saved" && count > 0 && <button type="button" onClick={clear} className="text-[14px] font-semibold text-link hover:underline">ล้างประวัติ</button>}
      </div>

      {count === 0 ? (
        <div className="flex flex-col items-center gap-4 pt-[62px]">
          <Image src={art} alt="" width={296} height={148} loading="eager" />
          <p className={`font-bold ${tab === "saved" ? "text-[16px]/[24px]" : "text-[14px]/[24px]"}`}>{empty}</p>
          <Link href="/th" className={`${btn} h-11 rounded-[11px] px-[18px] text-[14px]`}>ค้นหาที่พัก</Link>
        </div>
      ) : tab === "searches" ? (
        <ul className="grid gap-4 pt-7 md:grid-cols-2">
          {searches.map((s) => (
            <li key={JSON.stringify(s)}>
              <Link href={`/th/hotels?city=${s.city}`} onClick={() => { draftStore.set(s); searchStore.set(s); trackSearch("history"); }} className={`${card} flex items-center gap-3.5 rounded-2xl p-3 pr-4 hover:bg-soft`}>
                <span className="grid size-[68px] place-items-center rounded-[10px] bg-tint text-link"><Search size={24} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{getCity(s.city)?.name}</span>
                  <span className="block text-[14px]/[22px] text-muted">{formatRange(s.checkIn, s.checkOut)}<span className="max-md:hidden"> · </span><span className="max-md:block">{guestText(s)}</span></span>
                </span>
                <ChevronRight size={18} className="text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid gap-5 pt-7 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((h, i) => (
            <li key={h.id} onClick={onSelect(title, h, i)} className={`${card} relative flex flex-col overflow-hidden rounded-2xl`}>
              <Link href={hotelHref(h.id)} tabIndex={-1} aria-hidden><Image src={h.photo} alt="" className="h-[190px] w-full object-cover" /></Link>
              <div className="flex flex-1 flex-col px-4 pt-3.5 pb-4">
                <div className="flex flex-wrap items-center gap-x-2">
                  <h2 className="text-[17px]/[26px] font-bold"><Link href={hotelHref(h.id)} className="hover:text-link">{h.name}</Link></h2>
                  <Stars n={h.stars} />
                </div>
                <p className="mt-0.5 flex items-center gap-1.5 text-[14px]/[22px] text-muted"><MapPin size={15} />{placeText(h.city)}</p>
                {hotelReviews[h.id] ? <ReviewSummary data={hotelReviews[h.id]!} href={`${hotelHref(h.id)}#reviews`} className="mt-3" /> : <p className="mt-3 flex h-8 items-center text-[14px]/[22px] text-muted">ยังไม่มีรีวิว</p>}
                <p className="mt-auto pt-3.5"><span className="block border-t border-line pt-3 text-[14px]/[22px] text-muted">{h.offers.length ? <>ต่ำสุด <b className="text-[17px] text-link">{baht(minPrice(h))}</b> จาก {bestPerProvider(h.offers).length} เว็บ</> : "ไม่มีห้องว่างในวันที่เลือก"}</span></p>
              </div>
              <SaveButton id={h.id} name={h.name} className="absolute top-3.5 right-3.5 size-[38px] bg-white shadow-[0_1px_5px_rgba(0,0,0,.067)]" />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

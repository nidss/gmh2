"use client";

import { CalendarDays, ChevronDown, MapPin, Search, UsersRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getCity } from "@/lib/places";
import { formatRange } from "@/lib/dates";
import { commitSearch, draftStore, guestText } from "@/lib/store";
import { trackSearch } from "@/lib/tracking";
import { CityField, DateField, GuestField, Text } from "./SearchFields";
import { btn } from "./ui";

/** แถบค้นหาแนวนอน ใช้หน้าผลค้นหาและบนสุดของหน้าที่พัก (data-part ใช้วัดตำแหน่งตอนเล่น animation) */
export function SearchBar({ enabled = true, compact = false }: { enabled?: boolean; compact?: boolean }) {
  const draft = draftStore.use();
  const router = useRouter();
  const [ask, setAsk] = useState(0);
  const city = getCity(draft.city);
  const dates = formatRange(draft.checkIn, draft.checkOut);
  // จอเล็กในโหมด compact เหลือแค่วัน ผู้เข้าพัก และปุ่ม เพื่อไม่บังเนื้อหาตอนลอยอยู่
  const divider = "hidden h-[45px] w-px shrink-0 bg-line lg:block";
  return (
    <form
      role="search"
      aria-label="ค้นหาที่พัก"
      data-part="panel"
      onSubmit={(e) => {
        e.preventDefault();
        if (!draft.city) return setAsk((n) => n + 1);
        commitSearch();
        trackSearch(compact ? "hotel" : "results");
        router.push(`/th/hotels?city=${draft.city}`);
      }}
      className={`rounded-2xl border border-line bg-white shadow-[0_4px_18px_rgba(25,29,70,.063)] lg:flex lg:h-[82px] lg:items-center lg:py-0 lg:pr-3.5 lg:pl-[15px] ${compact ? "flex items-center gap-1 p-2" : "grid gap-1 p-2"}`}
    >
      <CityField openSignal={ask} enabled={enabled} className={`h-14 lg:flex-[352.9_1_0px] ${compact ? "hidden lg:block" : ""}`} buttonClass="gap-3.5 px-3.5">
        <MapPin size={24} className="text-link" data-part="city-icon" />
        <Text label="เมือง" value={city?.name ?? "อยากไปที่ไหน?"} part="city-text" />
      </CityField>
      <span className={divider} />
      <DateField enabled={enabled} part="dates" className={`h-14 min-w-0 lg:flex-[374.1_1_0px] ${compact ? "max-lg:flex-[1.5]" : ""}`} buttonClass={`lg:gap-3.5 lg:pl-[28.8px] lg:pr-3.5 ${compact ? "gap-2 px-2" : "gap-3.5 px-3.5"}`}>
        <CalendarDays size={24} className={`text-link ${compact ? "max-lg:size-5" : ""}`} data-part="dates-icon" />
        <Text label="เช็กอิน / เช็กเอาต์" value={dates} part="dates-text" className={compact ? "max-lg:[&>span]:text-[12px]" : ""} />
      </DateField>
      <span className={divider} />
      <GuestField enabled={enabled} part="guests" align="right" className={`h-14 min-w-0 lg:flex-[353.9_1_0px] ${compact ? "max-lg:flex-1" : ""}`} buttonClass={`lg:gap-3.5 lg:pl-[28.8px] lg:pr-[30px] ${compact ? "gap-2 px-2" : "gap-3.5 px-3.5"}`}>
        <UsersRound size={24} className={`text-link ${compact ? "max-lg:hidden" : ""}`} data-part="guests-icon" />
        <Text label="ผู้เข้าพักและห้องพัก" value={guestText(draft)} part="guests-text" className={compact ? "max-lg:[&>span]:text-[12px]" : ""} />
        <ChevronDown size={16} className={`ml-auto text-muted ${compact ? "max-lg:hidden" : ""}`} data-part="guests-caret" />
      </GuestField>
      <button data-part="button" aria-label="ค้นหา" className={`${btn} gap-[9px] rounded-[14px] text-[17px] lg:h-[53.8px] lg:w-[135px] ${compact ? "size-12" : "h-[52px]"}`}>
        <Search size={20} />
        <span className={compact ? "max-lg:hidden" : ""}>ค้นหา</span>
      </button>
    </form>
  );
}

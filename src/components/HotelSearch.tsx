"use client";

import { CalendarDays, ChevronDown, Search, UsersRound } from "lucide-react";
import { formatDate } from "@/lib/dates";
import { commitSearch, draftStore, guestText } from "@/lib/store";
import { trackSearch } from "@/lib/tracking";
import { DateField, GuestField, Text } from "./SearchFields";
import { btn, toast } from "./ui";

/** ช่องค้นหาในกล่องสีฟ้าของ section ราคา เป็นปลายทางของ animation จากแถบบนสุด */
export function PriceSearch({ enabled }: { enabled: boolean }) {
  const draft = draftStore.use();
  const field = "h-[60px] rounded-[10px] bg-soft";
  const inner = "gap-3 px-3.5";
  return (
    <form
      role="search"
      aria-label="เปลี่ยนวันเข้าพักและผู้เข้าพัก"
      data-part="panel"
      onSubmit={(e) => {
        e.preventDefault();
        commitSearch();
        trackSearch("hotel");
        toast("อัปเดตราคาแล้ว");
      }}
      className="grid gap-2 rounded-[14px] bg-white p-2 sm:grid-cols-2 lg:grid-cols-[326fr_326fr_348fr_160px]"
    >
      <DateField enabled={enabled} part="checkin" className={field} buttonClass={inner}>
        <CalendarDays size={20} className="text-link" data-part="checkin-icon" />
        <Text small label="เช็กอิน" value={formatDate(draft.checkIn)} part="checkin-text" />
      </DateField>
      <DateField enabled={enabled} pick="out" part="checkout" className={field} buttonClass={inner}>
        <CalendarDays size={20} className="text-link" data-part="checkout-icon" />
        <Text small label="เช็กเอาต์" value={formatDate(draft.checkOut)} part="checkout-text" />
      </DateField>
      <GuestField enabled={enabled} part="guests" className={field} buttonClass={inner}>
        <UsersRound size={20} className="text-link" data-part="guests-icon" />
        <Text small label="ผู้เข้าพักและห้องพัก" value={guestText(draft)} part="guests-text" />
        <ChevronDown size={17} className="ml-auto text-muted" data-part="guests-caret" />
      </GuestField>
      <button data-part="button" className={`${btn} h-[60px] gap-2 rounded-[11px] text-[15px]`}>
        <Search size={17} />
        อัปเดตราคา
      </button>
    </form>
  );
}

"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import bookingLogo from "@/assets/brand/bookingcom.svg";
import { baht, getHotel, offerUrl, providers } from "@/lib/data";
import { formatRange } from "@/lib/dates";
import { guestText, searchStore, stay } from "@/lib/store";
import { trackAffiliate } from "@/lib/tracking";
import { Logo, ProviderLogo } from "./Brand";
import { Conditions } from "./HotelDetail";
import { btn } from "./ui";

const WAIT = 3000;

export function Redirect() {
  const params = useSearchParams();
  const s = searchStore.use();
  const { nights, rooms, units } = stay(s);
  const hotel = getHotel(params.get("hotel"));
  const offer = hotel?.offers.find((o) => o.id === params.get("offer"));
  const from = offer && offer.provider !== "direct" ? providers[offer.provider] : null;
  const url = hotel && from && offerUrl(from, { hotel: hotel.name, checkin: s.checkIn, checkout: s.checkOut, guests: s.guests, rooms: s.rooms });

  // กดลิงก์เองแล้วตัวจับเวลาอาจยังทำงานต่อ นับครั้งเดียว
  const left = useRef(false);
  const leave = () => {
    if (!left.current && hotel && offer) trackAffiliate("affiliate_redirect", hotel, offer);
    left.current = true;
  };
  useEffect(() => {
    if (!url) return;
    const t = setTimeout(() => {
      leave();
      location.assign(url);
    }, WAIT);
    return () => clearTimeout(t);
  }, [url]);

  if (!hotel || !offer || !from)
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 px-4 text-center">
        <Logo />
        <h1 className="text-[24px]/[36px] font-medium">ไม่พบข้อเสนอนี้</h1>
        <Link href="/th" className={`${btn} h-11 rounded-[11px] px-[18px] text-[14px]`}>ค้นหาที่พัก</Link>
      </main>
    );

  const { name } = from;
  return (
    <main className="flex min-h-screen flex-col items-center px-4 pt-24 pb-16 md:pt-[180px]">
      <div className="flex items-center gap-4 md:gap-9">
        <Logo className="max-md:h-auto max-md:w-[110px]" />
        <span aria-hidden className="relative h-8 w-[120px] shrink md:w-[200px]">
          <span className="absolute inset-x-0 top-3.5 h-1 rounded-sm bg-tint" />
          <span className="absolute top-3.5 left-0 h-1 animate-[redirect-fill_1.6s_ease-in-out_infinite_alternate] rounded-sm bg-primary max-md:hidden" />
          <span className="absolute left-0 grid size-8 animate-[redirect-dot_1.6s_ease-in-out_infinite_alternate] place-items-center rounded-full bg-primary text-white max-md:left-1/2 max-md:-translate-x-1/2 max-md:animate-none"><ArrowRight size={18} /></span>
        </span>
        <span className="max-md:w-[110px] max-md:[&>img]:h-auto! max-md:[&>img]:max-w-full">
          {offer.provider === "booking" ? <Image src={bookingLogo} alt="Booking.com" loading="eager" /> : <ProviderLogo id={offer.provider} size={42} />}
        </span>
      </div>
      <h1 role="status" className="mt-10 text-center text-[24px]/[42px] font-medium">กำลังพาคุณไปที่ {name}</h1>
      <div className="mt-10 w-full max-w-[560px] rounded-2xl border border-line">
        <div className="flex gap-[18px] p-[15px]">
          <Image src={hotel.photo} alt="" loading="eager" className="h-28 w-24 shrink-0 rounded-[10px] object-cover sm:w-32" />
          <div className="text-[14px]/[22px]">
            <p className="text-[19px]/[28px] font-bold">{hotel.name}</p>
            <p className="mt-1">{formatRange(s.checkIn, s.checkOut)} · {guestText(s)}</p>
            <p className="mt-0.5 font-medium">{offer.room}</p>
            <Conditions offer={offer} className="mt-0.5" />
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-line px-[17px] py-3.5">
          <div>
            <p className="text-[14px]/[22px] font-medium">รวม {nights} คืน {rooms} ห้อง</p>
            <p className="text-[13px]/[20px] text-muted">รวมภาษีและค่าธรรมเนียมแล้ว</p>
          </div>
          <p className="text-[24px]/[34px] font-bold">{baht(offer.price * units)}</p>
        </div>
      </div>
      <p className="pt-3.5 text-center text-[14px]/[22px] text-muted">ราคาบน {name} อาจเปลี่ยนแปลง โปรดตรวจสอบอีกครั้งก่อนจอง</p>
      <p className="pt-2.5 text-center text-[14px]/[22px] text-muted">หากรอนานแล้วยังไม่ไป <a href={url!} onClick={leave} className="text-link underline underline-offset-2">คลิกที่นี่</a></p>
    </main>
  );
}

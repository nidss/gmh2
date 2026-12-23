"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { defaultHotels, getHotel } from "@/lib/data";
import { useTitle } from "@/lib/title";
import { HotelDetail } from "./HotelDetail";
import { btn } from "./ui";

const missing = "ไม่พบที่พักนี้";

/** รับแค่ id ข้ามจาก server แล้วหาข้อมูลฝั่ง client เพื่อไม่ต้องฝังข้อมูลที่พักซ้ำใน HTML */
export function HotelPage({ id, pageTitle }: { id: string; pageTitle?: string }) {
  const hotel = getHotel(id);
  useTitle(hotel?.name ?? missing, pageTitle ?? defaultHotels.find((h) => h.id === id)?.name ?? "");
  if (hotel) return <HotelDetail hotel={hotel} />;
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-5 px-4 text-center">
      <h1 className="text-[24px]/[36px] font-bold">{missing}</h1>
      <p className="text-muted">ที่พักนี้อาจถูกปิดการแสดงผลหรือลบไปแล้ว</p>
      <Link href="/th/hotels?all=1" className={`${btn} h-11 rounded-[11px] px-[18px] text-[14px]`}>ดูที่พักทั้งหมด</Link>
    </main>
  );
}

/** ที่พักที่เพิ่มจากหลังบ้าน อ่าน id จาก query */
export function HotelView({ pageTitle }: { pageTitle: string }) {
  return <HotelPage id={useSearchParams().get("id") ?? ""} pageTitle={pageTitle} />;
}

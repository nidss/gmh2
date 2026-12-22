"use client";

import { getHotel } from "@/lib/data";
import { HotelDetail } from "./HotelDetail";

/** รับแค่ id ข้ามจาก server แล้วหาข้อมูลฝั่ง client เพื่อไม่ต้องฝังข้อมูลที่พักซ้ำใน HTML */
export function HotelPage({ id }: { id: string }) {
  return <HotelDetail hotel={getHotel(id)!} />;
}

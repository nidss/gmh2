"use client";

import { MapPin, Minus, Plus } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import map from "@/assets/photos/map-hotel.webp";
import { link } from "./ui";

export function LocationCard({ address, hasMap }: { address: string; hasMap?: boolean }) {
  const [zoom, setZoom] = useState(1);
  const key = "grid h-11 w-11 place-items-center hover:bg-soft disabled:opacity-40";
  return (
    <section id="location" className="flex scroll-mt-6 flex-col gap-3.5 rounded-[20px] border border-line bg-white px-6 py-5">
      <h2 className="text-[18px]/[28px] font-bold">ที่ตั้ง</h2>
      {hasMap && (
        <div className="relative h-[280px] overflow-hidden rounded-2xl">
          {/* รูปแผนที่มีหมุดอยู่กลางภาพ จึงซูมจากจุดกึ่งกลาง */}
          <Image src={map} alt="แผนที่ตำแหน่งโรงแรมม่านฟ้าริมอ่าว ใกล้ชายหาดพัทยากลาง" className="size-full object-cover transition-transform" style={{ transform: `scale(${zoom})` }} />
          <div className="absolute top-2.5 right-2.5 overflow-hidden rounded border border-line bg-white">
            <button type="button" aria-label="ซูมเข้า" disabled={zoom >= 2.5} onClick={() => setZoom((z) => z + 0.5)} className={`${key} border-b border-line`}><Plus size={24} /></button>
            <button type="button" aria-label="ซูมออก" disabled={zoom <= 1} onClick={() => setZoom((z) => z - 0.5)} className={key}><Minus size={24} /></button>
          </div>
          <span className="absolute right-0 bottom-0 bg-white px-1.5 text-[11px]/[16.5px]">OpenFreeMap © OpenMapTiles Data from OpenStreetMap</span>
        </div>
      )}
      <p className="flex items-center gap-2 text-[15px]/[23px]"><MapPin size={17} className="text-muted" />{address}</p>
      {!hasMap && (
        <a href="https://www.openstreetmap.org/#map=14/12.905/100.875" target="_blank" rel="noreferrer" className={`text-[14px]/[22px] ${link}`}>เปิดแผนที่พัทยาใน OpenStreetMap</a>
      )}
    </section>
  );
}

"use client";

import { MapPin } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const HotelMap = dynamic(() => import("./HotelMap"), { ssr: false });

export function LocationCard({ name, address, position }: { name: string; address: string; position: { lat: number; lng: number } }) {
  const frame = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  // โค้ดแผนที่ใหญ่ โหลดเมื่อผู้ใช้เลื่อนมาใกล้เท่านั้น
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setNear(true);
      io.disconnect();
    }, { rootMargin: "600px" });
    io.observe(frame.current!);
    return () => io.disconnect();
  }, []);

  return (
    <section id="location" className="flex scroll-mt-6 flex-col gap-3.5 rounded-[20px] border border-line bg-white px-6 py-5">
      <h2 className="text-[18px]/[28px] font-bold">ที่ตั้ง</h2>
      <div ref={frame} className="relative h-[280px] overflow-hidden rounded-2xl bg-soft">
        {near && <HotelMap key={name} name={name} position={position} />}
      </div>
      <p className="flex items-center gap-2 text-[15px]/[23px]"><MapPin size={17} className="text-muted" />{address}</p>
    </section>
  );
}

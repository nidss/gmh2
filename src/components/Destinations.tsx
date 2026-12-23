"use client";

import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cities, countries, getCountry, moreCities, popularCities, type City, type Country } from "@/lib/places";
import { CityCards } from "./Home";
import { card, Crumbs, link } from "./ui";

const num = (n: number) => n.toLocaleString("en-US");
const h2 = "text-[24px]/[34px] font-bold";

/** หน้าจุดหมาย: เมืองยอดนิยม 2 แถว เมืองน่าสนใจแบบเล็ก แล้วต่อด้วยรายชื่อประเทศ */
export function Destinations() {
  return (
    <div className="flex flex-col gap-14 pt-8">
      <section>
        <h1 className="pb-5 text-[28px]/[37px] font-bold">จุดหมายยอดนิยม</h1>
        <CityCards cities={popularCities} />
      </section>
      <section>
        <h2 className={`${h2} pb-5`}>จุดหมายน่าสนใจ</h2>
        <CityTiles cities={moreCities} />
      </section>
      <section>
        <h2 className={`${h2} pb-3`}>ประเทศ</h2>
        <ul className="grid grid-cols-2 gap-x-6 md:grid-cols-3 lg:grid-cols-5">
          {countries.map((c) => (
            <li key={c.id}>
              <Link href={`/th/hotels?country=${c.id}`} className="flex min-h-[46px] items-center justify-between gap-3 border-b border-line py-2 text-[15px]/[22px] hover:text-link">
                {c.name}<span className="text-[14px] text-muted">{num(c.count)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function CityTiles({ cities }: { cities: City[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {cities.map((c) => (
        <Link key={c.id} href={`/th/hotels?city=${c.id}`} className={`${card} group flex items-center gap-4 rounded-2xl p-3 transition-shadow hover:shadow-[0_8px_24px_rgba(16,52,68,.08)]`}>
          <Image src={c.photo} alt="" className="h-20 w-28 shrink-0 rounded-[10px] object-cover" />
          <span className="min-w-0">
            <span className="block text-[17px]/[26px] font-semibold group-hover:text-link">{c.name}</span>
            <span className="block text-[14px]/[22px] text-muted">{getCountry(c.country)!.name} · {num(c.count)} ที่พัก</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

export function CountryPage({ country }: { country: Country }) {
  const list = cities.filter((c) => c.country === country.id);
  return (
    <>
      <Crumbs gap={10} className="pt-[21px] pb-3" items={[{ label: "จุดหมาย", href: "/th/hotels" }, { label: country.name }]} />
      <h1 className="text-[28px]/[37px] font-bold">{country.name}</h1>
      <p className="pb-5 text-[15px]/[25px] text-muted">{num(country.count)} ที่พัก</p>
      {list.length ? <CityTiles cities={list} /> : <p className={`${card} rounded-2xl p-6 text-[15px]/[24px] text-muted`}>ข้อมูลตัวอย่างในเวอร์ชันนี้ยังไม่มีเมืองใน{country.name}</p>}
      <Link href="/th/hotels" className={`mt-6 inline-flex items-center gap-1 text-[14px]/[22px] ${link}`}>ดูจุดหมายทั้งหมด<ChevronRight size={16} /></Link>
    </>
  );
}

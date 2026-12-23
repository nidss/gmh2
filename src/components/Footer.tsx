"use client";

import Link from "next/link";
import { popularCities } from "@/lib/places";
import { Logo } from "./Brand";
import { toast } from "./ui";

export function FooterBar() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex min-h-[74px] max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-4 text-[14px]/[21.7px] text-muted md:px-8 xl:px-20">
        <div className="flex gap-[18px]">
          <span>© 2026 Go More Hub</span>
          <button type="button" className="hover:text-link" onClick={() => toast("ส่วนผู้ดูแลยังไม่เปิดใช้งานในเวอร์ชันนี้")}>Admin</button>
        </div>
        <span>ราคาที่แสดงใช้สำหรับทดสอบเท่านั้น</span>
      </div>
    </footer>
  );
}

const columns = [
  { title: "จุดหมาย", links: popularCities.slice(0, 6).map((c) => [c.name, `/th/hotels?city=${c.id}`]) },
  { title: "การใช้งานของคุณ", links: [["ที่บันทึก", "/th/saved"], ["ดูล่าสุด", "/th/recent"], ["ค้นหาล่าสุด", "/th/searches"]] },
  {
    title: "ช่วยเหลือ",
    links: [
      ["เทียบราคาอย่างไร", "/th#how"],
      ["คำถามที่พบบ่อย", "/th#faq"],
      ["นโยบายความเป็นส่วนตัว", "/th/privacy-policy"],
      ["ข้อตกลงการใช้งาน", "/th/terms-of-service"],
    ],
  },
];

export function FooterLinks() {
  return (
    <div className="border-t border-line bg-white">
      <div className="wrap flex flex-wrap justify-between gap-x-10 gap-y-8 pt-12 pb-11">
        <div className="flex w-full flex-col gap-2 lg:w-[360px]">
          <Logo width={159.4} className="self-start" />
          <p className="max-w-[330px] text-[14px]/[22px] text-muted">
            เทียบราคาที่พักจากหลายเว็บในที่เดียว<br />จองและจ่ายเงินกับเว็บที่คุณเลือก
          </p>
        </div>
        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title} className="flex flex-col gap-2.5">
            <h2 className="text-[15px]/[24px] font-semibold">{c.title}</h2>
            {c.links.map(([label, href]) => (
              <Link key={href} href={href} className="text-[14px]/[22px] text-muted hover:text-link">{label}</Link>
            ))}
          </nav>
        ))}
      </div>
    </div>
  );
}

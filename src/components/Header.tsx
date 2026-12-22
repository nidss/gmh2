"use client";

import { ArrowLeftRight, BedDouble, Heart, History, Moon, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Brand";
import { openLogin } from "./LoginDialog";
import { btn, toast } from "./ui";

const nav = [
  { href: "/th", label: "ค้นหาที่พัก", Icon: BedDouble },
  { href: "/th/saved", label: "ที่บันทึก", Icon: Heart },
  { href: "/th/recent", label: "ประวัติ", Icon: History },
];

const soon = (what: string) => () => toast(`${what}ยังไม่เปิดใช้งานในเวอร์ชันนี้`);

export function Header() {
  const path = usePathname().replace(/\/$/, "");
  const active = path === "/th/saved" ? "/th/saved" : path === "/th/recent" || path === "/th/searches" ? "/th/recent" : "/th";
  const icon = "hidden size-11 place-items-center rounded-full text-muted hover:bg-soft lg:grid";
  const word = "hidden h-11 px-2 text-[14px] font-semibold hover:text-link lg:block";
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center px-4 md:h-[79px] md:flex-nowrap md:px-8 xl:pl-[78px] xl:pr-20">
        <Link href="/th" className="my-3 shrink-0 md:my-0">
          <Logo className="h-9 w-auto md:h-[50px]" />
        </Link>
        <nav aria-label="เมนูหลัก" className="order-3 flex w-full justify-between gap-5 md:order-none md:ml-[43px] md:w-auto md:justify-start xl:gap-[28.8px]">
          {nav.map(({ href, label, Icon }) => {
            const on = href === active;
            return (
              <Link
                key={href}
                href={href}
                aria-current={on ? "page" : undefined}
                className={`relative flex h-12 items-center gap-[9px] whitespace-nowrap text-[15px] md:h-[79px] md:text-[16px] ${on ? "font-semibold text-link" : "text-muted hover:text-link"}`}
              >
                <Icon size={20} />
                {label}
                {on && <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-[3px] bg-link" />}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-[5px]">
          <button type="button" className={icon} aria-label="เปรียบเทียบที่พัก" onClick={soon("เปรียบเทียบที่พัก")}><ArrowLeftRight size={18} /></button>
          <button type="button" className={icon} aria-label="โหมดมืด" onClick={soon("โหมดมืด")}><Moon size={18} /></button>
          <button type="button" className={word} aria-label="สกุลเงิน THB" onClick={soon("เปลี่ยนสกุลเงิน")}>THB</button>
          <button type="button" className={word} aria-label="ภาษา EN" onClick={soon("ภาษาอังกฤษ")}>EN</button>
          <button type="button" onClick={() => openLogin()} className={`${btn} h-10 gap-[9px] rounded-xl px-3 text-[14px] md:h-11 md:px-[23px] lg:ml-1`}>
            <UserRound size={20} />
            เข้าสู่ระบบ
          </button>
        </div>
      </div>
    </header>
  );
}

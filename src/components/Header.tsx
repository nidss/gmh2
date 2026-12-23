"use client";

import { ArrowLeftRight, Check, Globe, Moon, UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import cn from "@/assets/flags/cn.svg";
import th from "@/assets/flags/th.svg";
import us from "@/assets/flags/us.svg";
import { accountStore } from "@/lib/account";
import { content } from "@/lib/content";
import { track } from "@/lib/tracking";
import { AccountMenu } from "./AccountMenu";
import { Logo } from "./Brand";
import { openLogin } from "./LoginDialog";
import { useDismiss } from "./SearchFields";
import { btn, toast } from "./ui";

const soon = (what: string) => () => toast(`${what}ยังไม่เปิดใช้งานในเวอร์ชันนี้`);

// name คือชื่อในภาษานั้นเอง ส่วนธงใช้ไฟล์ภาพเพราะ Windows ไม่แสดง emoji ธง (flag-icons, MIT)
const languages = [
  { id: "th", name: "ภาษาไทย", thai: "ภาษาไทย", flag: th },
  { id: "en", name: "English", thai: "ภาษาอังกฤษ", flag: us },
  { id: "zh-Hans", name: "简体中文", thai: "ภาษาจีน", flag: cn },
];
// เว็บมีเนื้อหาภาษาไทยเท่านั้น เมื่อมีคำแปลแล้วค่อยอ่านจาก path เช่น /en
const current = "th";

function LanguageMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);
  const pick = (id: string, thai: string) => {
    close();
    ref.current?.querySelector("button")?.focus();
    if (id === current) return;
    track("change_language", { language: id });
    soon(thai)();
  };
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label="เปลี่ยนภาษา" aria-expanded={open} aria-controls="language-list" onClick={() => setOpen(!open)} className={`grid size-11 place-items-center rounded-full hover:bg-soft ${open ? "bg-soft text-link" : "text-muted"}`}>
        <Globe size={20} />
      </button>
      {open && (
        <ul id="language-list" aria-label="ภาษา" className="absolute top-[calc(100%+8px)] right-0 z-50 w-52 animate-[pop-in_.15s_ease-out] rounded-2xl border border-line bg-white p-2 shadow-[0_16px_38px_rgba(16,52,68,.18)]">
          {languages.filter((l) => l.id === current || content.languages.some((x) => x.id === l.id && x.on)).map(({ id, name, thai, flag }) => (
            <li key={id}>
              <button type="button" aria-current={id === current ? "true" : undefined} onClick={() => pick(id, thai)} className={`flex h-11 w-full items-center gap-3 rounded-[10px] px-3 text-[15px] hover:bg-soft ${id === current ? "font-semibold text-link" : ""}`}>
                <Image src={flag} alt="" width={24} height={18} className="shrink-0 rounded-[3px] ring-1 ring-black/10" />
                <span lang={id}>{name}</span>
                {id === current && <Check size={17} className="ml-auto" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Header() {
  const account = accountStore.use();
  const icon = "hidden size-11 place-items-center rounded-full text-muted hover:bg-soft lg:grid";
  const word = "hidden h-11 px-2 text-[14px] font-semibold hover:text-link lg:block";
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-[1440px] items-center px-4 md:h-[79px] md:px-8 xl:pl-[78px] xl:pr-20">
        <Link href="/th" className="my-3 shrink-0 md:my-0">
          <Logo className="h-9 w-auto md:h-[50px]" />
        </Link>
        <div className="ml-auto flex items-center gap-[5px]">
          <button type="button" className={icon} aria-label="เปรียบเทียบที่พัก" onClick={soon("เปรียบเทียบที่พัก")}><ArrowLeftRight size={18} /></button>
          <button type="button" className={icon} aria-label="โหมดมืด" onClick={soon("โหมดมืด")}><Moon size={18} /></button>
          <button type="button" className={word} aria-label="สกุลเงิน THB" onClick={soon("เปลี่ยนสกุลเงิน")}>THB</button>
          <LanguageMenu />
          {account ? <AccountMenu account={account} /> : (
            <button type="button" onClick={() => openLogin()} className={`${btn} h-10 gap-[9px] rounded-xl px-3 text-[14px] md:h-11 md:px-[23px] lg:ml-1`}>
              <UserRound size={20} />
              เข้าสู่ระบบ
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

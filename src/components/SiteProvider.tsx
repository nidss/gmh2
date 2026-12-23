"use client";

import { Fragment, type ReactNode } from "react";
import { content } from "@/lib/content";
import { applySite, site } from "@/lib/settings";
import { Logo } from "./Brand";

/** ใส่ค่าที่ตั้งจากหลังบ้านก่อนวาดหน้าเว็บ ค่าเปลี่ยนเมื่อไร key เปลี่ยน ทุกส่วนจึงวาดใหม่จากค่าล่าสุด */
export function SiteProvider({ children }: { children: ReactNode }) {
  const version = applySite(site.store.use());
  if (content.general.closed)
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 px-4 text-center">
        <Logo />
        <h1 className="text-[24px]/[36px] font-bold">ปิดปรับปรุงชั่วคราว</h1>
        <p className="max-w-[420px] whitespace-pre-line text-muted">{content.general.closedText}</p>
      </main>
    );
  return <Fragment key={version}>{children}</Fragment>;
}

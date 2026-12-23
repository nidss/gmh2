"use client";

import { Fragment, type ReactNode } from "react";
import { content } from "@/lib/content";
import { bookingStore, direct, directOffers, liveDeal, setDirect } from "@/lib/direct";
import { applySite, site } from "@/lib/settings";
import { searchStore } from "@/lib/store";
import { useUploads } from "@/lib/uploads";
import { Logo } from "./Brand";

/** ใส่ค่าที่ตั้งจากหลังบ้านก่อนวาดหน้าเว็บ ค่าเปลี่ยนเมื่อไร key เปลี่ยน ทุกส่วนจึงวาดใหม่จากค่าล่าสุด */
export function SiteProvider({ children }: { children: ReactNode }) {
  useUploads();
  const over = direct.store.use();
  // วันเข้าพักและการจองเปลี่ยนแค่ราคา ไม่ต้องวาดทั้งหน้าใหม่ จึงไม่อยู่ใน key
  setDirect({ deals: direct.merge(over).deals, list: bookingStore.use() ?? [], search: searchStore.use() });
  const version = applySite(site.store.use(), { key: JSON.stringify(over), has: (id) => Boolean(liveDeal(id)), offers: directOffers });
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

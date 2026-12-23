"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, type MouseEvent } from "react";
import { bestPerProvider, type Hotel } from "@/lib/data";
import { consentStore, itemOf, startTracking, track } from "@/lib/tracking";

/** รอให้ชื่อหน้าบนแท็บเปลี่ยนก่อน ไม่งั้น page_view จะได้ชื่อของหน้าที่แล้ว */
const TITLE_WAIT = 300;
let sent = "";

function PageViews() {
  const url = `${usePathname()}?${useSearchParams()}`;
  const consent = consentStore.use();
  useEffect(() => startTracking(), [consent]);
  useEffect(() => {
    // ค่าจากหลังบ้านเปลี่ยนแล้วทั้งหน้าถูกวาดใหม่ แต่ยังเป็นหน้าเดิม ไม่นับซ้ำ
    if (sent === url) return;
    const t = setTimeout(() => {
      sent = url;
      track("page_view", { page_title: document.title, page_location: location.href });
    }, TITLE_WAIT);
    return () => clearTimeout(t);
  }, [url]);
  return null;
}

/** นับการเปิดหน้าและเริ่ม GTM เมื่อยินยอม ใส่เฉพาะหน้าเว็บ ไม่ใส่ในหลังบ้านและหน้าโรงแรม */
export const Tracking = () => <Suspense><PageViews /></Suspense>;

/** ส่ง view_item_list เมื่อรายการที่พักเปลี่ยน รอครู่หนึ่งเพื่อไม่ส่งทุกตัวอักษรที่พิมพ์ในช่องราคา */
export function useListView(name: string, hotels: Hotel[], on = true) {
  const key = on ? hotels.map((h) => h.id).join() : "";
  useEffect(() => {
    if (!key) return;
    const t = setTimeout(() => track("view_item_list", { list: name }, { item_list_name: name, items: hotels.slice(0, 20).map((h, index) => itemOf(h, bestPerProvider(h.offers)[0], { index, item_list_name: name })) }), 500);
    return () => clearTimeout(t);
  }, [name, key]);
}

/** ใส่ที่กล่องของที่พัก นับเฉพาะลิงก์ที่ไปหน้าที่พัก ไม่นับลิงก์ไปเว็บจองหรือปุ่มหัวใจ */
export const onSelect = (list: string, h: Hotel, index: number) => (e: MouseEvent) => {
  const href = (e.target as Element).closest("a")?.getAttribute("href");
  if (href?.includes("/hotels/")) track("select_item", { list }, { item_list_name: list, items: [itemOf(h, bestPerProvider(h.offers)[0], { index, item_list_name: list })] });
};

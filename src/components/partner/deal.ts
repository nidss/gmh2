"use client";

import { direct, type Deal } from "@/lib/direct";
import { useDraft } from "../admin/ui";

/** แก้สัญญาของโรงแรมที่กำลังเข้าอยู่ ใช้แถบบันทึกแบบเดียวกับหลังบ้าน */
export function useDeal(id: string, what: string) {
  const d = useDraft(direct, ["deals"], what);
  const deal = d.value.deals.find((x) => x.id === id)!;
  return { draft: d, deal, set: (patch: Partial<Deal>) => d.set({ deals: d.value.deals.map((x) => (x.id === id ? { ...x, ...patch } : x)) }) };
}

/** บันทึกทันที ใช้กับปุ่มที่เปลี่ยนสถานะ */
export const saveDeal = (id: string, patch: Partial<Deal>) => direct.save({ deals: direct.merge(direct.store.get()).deals.map((d) => (d.id === id ? { ...d, ...patch } : d)) });

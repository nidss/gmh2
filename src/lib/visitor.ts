"use client";

import { useEffect } from "react";
import { createStore } from "./store";

const DAY = 86_400_000;

/** ประเทศของผู้ใช้ picked = ผู้ใช้เลือกเอง ไม่ต้องถามจาก IP อีก */
const store = createStore<{ id: string; at: number; picked?: boolean } | null>("gmh.country", null);

// ใช้เมื่อถามจาก IP ไม่ได้ เช่น โดนตัวบล็อกโฆษณากั้น
const zones: Record<string, string> = {
  "Asia/Bangkok": "th", "Asia/Tokyo": "jp", "Asia/Seoul": "kr", "Asia/Singapore": "sg", "Asia/Hong_Kong": "hk",
  "Asia/Jakarta": "id", "Asia/Makassar": "id", "Europe/Paris": "fr", "Europe/London": "gb",
};

let asking = false;
async function detect() {
  const saved = store.get();
  if (asking || saved?.picked || (saved && Date.now() - saved.at < DAY)) return;
  asking = true;
  try {
    // เว็บเป็น static ไม่มี server ของเราที่เห็น IP จึงถามบริการนี้แทน ถ้ามี server แล้วให้อ่านจาก header ของ CDN
    const r = await fetch("https://api.country.is/", { credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(4000) });
    const { country } = (await r.json()) as { country?: string };
    if (!r.ok || !/^[A-Z]{2}$/.test(country ?? "")) throw new Error("no country");
    if (!store.get()?.picked) store.set({ id: country!.toLowerCase(), at: Date.now() });
  } catch {
    const id = zones[Intl.DateTimeFormat().resolvedOptions().timeZone];
    // at: 0 คือให้ลองถามใหม่ครั้งหน้า
    if (id && !store.get()) store.set({ id, at: 0 });
  } finally {
    asking = false;
  }
}

/** รหัสประเทศของผู้ใช้ เป็น th จนกว่าจะรู้ */
export function useVisitorCountry() {
  const visit = store.use();
  useEffect(() => void detect(), []);
  return visit?.id ?? "th";
}
export const pickCountry = (id: string) => store.set({ id, at: Date.now(), picked: true });

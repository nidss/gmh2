"use client";

import { useSyncExternalStore } from "react";
import { addDays, nightsBetween, todayIso } from "./dates";

/** store เล็ก ๆ ที่จำค่าไว้ใน localStorage และให้ทุก component เห็นค่าเดียวกัน sync = เปลี่ยนตามเมื่อแท็บอื่นแก้ค่า */
export function createStore<T>(key: string, initial: T, revive: (v: T) => T = (v) => v, sync = false) {
  let value = initial;
  let loaded = false;
  const listeners = new Set<() => void>();
  const read = () => {
    if (!loaded) {
      loaded = true;
      try {
        const raw = localStorage.getItem(key);
        value = revive(raw ? (JSON.parse(raw) as T) : initial);
      } catch {
        // เบราว์เซอร์ปิด storage หรือข้อมูลเสีย ใช้ค่าเริ่มต้นแทน
      }
    }
    return value;
  };
  const onOtherTab = (e: StorageEvent) => {
    if (e.key !== key && e.key !== null) return;
    loaded = false;
    value = initial;
    listeners.forEach((l) => l());
  };
  return {
    get: read,
    set(next: T | ((v: T) => T)) {
      value = typeof next === "function" ? (next as (v: T) => T)(read()) : next;
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // เก็บไม่ได้ก็ยังใช้ค่าในหน่วยความจำต่อได้
      }
      listeners.forEach((l) => l());
    },
    use(): T {
      return useSyncExternalStore(
        (l) => {
          if (sync && !listeners.size) window.addEventListener("storage", onOtherTab);
          listeners.add(l);
          return () => {
            listeners.delete(l);
            if (sync && !listeners.size) window.removeEventListener("storage", onOtherTab);
          };
        },
        read,
        () => initial,
      );
    },
  };
}

export type Search = { city: string | null; checkIn: string; checkOut: string; guests: number; rooms: number };
export const defaultSearch: Search = { city: null, checkIn: "2027-02-28", checkOut: "2027-03-01", guests: 2, rooms: 1 };

const freshDates = (s: Search): Search =>
  s.checkIn >= todayIso() && s.checkOut > s.checkIn
    ? s
    : { ...s, checkIn: addDays(todayIso(), 1), checkOut: addDays(todayIso(), 2) };

/** ค่าที่กำลังกรอกในช่องค้นหา */
export const draftStore = createStore<Search>("gmh.draft", defaultSearch, freshDates);
/** ค่าที่กดค้นหาหรืออัปเดตราคาแล้ว ราคาบนหน้าคิดจากค่านี้ */
export const searchStore = createStore<Search>("gmh.search", defaultSearch, freshDates);
export const savedStore = createStore<string[]>("gmh.saved", []);
export const recentStore = createStore<string[]>("gmh.recent", []);
export const historyStore = createStore<Search[]>("gmh.searches", []);

export const stay = (s: Search) => {
  const nights = nightsBetween(s.checkIn, s.checkOut);
  return { nights, rooms: s.rooms, units: nights * s.rooms };
};
export const guestText = (s: Pick<Search, "guests" | "rooms">) => `${s.guests} คน · ${s.rooms} ห้อง`;

export function commitSearch() {
  const s = draftStore.get();
  searchStore.set(s);
  if (s.city)
    historyStore.set((list) => [s, ...list.filter((x) => JSON.stringify(x) !== JSON.stringify(s))].slice(0, 10));
}

export const toggleSaved = (id: string) =>
  savedStore.set((l) => (l.includes(id) ? l.filter((x) => x !== id) : [id, ...l]));
export const addRecent = (id: string) => recentStore.set((l) => [id, ...l.filter((x) => x !== id)].slice(0, 12));

const noop = () => () => {};
/** false ตอนสร้างหน้าแบบ static และเป็น true เมื่ออยู่ในเบราว์เซอร์แล้ว */
export const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

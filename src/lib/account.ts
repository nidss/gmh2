"use client";

import { addDays, todayIso } from "./dates";
import { createStore, historyStore, recentStore, savedStore } from "./store";

/** password = บัญชีนี้มีรหัสผ่านแล้ว คนที่เข้าด้วย Google, Facebook, Apple หรือ LINE จะยังไม่มี */
export type Account = { name: string; email: string; via: string; password: boolean };

/** ผู้ใช้ที่เข้าสู่ระบบอยู่ เก็บในเบราว์เซอร์นี้เท่านั้น และไม่เคยเก็บรหัสผ่าน */
export const accountStore = createStore<Account | null>("gmh.user", null, undefined, true);
const filledStore = createStore("gmh.filled", false);

/** เข้าสู่ระบบแล้วได้รายการที่เก็บไว้ในบัญชีกลับมา เติมครั้งเดียวและเฉพาะรายการที่ยังว่าง บัญชีใหม่เริ่มจากว่าง */
export function signIn(account: Account, isNew = false) {
  accountStore.set(account);
  if (isNew || filledStore.get()) return;
  filledStore.set(true);
  if (!savedStore.get().length) savedStore.set(["hotel-1", "hotel-7", "hotel-2", "hotel-8"]);
  if (!recentStore.get().length) recentStore.set(["hotel-3", "hotel-1", "hotel-7", "hotel-6", "hotel-9", "hotel-10"]);
  if (!historyStore.get().length) {
    const trip = (city: string, from: number, nights: number, guests: number, rooms: number) => ({
      city, checkIn: addDays(todayIso(), from), checkOut: addDays(todayIso(), from + nights), guests, rooms,
    });
    historyStore.set([trip("phuket", 21, 3, 2, 1), trip("pattaya", 9, 1, 2, 1), trip("tokyo", 60, 5, 4, 2), trip("chiang-mai", 35, 2, 2, 1)]);
  }
}

export const signOut = () => accountStore.set(null);

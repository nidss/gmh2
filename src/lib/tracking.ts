"use client";

import { sourceName, type Hotel, type Offer } from "./data";
import { getCity } from "./places";
import { createStore, searchStore, stay } from "./store";

// ทุก event ของหน้าเว็บส่งผ่าน track() เข้า window.dataLayer แล้ว GTM ส่งต่อไป GA4, Google Ads, Meta, TikTok และ LINE
// ยังไม่ยินยอมคุกกี้: ไม่โหลด GTM และไม่ส่งอะไรออกจากเบราว์เซอร์ รายชื่อ event ทั้งหมดอยู่ใน docs/tracking.md

const YEAR = 365 * 86_400_000;
const gtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim() ?? "";

export type Consent = { analytics: boolean; ads: boolean; at: number };
/** คำตอบเรื่องคุกกี้ null = ยังไม่ตอบ หรือตอบไว้เกิน 1 ปีแล้วต้องถามใหม่ */
export const consentStore = createStore<Consent | null>("gmh.consent", null, (c) => (c && Date.now() - c.at < YEAR ? c : null), true);

type Value = string | number | undefined;
type Item = Record<string, Value>;
export type Ecommerce = { value?: number; items: Item[]; transaction_id?: string; payment_type?: string; item_list_name?: string };
type Entry = { event: string; params: Record<string, Value>; ecommerce?: Ecommerce & { currency: string } };

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const layer = () => (window.dataLayer ??= []);
// Google อ่านคำสั่ง consent จาก arguments เท่านั้น ส่งเป็น array แล้วไม่ทำงาน
const gtag: (...args: unknown[]) => void = function () {
  layer().push(arguments);
};
const page = () => location.pathname + location.search;
const allowed = () => {
  const c = consentStore.get();
  return Boolean(c && (c.analytics || c.ads));
};

let started = false;
/** event ของหน้าที่เปิดอยู่ พักไว้จนกว่าผู้ใช้จะตอบ เปลี่ยนหน้าหรือปฏิเสธแล้วทิ้ง */
let held: { page: string; entry: Entry }[] = [];

// ล้างค่าเดิมก่อนทุกครั้ง เพราะ GTM จำค่าของ event ก่อนหน้าไว้และจะส่งปนไปกับ event ใหม่
const send = (e: Entry) => layer().push({ params: null, ecommerce: null }, e);

export function track(event: string, params: Entry["params"] = {}, ecommerce?: Ecommerce) {
  const entry: Entry = { event, params, ...(ecommerce && { ecommerce: { currency: "THB", ...ecommerce } }) };
  if (started && allowed()) return void send(entry);
  if (consentStore.get()) return;
  held = [...held.filter((h) => h.page === page()), { page: page(), entry }];
}

/** เริ่มส่งข้อมูลเมื่อยินยอมแล้ว เรียกซ้ำได้ ตั้งค่า consent ก่อนโหลด GTM เสมอ */
export function startTracking() {
  const c = consentStore.get();
  if (started || !c || !allowed()) return;
  started = true;
  const word = (on: boolean) => (on ? "granted" : "denied");
  gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" });
  gtag("consent", "update", { ad_storage: word(c.ads), ad_user_data: word(c.ads), ad_personalization: word(c.ads), analytics_storage: word(c.analytics) });
  layer().push({ "gtm.start": Date.now(), event: "gtm.js" });
  held.filter((h) => h.page === page()).forEach((h) => send(h.entry));
  held = [];
  if (!/^GTM-[A-Z0-9]+$/.test(gtmId)) return;
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${gtmId}`;
  document.head.append(s);
}

const cookies = { analytics: /^(_ga|_gid|_gat)/, ads: /^(_gcl|_gac|_fbp|_fbc|_ttp|_tt_|ttcsid|__lt__)/ };
/** ลบคุกกี้ของประเภทที่ไม่ยินยอม เว็บลบได้เฉพาะคุกกี้ของโดเมนตัวเอง */
function clearCookies(c: Consent) {
  const parts = location.hostname.split(".");
  const domains = ["", ...parts.map((_, i) => `;domain=.${parts.slice(i).join(".")}`)];
  for (const name of document.cookie.split("; ").map((x) => x.split("=")[0]))
    if ((!c.analytics && cookies.analytics.test(name)) || (!c.ads && cookies.ads.test(name)))
      domains.forEach((d) => { document.cookie = `${name}=;path=/;max-age=0${d}`; });
}

export function saveConsent(choice: Pick<Consent, "analytics" | "ads">) {
  const old = consentStore.get();
  const next = { ...choice, at: Date.now() };
  consentStore.set(next);
  held = choice.analytics || choice.ads ? held : [];
  clearCookies(next);
  // tag ที่โหลดไปแล้วถอนออกจากหน้าไม่ได้ เปลี่ยนคำตอบจึงต้องโหลดหน้าใหม่
  if (started && (old?.analytics !== next.analytics || old?.ads !== next.ads)) location.reload();
}

const EVENT = "gmh:cookies";
export const openCookieSettings = () => window.dispatchEvent(new CustomEvent(EVENT));
export const onCookieSettings = (open: () => void) => {
  window.addEventListener(EVENT, open);
  return () => window.removeEventListener(EVENT, open);
};

/** ที่พักในรูปแบบสินค้าของ GA4 price = ราคาต่อห้องต่อคืน quantity = จำนวนห้องคูณจำนวนคืน */
export function itemOf(h: Hotel, offer?: Offer, more: Item = {}): Item {
  return {
    item_id: h.id,
    item_name: h.name,
    item_brand: offer && sourceName(offer.provider),
    item_category: getCity(h.city)?.name,
    item_category2: `${h.stars} ดาว`,
    item_variant: offer?.room,
    price: offer?.price,
    quantity: offer ? stay(searchStore.get()).units : 1,
    ...more,
  };
}

/** วันและจำนวนคนที่ค้นหา ใช้กับ event ที่ขึ้นกับการเข้าพัก */
export function stayParams() {
  const s = searchStore.get();
  return { check_in: s.checkIn, check_out: s.checkOut, nights: stay(s).nights, guests: s.guests, rooms: s.rooms };
}

export function trackSearch(from: "home" | "results" | "hotel" | "history") {
  const city = getCity(searchStore.get().city);
  track("search", { search_term: city?.name, city: city?.id, country: city?.country, from, ...stayParams() });
}

/** กดไปเว็บจอง (affiliate_click) และตอนออกจากเว็บจริง (affiliate_redirect) */
export function trackAffiliate(event: "affiliate_click" | "affiliate_redirect", h: Hotel, offer: Offer) {
  const { units } = stay(searchStore.get());
  track(event, { provider: offer.provider, ...stayParams() }, { value: offer.price * units, items: [itemOf(h, offer)] });
}

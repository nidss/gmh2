"use client";

import { addDays, todayIso } from "./dates";
import { members, renew, team } from "./people";
import { createSettings } from "./settings";
import { createStore } from "./store";

// ข้อมูลฝั่งหลังบ้านที่หน้าเว็บไม่ได้ใช้: บทบาท ผู้ดูแล สมาชิก การดึงราคา SEO คำแปล และประวัติการแก้ไข
// รายชื่อ ตัวเลข และสถานะเป็นข้อมูลตัวอย่าง

export type Role = "owner" | "admin" | "editor" | "viewer";
export type Area = "hotels" | "partners" | "direct" | "reports" | "content" | "users" | "system";
/** 0 = เข้าไม่ได้, 1 = ดูอย่างเดียว, 2 = แก้ไขได้ */
export type Level = 0 | 1 | 2;

export const roles: Record<Role, { name: string; about: string }> = {
  owner: { name: "เจ้าของ", about: "ทำได้ทุกอย่าง รวมถึงกำหนดสิทธิ์และตั้งค่าระบบ" },
  admin: { name: "ผู้ดูแล", about: "จัดการที่พัก เว็บจอง เนื้อหา และผู้ใช้" },
  editor: { name: "คนแก้เนื้อหา", about: "แก้ที่พัก จุดหมาย และเนื้อหาหน้าเว็บ" },
  viewer: { name: "คนดูรายงาน", about: "ดูข้อมูลและรายงานได้ แต่แก้ไขไม่ได้" },
};
export const roleIds = Object.keys(roles) as Role[];
export const areas: Record<Area, string> = {
  hotels: "ที่พักและจุดหมาย",
  partners: "เว็บจองและ affiliate",
  direct: "โรงแรมที่ดีลตรง",
  reports: "รายงานคลิก",
  content: "หน้าเว็บและเนื้อหา",
  users: "สมาชิกและผู้ดูแล",
  system: "สิทธิ์และตั้งค่าระบบ",
};

export type Admin = { id: string; name: string; email: string; role: Role; status: "active" | "invited" | "off"; seen: string };
export type Member = { id: string; name: string; email: string; via: string; joined: string; saved: number; on: boolean };
export type Seo = { id: string; name: string; path: string; title: string; description: string; index: boolean };

const place = "ค้นหาและเทียบราคาที่พัก";
export const office = createSettings("gmh.office", {
  access: {
    owner: { hotels: 2, partners: 2, direct: 2, reports: 2, content: 2, users: 2, system: 2 },
    admin: { hotels: 2, partners: 2, direct: 2, reports: 2, content: 2, users: 2, system: 0 },
    editor: { hotels: 2, partners: 0, direct: 0, reports: 0, content: 2, users: 0, system: 0 },
    viewer: { hotels: 1, partners: 1, direct: 1, reports: 1, content: 1, users: 0, system: 0 },
  } as Record<Role, Record<Area, Level>>,
  admins: [
    { id: "a1", ...team[0], role: "owner", status: "active", seen: "กำลังใช้งาน" },
    { id: "a2", ...team[1], role: "admin", status: "active", seen: "2 ชั่วโมงก่อน" },
    { id: "a3", ...team[2], role: "editor", status: "active", seen: "เมื่อวาน" },
    { id: "a4", ...team[3], role: "editor", status: "invited", seen: "ยังไม่เคยเข้า" },
    { id: "a5", ...team[4], role: "viewer", status: "active", seen: "3 วันก่อน" },
  ] as Admin[],
  members: ([
    ["Google", "21 ธ.ค. 2026", 6], ["LINE", "20 ธ.ค. 2026", 2], ["อีเมล", "18 ธ.ค. 2026", 0], ["Facebook", "15 ธ.ค. 2026", 11],
    ["Google", "12 ธ.ค. 2026", 4], ["Apple", "9 ธ.ค. 2026", 1], ["LINE", "4 ธ.ค. 2026", 8], ["อีเมล", "28 พ.ย. 2026", 3],
  ] as const).map(([via, joined, saved], i): Member => ({ id: `m${i + 1}`, ...members[i], via, joined, saved, on: i !== 5 })),
  fetch: { every: "6", from: "00:00", nights: "1", retry: true, alert: true },
  seo: [
    { id: "home", name: "หน้าแรก", path: "/th", title: "Go More Hub · เทียบราคาที่พักในที่เดียว", description: "ดูราคาที่พักจากหลายเว็บพร้อมกัน แล้วเลือกดีลที่คุ้มที่สุด", index: true },
    { id: "results", name: "ผลการค้นหา", path: "/th/hotels?city=…", title: "ที่พักใน{เมือง} · Go More Hub", description: `${place}ใน{เมือง} จากหลายเว็บในหน้าเดียว`, index: true },
    { id: "hotel", name: "รายละเอียดที่พัก", path: "/th/hotels/…", title: "{ชื่อที่พัก} · Go More Hub", description: "{คำอธิบายที่พัก}", index: true },
    { id: "country", name: "ประเทศ", path: "/th/hotels?country=…", title: "ที่พักใน{ประเทศ} · Go More Hub", description: `${place}ใน{ประเทศ}`, index: true },
    { id: "redirect", name: "กำลังพาไปเว็บจอง", path: "/th/redirect", title: "กำลังพาไปเว็บจอง · Go More Hub", description: "", index: false },
  ] as Seo[],
  words: [
    { id: "hero", th: "เทียบราคาที่พักในที่เดียว", en: "Compare hotel prices in one place", zh: "一站比较酒店价格" },
    { id: "search", th: "ค้นหา", en: "Search", zh: "搜索" },
    { id: "where", th: "อยากไปที่ไหน?", en: "Where to?", zh: "想去哪里？" },
    { id: "popular", th: "จุดหมายยอดนิยม", en: "Popular destinations", zh: "热门目的地" },
    { id: "recommended", th: "ที่พักแนะนำ", en: "Recommended stays", zh: "推荐住宿" },
    { id: "deal", th: "ดูข้อเสนอ", en: "View deal", zh: "" },
    { id: "saved", th: "ที่พักที่บันทึก", en: "Saved stays", zh: "" },
    { id: "all", th: "ดูที่พักทั้งหมด", en: "", zh: "" },
  ],
}, renew);
export type Office = typeof office.defaults;
/** สิทธิ์ของบทบาท เติมพื้นที่ที่เพิ่มทีหลังให้เบราว์เซอร์ที่เคยบันทึกตารางสิทธิ์ไว้ก่อน */
export const accessOf = (o: Partial<Office>, role: Role): Record<Area, Level> => ({ ...office.defaults.access[role], ...o.access?.[role] });

/** บทบาทที่เลือกเข้ามาในเดโม่ ไม่ใช่ระบบยืนยันตัวตนจริง */
export const session = createStore<Role | null>("gmh.role", null, undefined, true);

export type LogItem = { at: string; who: string; what: string; area: Area };
export const samplelog: LogItem[] = [
  { at: "21 ธ.ค. 2026 16:20", who: team[1].name, what: "แก้ราคาข้อเสนอของ เดอะ พาล์ม พัทยา", area: "hotels" },
  { at: "21 ธ.ค. 2026 11:05", who: team[2].name, what: "แก้คำถามที่พบบ่อย", area: "content" },
  { at: "20 ธ.ค. 2026 17:42", who: team[0].name, what: `เชิญ ${team[3].name} เป็นคนแก้เนื้อหา`, area: "users" },
  { at: "20 ธ.ค. 2026 09:13", who: team[2].name, what: "เพิ่มรูปของ โรงแรมม่านฟ้าริมอ่าว", area: "hotels" },
  { at: "19 ธ.ค. 2026 14:30", who: team[1].name, what: "สลับลำดับเว็บจอง", area: "partners" },
  { at: "18 ธ.ค. 2026 10:08", who: team[0].name, what: "ตั้งค่าวิธีเข้าสู่ระบบ", area: "system" },
];
export const logStore = createStore<LogItem[]>("gmh.log", [], renew, true);
export function addLog(what: string, area: Area, who = roles[session.get() ?? "viewer"].name) {
  const at = new Intl.DateTimeFormat("th-TH-u-ca-gregory", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date());
  logStore.set((l) => [{ at, who, what, area }, ...l].slice(0, 100));
}

/** คลิกตัวอย่างต่อวัน 30 วันล่าสุด วันสุดท้ายคือเมื่อวาน */
export const clicks = [318, 342, 295, 361, 402, 455, 438, 351, 339, 372, 368, 421, 487, 463, 389, 376, 408, 397, 452, 521, 498, 417, 405, 433, 446, 489, 562, 547, 471, 468].map((n, i) => ({ day: addDays(todayIso(), i - 30), n }));
export const clickShare = { agoda: 0.41, booking: 0.29, trip: 0.19, expedia: 0.11 } as const;

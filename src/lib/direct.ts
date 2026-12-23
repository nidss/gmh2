"use client";

import type { Offer } from "./data";
import { addDays, nightsBetween, todayIso } from "./dates";
import { createSettings } from "./settings";
import { createStore, defaultSearch, type Search } from "./store";

// โรงแรมที่ทำสัญญากับเรา: ลูกค้าจ่ายผ่านเว็บนี้ โรงแรมกดรับการจองเอง แล้วเราหักค่าคอมมิชชันก่อนโอนให้
// ทั้งหมดเก็บใน localStorage มี server แล้วให้ย้ายกติกาในไฟล์นี้ไปทำฝั่ง server และตัดห้องใน transaction เดียวกับการจอง

/** invited รอตอบรับ, setup กำลังตั้งค่า, review รอทีมงานตรวจ, live เปิดขาย, paused ทีมงานพักการขาย, ended จบสัญญา */
export type DealStatus = "invited" | "setup" | "review" | "live" | "paused" | "ended";
export type Room = {
  id: string;
  name: string;
  photo: string;
  beds: string;
  /** ผู้เข้าพักสูงสุดต่อห้อง */
  guests: number;
  /** จำนวนห้องที่ให้ขายต่อคืน */
  units: number;
  price: number;
  /** ราคาคืนวันศุกร์และเสาร์ */
  weekend: number;
  breakfast: boolean;
  /** ยกเลิกฟรีถึงกี่วันก่อนเข้าพัก null = คืนเงินไม่ได้ */
  freeDays: number | null;
  on: boolean;
};
/** ค่าเฉพาะวันที่โรงแรมตั้งในปฏิทิน ไม่มีค่าไหนใช้ค่าของห้อง */
export type Day = { price?: number; units?: number; closed?: boolean };
export type Staff = { id: string; name: string; email: string; role: PartnerRole };
/** owner = เจ้าของโรงแรม, front = พนักงานต้อนรับ เห็นเฉพาะการจองและปฏิทิน */
export type PartnerRole = "owner" | "front";
export type Deal = {
  /** รหัสที่พัก หนึ่งที่พักมีได้หนึ่งสัญญา */
  id: string;
  status: DealStatus;
  /** โรงแรมเปิดรับจองเองหรือไม่ แยกจากสถานะที่ทีมงานตั้ง */
  open: boolean;
  commission: number;
  payout: "monthly" | "twice";
  answerHours: number;
  start: string;
  end: string;
  contact: { name: string; email: string; phone: string };
  bank: { bank: string; name: string; number: string };
  /** ต้องจองล่วงหน้ากี่วัน เผื่อเวลาให้โรงแรมตอบ */
  leadDays: number;
  checkIn: string;
  checkOut: string;
  /** สิ่งที่ทีมงานขอให้แก้ก่อนอนุมัติ */
  fix?: string;
  rooms: Room[];
  days: Record<string, Record<string, Day>>;
  staff: Staff[];
};

const room = (id: string, name: string, photo: string, price: number, more: Partial<Room> = {}): Room => ({ id, name, photo, beds: "เตียงใหญ่ 1 เตียง", guests: 2, units: 5, price, weekend: price + 200, breakfast: true, freeDays: 3, on: true, ...more });
const deal = (id: string, n: number, status: DealStatus, more: Partial<Deal>): Deal => ({
  id, status, open: true, commission: 15, payout: "monthly", answerHours: 24, start: "2026-11-01", end: "2027-12-31", leadDays: 1, checkIn: "14:00", checkOut: "12:00",
  contact: { name: `เจ้าของโรงแรม ${n}`, email: `hotel${n}@example.com`, phone: `080-000-010${n}` },
  bank: { bank: "", name: "", number: "" }, rooms: [], days: {}, staff: [{ id: "s1", name: `เจ้าของโรงแรม ${n}`, email: `hotel${n}@example.com`, role: "owner" }], ...more,
});
export const direct = createSettings<{ deals: Deal[] }>("gmh.direct", {
  deals: [
    deal("hotel-7", 1, "live", {
      bank: { bank: "กสิกรไทย", name: "บริษัท โรงแรม 1 จำกัด", number: "000-0-00001-0" },
      rooms: [
        room("deluxe", "ห้องดีลักซ์ วิวสวน", "hotel7", 3990),
        room("sea", "ห้องวิวทะเล", "hotel1", 4890, { units: 3, weekend: 5290, freeDays: 7 }),
        room("family", "ห้องครอบครัว", "hotel2", 5690, { beds: "เตียงใหญ่ 1 เตียง และเตียงเดี่ยว 2 เตียง", guests: 4, units: 2, weekend: 6190 }),
      ],
      // ช่วงปีใหม่ตั้งราคาเอง และปิดห้องวิวทะเลหนึ่งคืน
      days: {
        deluxe: Object.fromEntries(["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"].map((d) => [d, { price: 5490 }])),
        sea: { "2026-12-31": { price: 6990, units: 2 }, "2027-01-01": { closed: true } },
      },
      staff: [{ id: "s1", name: "เจ้าของโรงแรม 1", email: "hotel1@example.com", role: "owner" }, { id: "s2", name: "พนักงานต้อนรับ 1", email: "front1@example.com", role: "front" }],
    }),
    deal("hotel-8", 2, "live", {
      commission: 12, payout: "twice", answerHours: 12, bank: { bank: "กรุงเทพ", name: "บริษัท โรงแรม 2 จำกัด", number: "000-0-00002-0" },
      rooms: [
        room("teak", "ห้องไม้สัก", "hotel8", 1290, { breakfast: false, weekend: 1490, freeDays: 1, units: 8 }),
        room("garden", "ห้องระเบียงสวน", "hotel5", 1690, { beds: "เตียงเดี่ยว 2 เตียง", units: 4 }),
      ],
    }),
    deal("hotel-6", 3, "review", {
      start: "2027-01-01", bank: { bank: "ไทยพาณิชย์", name: "บริษัท โรงแรม 3 จำกัด", number: "000-0-00003-0" },
      rooms: [room("studio", "ห้องสตูดิโอ", "hotel6", 1790, { units: 6 })],
    }),
    deal("hotel-4", 4, "invited", { commission: 18, start: "2027-01-15" }),
  ],
});

/** โรงแรมที่กำลังดูในหน้าโรงแรม เลือกเข้าได้เลยเพราะเดโม่ไม่มีรหัสผ่าน */
export const partnerSession = createStore<{ hotel: string; role: PartnerRole } | null>("gmh.partner", null, undefined, true);

export type BookingStatus = "pending" | "confirmed" | "staying" | "done" | "declined" | "expired" | "cancelled" | "noshow";
export type By = "guest" | "hotel" | "team" | "system";
export type Booking = {
  id: string;
  hotel: string;
  room: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  rooms: number;
  guests: number;
  /** ราคาต่อห้องของแต่ละคืน ณ เวลาที่จอง โรงแรมแก้ราคาทีหลังไม่กระทบ */
  nights: number[];
  total: number;
  commission: number;
  breakfast: boolean;
  /** ยกเลิกฟรีได้ถึงสิ้นวันนี้ null = คืนเงินไม่ได้ */
  freeUntil: string | null;
  pay: "card" | "qr";
  guest: { name: string; email: string; phone: string };
  note: string;
  status: BookingStatus;
  created: number;
  answerBy: number;
  reason?: string;
  refund?: number;
  /** วันที่โอนเงินให้โรงแรม */
  paid?: string;
  log: { at: number; by: By; what: string }[];
};

export const statusNames: Record<BookingStatus, { name: string; tone: "good" | "off" | "warn" | "bad" | "info" }> = {
  pending: { name: "รอโรงแรมรับ", tone: "warn" },
  confirmed: { name: "ยืนยันแล้ว", tone: "good" },
  staying: { name: "เข้าพักอยู่", tone: "info" },
  done: { name: "เช็กเอาต์แล้ว", tone: "off" },
  declined: { name: "โรงแรมไม่รับ", tone: "bad" },
  expired: { name: "หมดเวลารับ", tone: "bad" },
  cancelled: { name: "ยกเลิกแล้ว", tone: "bad" },
  noshow: { name: "ไม่มาเข้าพัก", tone: "bad" },
};
export const dealNames: Record<DealStatus, { name: string; tone: "good" | "off" | "warn" | "bad" | "info" }> = {
  invited: { name: "รอตอบรับคำเชิญ", tone: "warn" },
  setup: { name: "กำลังตั้งค่า", tone: "info" },
  review: { name: "รอทีมงานตรวจ", tone: "warn" },
  live: { name: "เปิดขาย", tone: "good" },
  paused: { name: "พักการขาย", tone: "bad" },
  ended: { name: "จบสัญญา", tone: "off" },
};
export const payNames = { card: "บัตรเครดิตหรือเดบิต", qr: "พร้อมเพย์" } as const;
export const payoutNames = { monthly: "เดือนละครั้ง วันที่ 5", twice: "เดือนละ 2 ครั้ง วันที่ 5 และ 20" } as const;
export const byNames: Record<By, string> = { guest: "ผู้จอง", hotel: "โรงแรม", team: "ทีมงาน", system: "ระบบ" };
export const partnerRoles: Record<PartnerRole, string> = { owner: "เจ้าของโรงแรม", front: "พนักงานต้อนรับ" };

const HOUR = 3_600_000;
/** การจองชุดแรก อิงวันนี้เพื่อให้มีครบทุกสถานะเสมอ */
function firstBookings(): Booking[] {
  const today = todayIso();
  const now = Date.now();
  const rows: [string, string, number, number, number, BookingStatus, Partial<Booking>?][] = [
    // โรงแรม ห้อง เข้าพักอีกกี่วัน กี่คืน จองไว้กี่ชั่วโมงก่อน สถานะ
    ["hotel-7", "sea", 6, 2, 3, "pending", { note: "ขอห้องชั้นบน" }],
    ["hotel-7", "deluxe", 12, 3, 20.5, "pending", { pay: "qr" }],
    ["hotel-7", "family", 0, 2, 190, "confirmed", { note: "มาถึงประมาณ 20:00" }],
    ["hotel-7", "deluxe", 0, 1, 90, "confirmed"],
    ["hotel-7", "deluxe", 4, 2, 70, "confirmed", { rooms: 2, guests: 4 }],
    ["hotel-7", "sea", -1, 3, 260, "staying"],
    ["hotel-7", "deluxe", -2, 2, 300, "staying"],
    ["hotel-7", "deluxe", -8, 2, 500, "done"],
    ["hotel-7", "sea", -12, 3, 640, "done"],
    ["hotel-7", "deluxe", -40, 2, 1300, "done", { paid: `${today.slice(0, 7)}-05` }],
    ["hotel-7", "family", -46, 1, 1400, "done", { paid: `${today.slice(0, 7)}-05` }],
    ["hotel-7", "deluxe", 9, 1, 60, "cancelled", { reason: "เปลี่ยนแผนการเดินทาง" }],
    ["hotel-7", "sea", 2, 1, 52, "declined", { reason: "ห้องเต็มแล้ว" }],
    ["hotel-8", "garden", 8, 2, 5, "pending"],
    ["hotel-8", "teak", 3, 1, 48, "confirmed"],
    ["hotel-8", "teak", -5, 2, 400, "done"],
    ["hotel-8", "teak", -4, 1, 200, "noshow"],
    ["hotel-8", "garden", 5, 1, 72, "expired"],
  ];
  return rows.map(([hotel, roomId, from, nights, ago, status, more], i) => {
    const d = direct.defaults.deals.find((x) => x.id === hotel)!;
    const r = d.rooms.find((x) => x.id === roomId)!;
    const checkIn = addDays(today, from);
    const created = now - ago * HOUR;
    const b: Booking = {
      ...draftBooking(d, r, { checkIn, checkOut: addDays(checkIn, nights), rooms: more?.rooms ?? 1, guests: more?.guests ?? r.guests }),
      id: `GMH-${1042 + i}`, pay: "card", guest: { name: `ผู้เข้าพัก ${i + 1}`, email: `guest${i + 1}@example.com`, phone: `080-000-00${`${i + 1}`.padStart(2, "0")}` }, note: "",
      status, created, answerBy: created + d.answerHours * HOUR, log: [{ at: created, by: "guest", what: "ส่งคำขอจอง" }], ...more,
    };
    const answered = created + 2 * HOUR;
    const add = (at: number, by: By, what: string) => b.log.push({ at, by, what });
    if (["confirmed", "staying", "done", "noshow", "cancelled"].includes(status)) add(answered, "hotel", "รับการจอง");
    if (status === "declined") add(answered, "hotel", `ไม่รับการจอง: ${b.reason}`);
    if (status === "expired") add(b.answerBy, "system", "หมดเวลาที่โรงแรมต้องตอบ");
    if (status === "cancelled") add(answered + 5 * HOUR, "guest", `ยกเลิก: ${b.reason}`);
    if (["staying", "done"].includes(status)) add(Date.parse(`${checkIn}T15:00`), "hotel", "เช็กอิน");
    if (status === "done") add(Date.parse(`${b.checkOut}T11:00`), "hotel", "เช็กเอาต์");
    if (status === "noshow") add(Date.parse(`${checkIn}T23:30`), "hotel", "แจ้งว่าไม่มาเข้าพัก");
    if (["declined", "expired", "cancelled"].includes(status)) b.refund = b.total;
    return b;
  });
}
/** null = ยังไม่มีใครแก้ ใช้ชุดแรก (คำนวณเฉพาะในเบราว์เซอร์เพราะอิงวันนี้) */
export const bookingStore = createStore<Booking[] | null>("gmh.bookings", null, (v) => v ?? (typeof window === "undefined" ? null : firstBookings()), true);
/** รหัสการจองที่ทำจากเบราว์เซอร์นี้ */
export const myBookings = createStore<string[]>("gmh.mine", [], undefined, true);

/** คำขอที่โรงแรมไม่ตอบในเวลาถือว่าหมดเวลาเอง */
export const live = (b: Booking, now = Date.now()): Booking =>
  b.status === "pending" && now > b.answerBy ? { ...b, status: "expired", refund: b.total, log: [...b.log, { at: b.answerBy, by: "system", what: "หมดเวลาที่โรงแรมต้องตอบ" }] } : b;
export const useBookings = () => (bookingStore.use() ?? []).map((b) => live(b));

// ---------- ราคาและห้องว่าง ----------

const holds = (b: Booking) => ["pending", "confirmed", "staying"].includes(live(b).status);
/** ห้องที่ถูกจองแล้วในคืนนั้น นับคำขอที่รอตอบด้วยเพื่อไม่ให้ขายเกิน */
export const booked = (list: Booking[], hotel: string, roomId: string, day: string) =>
  list.reduce((n, b) => (b.hotel === hotel && b.room === roomId && b.checkIn <= day && day < b.checkOut && holds(b) ? n + b.rooms : n), 0);
const isWeekend = (day: string) => [5, 6].includes(new Date(`${day}T00:00Z`).getUTCDay());
export function dayOf(d: Deal, r: Room, day: string) {
  const set = d.days[r.id]?.[day] ?? {};
  return { price: set.price ?? (isWeekend(day) ? r.weekend : r.price), units: set.units ?? r.units, closed: Boolean(set.closed), custom: set.price !== undefined || set.units !== undefined };
}
const freeUntil = (r: Room, checkIn: string) => (r.freeDays === null ? null : addDays(checkIn, -r.freeDays));
type Stay = Pick<Search, "checkIn" | "checkOut" | "rooms" | "guests">;
function draftBooking(d: Deal, r: Room, s: Stay) {
  const nights = Array.from({ length: nightsBetween(s.checkIn, s.checkOut) }, (_, i) => dayOf(d, r, addDays(s.checkIn, i)).price);
  return { hotel: d.id, room: r.id, roomName: r.name, checkIn: s.checkIn, checkOut: s.checkOut, rooms: s.rooms, guests: s.guests, nights, total: nights.reduce((a, b) => a + b, 0) * s.rooms, commission: d.commission, breakfast: r.breakfast, freeUntil: freeUntil(r, s.checkIn) };
}
export type Quote = ReturnType<typeof draftBooking>;
/** ราคาของห้องตามวันที่เลือก หรือเหตุผลที่จองไม่ได้ */
export function quote(d: Deal, r: Room, s: Stay, list: Booking[]): { ok: true; q: Quote } | { ok: false; why: string } {
  const no = (why: string) => ({ ok: false as const, why });
  if (d.status !== "live" || !d.open || !r.on) return no("ที่พักนี้หยุดรับจองชั่วคราว");
  if (s.checkIn < addDays(todayIso(), d.leadDays)) return no(`ต้องจองล่วงหน้าอย่างน้อย ${d.leadDays} วัน`);
  if (s.checkIn < d.start || s.checkOut > d.end) return no("ที่พักยังไม่เปิดขายวันที่เลือก");
  if (s.guests > r.guests * s.rooms) return no(`ห้องนี้พักได้ไม่เกิน ${r.guests} คนต่อห้อง`);
  for (let i = 0, n = nightsBetween(s.checkIn, s.checkOut); i < n; i++) {
    const day = addDays(s.checkIn, i);
    const { units, closed } = dayOf(d, r, day);
    if (closed || units - booked(list, d.id, r.id, day) < s.rooms) return no("ห้องเต็มในวันที่เลือก");
  }
  return { ok: true, q: draftBooking(d, r, s) };
}

// SiteProvider ใส่ค่าปัจจุบันก่อนวาดหน้าเว็บทุกครั้ง หน้าอื่นจึงเรียก hotel.offers ได้เหมือนเว็บจองปกติ
let at: { deals: Deal[]; list: Booking[]; search: Search } = { deals: direct.defaults.deals, list: [], search: defaultSearch };
export const setDirect = (next: typeof at) => { at = next; };
export const liveDeal = (hotel: string) => at.deals.find((d) => d.id === hotel && d.status === "live");
export function directOffers(hotel: string): Offer[] {
  const d = liveDeal(hotel);
  return (d?.rooms ?? []).flatMap((r) => {
    const x = quote(d!, r, at.search, at.list);
    // ราคาเฉลี่ยต่อคืน เพราะแต่ละคืนราคาไม่เท่ากัน คูณกลับแล้วได้ยอดรวมจริง
    return x.ok ? [{ id: `direct-${r.id}`, provider: "direct" as const, room: r.name, breakfast: r.breakfast, freeCancel: x.q.freeUntil !== null && x.q.freeUntil >= todayIso(), price: x.q.total / x.q.nights.length / x.q.rooms }] : [];
  });
}

// ---------- เงิน ----------

/** เงินที่ผู้จองได้คืนถ้ายกเลิกตอนนี้ ฝั่งโรงแรมหรือทีมงานยกเลิกคืนเต็มเสมอ */
export const refundIf = (b: Booking, by: By) => (by !== "guest" || b.status === "pending" || (b.freeUntil !== null && todayIso() <= b.freeUntil) ? b.total : 0);
export function money(b: Booking) {
  const kept = ["done", "noshow"].includes(b.status) || (b.status === "cancelled" && (b.refund ?? 0) < b.total) ? b.total - (b.refund ?? 0) : 0;
  const base = kept || (["confirmed", "staying"].includes(b.status) ? b.total : 0);
  const fee = Math.round((base * b.commission) / 100);
  /** due = ถึงเวลาโอนให้โรงแรมแล้ว */
  return { base, fee, net: base - fee, due: kept > 0 && !b.paid };
}
export function payText(b: Booking) {
  if (b.status === "pending") return b.pay === "card" ? "กันวงเงินไว้ ยังไม่ตัดเงิน" : "รับเงินแล้ว รอโรงแรมตอบ";
  if (b.refund === undefined) return "จ่ายแล้ว";
  if (b.refund === 0) return "ไม่คืนเงินตามเงื่อนไข";
  return b.pay === "card" && ["declined", "expired"].includes(b.status) ? "ปล่อยวงเงินคืนแล้ว" : "คืนเงินเต็มจำนวน";
}
/** วันโอนรอบถัดไป */
export function nextPayout(d: Deal) {
  const today = todayIso();
  const month = today.slice(0, 7);
  const next = addDays(`${month}-28`, 5).slice(0, 7);
  return [`${month}-05`, ...(d.payout === "twice" ? [`${month}-20`] : []), `${next}-05`].find((x) => x > today)!;
}

// ---------- การเปลี่ยนสถานะ ----------

const change = (id: string, from: BookingStatus[], by: By, what: string, patch: (b: Booking) => Partial<Booking>) => {
  let ok = false;
  bookingStore.set((l) => (l ?? []).map((raw) => {
    const b = live(raw);
    if (b.id !== id || !from.includes(b.status)) return raw;
    ok = true;
    return { ...b, ...patch(b), log: [...b.log, { at: Date.now(), by, what }] };
  }));
  return ok;
};
export const accept = (id: string, by: By) => change(id, ["pending"], by, by === "team" ? "รับการจองแทนโรงแรม" : "รับการจอง", () => ({ status: "confirmed" }));
export const decline = (id: string, reason: string) => change(id, ["pending"], "hotel", `ไม่รับการจอง: ${reason}`, (b) => ({ status: "declined", reason, refund: b.total }));
export const cancel = (id: string, by: By, reason: string) => change(id, ["pending", "confirmed"], by, `ยกเลิก${reason && `: ${reason}`}`, (b) => ({ status: "cancelled", reason, refund: refundIf(b, by) }));
export const checkInGuest = (id: string) => change(id, ["confirmed"], "hotel", "เช็กอิน", () => ({ status: "staying" }));
export const checkOutGuest = (id: string) => change(id, ["staying"], "hotel", "เช็กเอาต์", () => ({ status: "done" }));
export const noShow = (id: string) => change(id, ["confirmed"], "hotel", "แจ้งว่าไม่มาเข้าพัก", () => ({ status: "noshow" }));
export const payHotel = (ids: string[]) => {
  bookingStore.set((l) => (l ?? []).map((b) => (ids.includes(b.id) && money(b).due ? { ...b, paid: todayIso(), log: [...b.log, { at: Date.now(), by: "team", what: "โอนเงินให้โรงแรม" }] } : b)));
};

const letters = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
/** สร้างการจอง เช็กห้องว่างและราคาอีกครั้งตอนกดส่ง */
export function book(d: Deal, r: Room, s: Stay, who: Pick<Booking, "guest" | "note" | "pay">, seen: number): { id: string } | { why: string } {
  const list = bookingStore.get() ?? [];
  const x = quote(d, r, s, list);
  if (!x.ok) return { why: x.why };
  if (x.q.total !== seen) return { why: "ราคาเพิ่งเปลี่ยน ตรวจยอดใหม่แล้วกดอีกครั้ง" };
  const id = `GMH-${Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => letters[n % letters.length]).join("")}`;
  const now = Date.now();
  // เวลาตอบต้องหมดก่อนถึงเวลาเช็กอิน
  const answerBy = Math.min(now + d.answerHours * HOUR, Date.parse(`${s.checkIn}T${d.checkIn}`));
  bookingStore.set([{ ...x.q, ...who, id, status: "pending", created: now, answerBy, log: [{ at: now, by: "guest", what: "ส่งคำขอจอง" }] }, ...list]);
  myBookings.set((l) => [id, ...l]);
  return { id };
}

const stamp = new Intl.DateTimeFormat("th-TH-u-ca-gregory", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export const formatTime = (ms: number) => stamp.format(ms);
export function leftText(b: Booking) {
  const m = Math.max(0, Math.floor((b.answerBy - Date.now()) / 60_000));
  return m >= 60 ? `เหลือ ${Math.floor(m / 60)} ชม.` : `เหลือ ${m} นาที`;
}

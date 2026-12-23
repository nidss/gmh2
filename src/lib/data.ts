import type { StaticImageData } from "next/image";
import { photos } from "./photos";

// ข้อมูลตัวอย่างตาม design ทั้งหมด ยังไม่ได้ต่อ API ของเว็บจอง
// ค่าที่เป็น let ในไฟล์นี้คือค่าเริ่มต้น settings.ts จะเปลี่ยนให้เมื่อผู้ดูแลแก้ในหลังบ้าน

export type ProviderId = "agoda" | "trip" | "booking" | "expedia";
/** direct = โรงแรมที่ทำสัญญากับเรา จองและจ่ายเงินบนเว็บนี้ (ดู direct.ts) */
export type OfferSource = ProviderId | "direct";
/** link คือรูปแบบลิงก์ affiliate ใช้เมื่อใส่รหัสแล้วเท่านั้น */
export type Provider = { name: string; url: string; affiliate: string; link: string };
export let providers: Record<ProviderId, Provider> = {
  agoda: { name: "Agoda", url: "https://www.agoda.com/", affiliate: "", link: "https://www.agoda.com/?cid={affiliate}" },
  trip: { name: "Trip.com", url: "https://www.trip.com/", affiliate: "", link: "https://www.trip.com/?Allianceid={affiliate}" },
  booking: { name: "Booking.com", url: "https://www.booking.com/", affiliate: "", link: "https://www.booking.com/?aid={affiliate}" },
  expedia: { name: "Expedia", url: "https://www.expedia.com/", affiliate: "", link: "https://www.expedia.com/?affcid={affiliate}" },
};
/** เว็บที่เปิดใช้ เรียงตามลำดับที่โชว์ */
export let providerIds = Object.keys(providers) as ProviderId[];
export const sourceName = (id: OfferSource) => (id === "direct" ? "Go More Hub" : providers[id].name);

const amenityDefaults = {
  pool: "สระว่ายน้ำ",
  wifi: "Wi-Fi ฟรี",
  parking: "ที่จอดรถ",
  beach: "ติดทะเล",
  aircon: "เครื่องปรับอากาศ",
  gym: "ฟิตเนส",
  spa: "สปา",
  restaurant: "ห้องอาหาร",
  family: "เหมาะสำหรับครอบครัว",
  shuttle: "บริการรถรับส่ง",
  pets: "รับสัตว์เลี้ยง",
} as const;
export type Amenity = keyof typeof amenityDefaults;
export let amenityNames: Record<Amenity, string> = amenityDefaults;
/** รายการในตัวกรองหน้าผลการค้นหา ตามลำดับ */
export let amenityFilters: Amenity[] = ["pool", "wifi", "parking", "beach", "aircon", "gym", "spa", "restaurant", "family", "shuttle", "pets"];

export const areaNames = { central: "พัทยากลาง", jomtien: "จอมเทียน", pratumnak: "พระตำหนัก" } as const;
export type Area = keyof typeof areaNames;

export type Offer = {
  id: string;
  provider: OfferSource;
  room: string;
  breakfast: boolean;
  freeCancel: boolean;
  /** ราคาต่อ 1 คืน 1 ห้อง รวมภาษีและค่าธรรมเนียม */
  price: number;
};

export type Photo = { src: StaticImageData; alt: string; category: string };

export type Hotel = {
  id: string;
  name: string;
  stars: number;
  /** รหัสเมืองใน places.ts */
  city: string;
  /** ย่านในพัทยา ใช้กับตัวกรอง */
  area?: Area;
  nearCentral?: boolean;
  /** ใช้เลือกที่พักแนะนำในหน้าแรก */
  featured?: boolean;
  address: string;
  photo: StaticImageData;
  gallery: Photo[];
  amenities: Amenity[];
  /** สิ่งอำนวยความสะดวกที่โชว์ในแถวผลการค้นหา */
  highlights: Amenity[];
  overview: string;
  offers: Offer[];
  /** ราคาต่ำสุดของเมื่อวาน (ตัวเลขสมมติ) ไม่ใส่ถ้าราคาไม่ได้ลด */
  yesterday?: number;
  /** ละติจูด ลองจิจูด ตำแหน่งสมมติในย่านที่ระบุ ใช้ปักหมุดบนแผนที่จริง */
  position: { lat: number; lng: number };
};

function buildOffers(base: number, { expedia = true, extra = false } = {}): Offer[] {
  const list: Offer[] = [
    { id: "agoda-1", provider: "agoda", room: "Deluxe Room", breakfast: false, freeCancel: false, price: base },
    { id: "trip-1", provider: "trip", room: "Superior Room", breakfast: true, freeCancel: true, price: base + 95 },
    { id: "booking-1", provider: "booking", room: "Deluxe Room", breakfast: false, freeCancel: true, price: base + 160 },
  ];
  if (expedia)
    list.push({ id: "expedia-1", provider: "expedia", room: "Superior Room", breakfast: true, freeCancel: false, price: base + 240 });
  if (extra)
    list.push(
      { id: "agoda-2", provider: "agoda", room: "Superior Room", breakfast: true, freeCancel: true, price: base + 310 },
      { id: "trip-2", provider: "trip", room: "Premier Room", breakfast: true, freeCancel: true, price: base + 420 },
    );
  return list;
}

const single = (src: StaticImageData, name: string): Photo[] => [{ src, alt: name, category: "ภายนอกที่พัก" }];

export let hotels: Hotel[] = [
  {
    id: "hotel-3",
    featured: true,
    name: "ลมทะเล เรสซิเดนซ์",
    stars: 3,
    city: "pattaya",
    area: "jomtien",
    address: "จอมเทียน · พัทยา",
    position: { lat: 12.8869, lng: 100.8784 },
    photo: photos.hotel3,
    gallery: single(photos.hotel3, "ลมทะเล เรสซิเดนซ์"),
    amenities: ["wifi", "aircon", "parking", "family"],
    highlights: ["wifi", "aircon", "parking", "family"],
    overview: "ลมทะเล เรสซิเดนซ์เป็นโรงแรม 3 ดาว อยู่ย่านจอมเทียน พัทยา มีที่จอดรถและ Wi-Fi ฟรี เหมาะสำหรับครอบครัว",
    offers: buildOffers(1290, { expedia: false }),
    yesterday: 1720,
  },
  {
    id: "hotel-5",
    name: "จอมเทียน การ์เดน",
    stars: 3,
    city: "pattaya",
    area: "jomtien",
    address: "จอมเทียน · พัทยา",
    position: { lat: 12.8795, lng: 100.8868 },
    photo: photos.hotel5,
    gallery: single(photos.hotel5, "จอมเทียน การ์เดน"),
    amenities: ["wifi", "aircon", "pool", "parking", "family"],
    highlights: ["wifi", "aircon", "pool", "parking"],
    overview: "จอมเทียน การ์เดนเป็นโรงแรม 3 ดาว อยู่ย่านจอมเทียน พัทยา มีสระว่ายน้ำและที่จอดรถ เหมาะสำหรับครอบครัว",
    offers: buildOffers(1450),
  },
  {
    id: "hotel-4",
    name: "บ้านริมผา พัทยา",
    stars: 4,
    city: "pattaya",
    area: "pratumnak",
    address: "พระตำหนัก · พัทยา",
    position: { lat: 12.9142, lng: 100.8622 },
    photo: photos.hotel4,
    gallery: single(photos.hotel4, "บ้านริมผา พัทยา"),
    amenities: ["wifi", "aircon", "pool", "restaurant", "spa", "shuttle"],
    highlights: ["wifi", "aircon", "pool", "restaurant"],
    overview: "บ้านริมผา พัทยาเป็นโรงแรม 4 ดาว อยู่ย่านพระตำหนัก พัทยา มีสระว่ายน้ำ สปา ห้องอาหาร และบริการรถรับส่ง",
    offers: buildOffers(1890),
  },
  {
    id: "hotel-2",
    featured: true,
    name: "เดอะ พาล์ม พัทยา",
    stars: 4,
    city: "pattaya",
    area: "pratumnak",
    address: "พระตำหนัก · พัทยา",
    position: { lat: 12.9196, lng: 100.8637 },
    photo: photos.hotel2,
    gallery: single(photos.hotel2, "เดอะ พาล์ม พัทยา"),
    amenities: ["wifi", "aircon", "pool", "pets", "parking", "restaurant", "shuttle"],
    highlights: ["wifi", "aircon", "pool", "pets"],
    overview: "เดอะ พาล์ม พัทยาเป็นโรงแรม 4 ดาว อยู่ย่านพระตำหนัก พัทยา มีสระว่ายน้ำ ห้องอาหาร ที่จอดรถ และรับสัตว์เลี้ยง",
    offers: buildOffers(2190),
    yesterday: 2490,
  },
  {
    id: "hotel-1",
    featured: true,
    name: "โรงแรมม่านฟ้าริมอ่าว",
    stars: 5,
    city: "pattaya",
    area: "central",
    nearCentral: true,
    address: "ถนนเลียบชายหาด พัทยากลาง · พัทยา",
    position: { lat: 12.9352, lng: 100.8825 },
    photo: photos.hotel1,
    gallery: [
      { src: photos.hotel1Main, alt: "สระว่ายน้ำริมทะเลและต้นปาล์มของโรงแรม", category: "ภายนอกที่พัก" },
      { src: photos.room1, alt: "ห้องพักเตียงใหญ่ริมหน้าต่าง", category: "ตัวอย่างห้องพัก" },
      { src: photos.bathroom1, alt: "ห้องน้ำหินอ่อนพร้อมอ่างล้างหน้า", category: "ห้องน้ำ" },
      { src: photos.lobby1, alt: "ล็อบบี้ของโรงแรม", category: "ล็อบบี้" },
      { src: photos.hotel5, alt: "สระว่ายน้ำและร่มสนาม", category: "สระว่ายน้ำ" },
      { src: photos.dining1, alt: "ห้องอาหารกลางแจ้งริมทะเล", category: "อาหารและเครื่องดื่ม" },
      { src: photos.wellness1, alt: "ห้องพักผ่อนของสปา", category: "สปาและฟิตเนส" },
      { src: photos.city1, alt: "ชายหาดพัทยามุมสูง", category: "สถานที่ใกล้เคียง" },
    ],
    amenities: ["wifi", "aircon", "parking", "family", "pool", "gym", "spa", "beach", "restaurant"],
    highlights: ["wifi", "aircon", "beach", "pool"],
    overview:
      "โรงแรมม่านฟ้าริมอ่าวเป็นโรงแรม 5 ดาวติดทะเล อยู่บนถนนเลียบชายหาด พัทยากลาง มีสระว่ายน้ำ ฟิตเนส สปา และห้องอาหารในที่พัก เหมาะสำหรับครอบครัว",
    offers: buildOffers(3490, { extra: true }),
  },
  {
    id: "hotel-6",
    name: "เรือนสุขุมวิท เรสซิเดนซ์",
    stars: 4,
    city: "bangkok",
    featured: true,
    address: "สุขุมวิท · กรุงเทพฯ",
    position: { lat: 13.7385, lng: 100.561 },
    photo: photos.hotel6,
    gallery: single(photos.hotel6, "เรือนสุขุมวิท เรสซิเดนซ์"),
    amenities: ["wifi", "aircon", "pool", "gym", "restaurant"],
    highlights: ["wifi", "aircon", "pool", "gym"],
    overview: "เรือนสุขุมวิท เรสซิเดนซ์เป็นโรงแรม 4 ดาว อยู่ย่านสุขุมวิท กรุงเทพฯ มีสระว่ายน้ำ ฟิตเนส และห้องอาหาร",
    offers: buildOffers(2350),
  },
  {
    id: "hotel-7",
    name: "อันดามัน บรีซ รีสอร์ท",
    stars: 5,
    city: "phuket",
    address: "หาดกะตะ · ภูเก็ต",
    position: { lat: 7.8213, lng: 98.301 },
    photo: photos.hotel7,
    gallery: single(photos.hotel7, "อันดามัน บรีซ รีสอร์ท"),
    amenities: ["wifi", "aircon", "pool", "beach", "spa", "restaurant", "family"],
    highlights: ["wifi", "aircon", "pool", "beach"],
    overview: "อันดามัน บรีซ รีสอร์ทเป็นโรงแรม 5 ดาวติดทะเล อยู่ย่านหาดกะตะ ภูเก็ต มีสระว่ายน้ำ สปา และห้องอาหาร เหมาะสำหรับครอบครัว",
    offers: buildOffers(4250),
  },
  {
    id: "hotel-8",
    name: "บ้านไม้เวียงพิงค์",
    stars: 3,
    city: "chiang-mai",
    address: "เมืองเก่า · เชียงใหม่",
    position: { lat: 18.7885, lng: 98.987 },
    photo: photos.hotel8,
    gallery: single(photos.hotel8, "บ้านไม้เวียงพิงค์"),
    amenities: ["wifi", "aircon", "parking", "pets"],
    highlights: ["wifi", "aircon", "parking", "pets"],
    overview: "บ้านไม้เวียงพิงค์เป็นโรงแรม 3 ดาว อยู่ย่านเมืองเก่า เชียงใหม่ มี Wi-Fi ฟรี และที่จอดรถ รับสัตว์เลี้ยง",
    offers: buildOffers(1350),
  },
  {
    id: "hotel-9",
    name: "ชินจูกุ การ์เดน อินน์",
    stars: 3,
    city: "tokyo",
    featured: true,
    address: "ชินจูกุ · โตเกียว",
    position: { lat: 35.6915, lng: 139.7035 },
    photo: photos.hotel9,
    gallery: single(photos.hotel9, "ชินจูกุ การ์เดน อินน์"),
    amenities: ["wifi", "aircon", "restaurant"],
    highlights: ["wifi", "aircon", "restaurant"],
    overview: "ชินจูกุ การ์เดน อินน์เป็นโรงแรม 3 ดาว อยู่ย่านชินจูกุ โตเกียว มี Wi-Fi ฟรี และห้องอาหาร",
    offers: buildOffers(3450),
    yesterday: 3990,
  },
  {
    id: "hotel-10",
    name: "นัมบะ ริเวอร์ไซด์",
    stars: 4,
    city: "osaka",
    featured: true,
    address: "นัมบะ · โอซาก้า",
    position: { lat: 34.666, lng: 135.501 },
    photo: photos.hotel10,
    gallery: single(photos.hotel10, "นัมบะ ริเวอร์ไซด์"),
    amenities: ["wifi", "aircon", "gym", "restaurant", "family"],
    highlights: ["wifi", "aircon", "gym", "restaurant"],
    overview: "นัมบะ ริเวอร์ไซด์เป็นโรงแรม 4 ดาว อยู่ย่านนัมบะ โอซาก้า มีฟิตเนส และห้องอาหาร เหมาะสำหรับครอบครัว",
    offers: buildOffers(2890),
  },
  {
    id: "hotel-11",
    name: "เมียงดง สเตย์",
    stars: 3,
    city: "seoul",
    featured: true,
    address: "เมียงดง · โซล",
    position: { lat: 37.5625, lng: 126.985 },
    photo: photos.hotel11,
    gallery: single(photos.hotel11, "เมียงดง สเตย์"),
    amenities: ["wifi", "aircon", "family"],
    highlights: ["wifi", "aircon", "family"],
    overview: "เมียงดง สเตย์เป็นโรงแรม 3 ดาว อยู่ย่านเมียงดง โซล มี Wi-Fi ฟรี และเครื่องปรับอากาศ เหมาะสำหรับครอบครัว",
    offers: buildOffers(2560),
  },
  {
    id: "hotel-12",
    name: "มารีน่า พาล์ม",
    stars: 5,
    city: "singapore",
    featured: true,
    address: "บูกิส · สิงคโปร์",
    position: { lat: 1.3005, lng: 103.8555 },
    photo: photos.hotel12,
    gallery: single(photos.hotel12, "มารีน่า พาล์ม"),
    amenities: ["wifi", "aircon", "pool", "gym", "spa", "restaurant"],
    highlights: ["wifi", "aircon", "pool", "gym"],
    overview: "มารีน่า พาล์มเป็นโรงแรม 5 ดาว อยู่ย่านบูกิส สิงคโปร์ มีสระว่ายน้ำ ฟิตเนส สปา และห้องอาหาร",
    offers: buildOffers(5450),
  },
  {
    id: "hotel-13",
    name: "อูบุด กรีน วิลล่า",
    stars: 4,
    city: "bali",
    featured: true,
    address: "อูบุด · บาหลี",
    position: { lat: -8.5075, lng: 115.263 },
    photo: photos.hotel13,
    gallery: single(photos.hotel13, "อูบุด กรีน วิลล่า"),
    amenities: ["wifi", "aircon", "pool", "spa", "parking", "shuttle"],
    highlights: ["wifi", "aircon", "pool", "spa"],
    overview: "อูบุด กรีน วิลล่าเป็นโรงแรม 4 ดาว อยู่ย่านอูบุด บาหลี มีสระว่ายน้ำ สปา ที่จอดรถ และบริการรถรับส่ง",
    offers: buildOffers(1980),
    yesterday: 2480,
  },
  {
    id: "hotel-14",
    name: "เมซง เลอ มาเรส์",
    stars: 4,
    city: "paris",
    featured: true,
    address: "เลอมาเรส์ · ปารีส",
    position: { lat: 48.8585, lng: 2.36 },
    photo: photos.hotel14,
    gallery: single(photos.hotel14, "เมซง เลอ มาเรส์"),
    amenities: ["wifi", "aircon", "restaurant", "pets"],
    highlights: ["wifi", "aircon", "restaurant", "pets"],
    overview: "เมซง เลอ มาเรส์เป็นโรงแรม 4 ดาว อยู่ย่านเลอมาเรส์ ปารีส มี Wi-Fi ฟรี และห้องอาหาร รับสัตว์เลี้ยง",
    offers: buildOffers(5290),
  },
  {
    id: "hotel-15",
    name: "โคเวนต์ การ์เดน เฮาส์",
    stars: 4,
    city: "london",
    featured: true,
    address: "โคเวนต์การ์เดน · ลอนดอน",
    position: { lat: 51.5118, lng: -0.1235 },
    photo: photos.hotel15,
    gallery: single(photos.hotel15, "โคเวนต์ การ์เดน เฮาส์"),
    amenities: ["wifi", "aircon", "gym", "restaurant", "family"],
    highlights: ["wifi", "aircon", "gym", "restaurant"],
    overview: "โคเวนต์ การ์เดน เฮาส์เป็นโรงแรม 4 ดาว อยู่ย่านโคเวนต์การ์เดน ลอนดอน มีฟิตเนส และห้องอาหาร เหมาะสำหรับครอบครัว",
    offers: buildOffers(5680),
  },
];

/** ที่พักตัวอย่างชุดแรก ไม่เปลี่ยนตามหลังบ้าน */
export const defaultHotels = hotels;

export function setCatalog(next: { hotels: Hotel[]; providers: typeof providers; providerIds: ProviderId[]; amenityNames: typeof amenityNames; amenityFilters: Amenity[] }) {
  // ต้องกำหนดทีละตัว เพราะ Turbopack ไม่ส่งค่าใหม่ออกไปถ้ากำหนดแบบ destructuring
  hotels = next.hotels;
  providers = next.providers;
  providerIds = next.providerIds;
  amenityNames = next.amenityNames;
  amenityFilters = next.amenityFilters;
}

/** ที่พักที่เพิ่มจากหลังบ้านไม่มีไฟล์ static ของตัวเอง จึงเปิดผ่านหน้ากลาง */
export const hotelHref = (id: string) => (id.startsWith("new-") ? `/th/hotels/view?id=${id}` : `/th/hotels/${id}`);
export const getHotel = (id: string | null | undefined) => hotels.find((h) => h.id === id);

/** ข้อเสนอถูกสุดของแต่ละเว็บ เรียงจากถูกไปแพง */
export function bestPerProvider(offers: Offer[]) {
  const best = new Map<OfferSource, Offer>();
  for (const o of offers) {
    const cur = best.get(o.provider);
    if (!cur || o.price < cur.price) best.set(o.provider, o);
  }
  return [...best.values()].sort((a, b) => a.price - b.price);
}
/** เป็น Infinity ถ้าโรงแรมดีลตรงไม่มีห้องว่างในวันที่เลือก */
export const minPrice = (h: Hotel) => Math.min(...h.offers.map((o) => o.price));
/** ราคาต่ำสุดวันนี้ลดจากเมื่อวานกี่ % ปัดลงเพื่อไม่ให้โชว์เกินจริง เป็น 0 ถ้าไม่ลด */
export const dropPercent = (h: Hotel) => (h.yesterday ? Math.max(0, Math.floor((1 - minPrice(h) / h.yesterday) * 100)) : 0);

export const baht = (n: number, decimals = 2) =>
  `฿${n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;

const isHttps = (s: string) => {
  try {
    return new URL(s).protocol === "https:";
  } catch {
    return false;
  }
};
/** ลิงก์ไปเว็บจอง แทนค่า {affiliate} {hotel} {checkin} {checkout} {guests} {rooms} ถ้ายังไม่ใส่รหัสหรือลิงก์ผิดรูปแบบ ไปหน้าแรกของเว็บนั้น */
export function offerUrl(p: Provider, v: { hotel: string; checkin: string; checkout: string; guests: number; rooms: number }) {
  if (!p.affiliate) return p.url;
  const values: Record<string, string | number> = { ...v, affiliate: p.affiliate };
  const url = p.link.replace(/\{(\w+)\}/g, (all, k) => (k in values ? encodeURIComponent(values[k]) : all));
  return isHttps(url) ? url : p.url;
}
export const safeLink = (s: string) => (isHttps(s) ? s : undefined);

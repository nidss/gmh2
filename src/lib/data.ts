import type { StaticImageData } from "next/image";
import bangkok from "@/assets/photos/bangkok.webp";
import bangsaen from "@/assets/photos/bangsaen.webp";
import chiangmai from "@/assets/photos/chiangmai.webp";
import huahin from "@/assets/photos/huahin.webp";
import pattaya from "@/assets/photos/pattaya.webp";
import phuket from "@/assets/photos/phuket.webp";
import { photos } from "./photos";

// ข้อมูลตัวอย่างตาม design ทั้งหมด ยังไม่ได้ต่อ API ของเว็บจอง

export type ProviderId = "agoda" | "trip" | "booking" | "expedia";
export const providers: Record<ProviderId, { name: string; url: string }> = {
  agoda: { name: "Agoda", url: "https://www.agoda.com/" },
  trip: { name: "Trip.com", url: "https://www.trip.com/" },
  booking: { name: "Booking.com", url: "https://www.booking.com/" },
  expedia: { name: "Expedia", url: "https://www.expedia.com/" },
};
export const providerIds = Object.keys(providers) as ProviderId[];

export const amenityNames = {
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
export type Amenity = keyof typeof amenityNames;

export const areaNames = { central: "พัทยากลาง", jomtien: "จอมเทียน", pratumnak: "พระตำหนัก" } as const;
export type Area = keyof typeof areaNames;

export type Offer = {
  id: string;
  provider: ProviderId;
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
  area: Area;
  nearCentral: boolean;
  address: string;
  photo: StaticImageData;
  gallery: Photo[];
  amenities: Amenity[];
  /** สิ่งอำนวยความสะดวกที่โชว์ในแถวผลการค้นหา */
  highlights: Amenity[];
  /** ป้ายสั้นบนการ์ดหน้าแรก */
  tags: Amenity[];
  overview: string;
  offers: Offer[];
  hasMap?: boolean;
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

export const hotels: Hotel[] = [
  {
    id: "hotel-3",
    name: "ลมทะเล เรสซิเดนซ์",
    stars: 3,
    area: "jomtien",
    nearCentral: false,
    address: "จอมเทียน · พัทยา",
    photo: photos.hotel3,
    gallery: single(photos.hotel3, "ลมทะเล เรสซิเดนซ์"),
    amenities: ["wifi", "aircon", "parking", "family"],
    highlights: ["wifi", "aircon", "parking", "family"],
    tags: ["parking", "wifi"],
    overview: "ลมทะเล เรสซิเดนซ์เป็นโรงแรม 3 ดาว อยู่ย่านจอมเทียน พัทยา มีที่จอดรถและ Wi-Fi ฟรี เหมาะสำหรับครอบครัว",
    offers: buildOffers(1290, { expedia: false }),
  },
  {
    id: "hotel-5",
    name: "จอมเทียน การ์เดน",
    stars: 3,
    area: "jomtien",
    nearCentral: false,
    address: "จอมเทียน · พัทยา",
    photo: photos.hotel5,
    gallery: single(photos.hotel5, "จอมเทียน การ์เดน"),
    amenities: ["wifi", "aircon", "pool", "parking", "family"],
    highlights: ["wifi", "aircon", "pool", "parking"],
    tags: ["pool", "parking"],
    overview: "จอมเทียน การ์เดนเป็นโรงแรม 3 ดาว อยู่ย่านจอมเทียน พัทยา มีสระว่ายน้ำและที่จอดรถ เหมาะสำหรับครอบครัว",
    offers: buildOffers(1450),
  },
  {
    id: "hotel-4",
    name: "บ้านริมผา พัทยา",
    stars: 4,
    area: "pratumnak",
    nearCentral: false,
    address: "พระตำหนัก · พัทยา",
    photo: photos.hotel4,
    gallery: single(photos.hotel4, "บ้านริมผา พัทยา"),
    amenities: ["wifi", "aircon", "pool", "restaurant", "spa", "shuttle"],
    highlights: ["wifi", "aircon", "pool", "restaurant"],
    tags: ["pool", "restaurant"],
    overview: "บ้านริมผา พัทยาเป็นโรงแรม 4 ดาว อยู่ย่านพระตำหนัก พัทยา มีสระว่ายน้ำ สปา ห้องอาหาร และบริการรถรับส่ง",
    offers: buildOffers(1890),
  },
  {
    id: "hotel-2",
    name: "เดอะ พาล์ม พัทยา",
    stars: 4,
    area: "pratumnak",
    nearCentral: false,
    address: "พระตำหนัก · พัทยา",
    photo: photos.hotel2,
    gallery: single(photos.hotel2, "เดอะ พาล์ม พัทยา"),
    amenities: ["wifi", "aircon", "pool", "pets", "parking", "restaurant", "shuttle"],
    highlights: ["wifi", "aircon", "pool", "pets"],
    tags: ["pets", "pool"],
    overview: "เดอะ พาล์ม พัทยาเป็นโรงแรม 4 ดาว อยู่ย่านพระตำหนัก พัทยา มีสระว่ายน้ำ ห้องอาหาร ที่จอดรถ และรับสัตว์เลี้ยง",
    offers: buildOffers(2190),
  },
  {
    id: "hotel-1",
    name: "โรงแรมม่านฟ้าริมอ่าว",
    stars: 5,
    area: "central",
    nearCentral: true,
    address: "ถนนเลียบชายหาด พัทยากลาง · พัทยา",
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
    tags: ["pool", "beach"],
    overview:
      "โรงแรมม่านฟ้าริมอ่าวเป็นโรงแรม 5 ดาวติดทะเล อยู่บนถนนเลียบชายหาด พัทยากลาง มีสระว่ายน้ำ ฟิตเนส สปา และห้องอาหารในที่พัก เหมาะสำหรับครอบครัว",
    offers: buildOffers(3490, { extra: true }),
    hasMap: true,
  },
];

export const getHotel = (id: string | null | undefined) => hotels.find((h) => h.id === id);

/** ข้อเสนอถูกสุดของแต่ละเว็บ เรียงจากถูกไปแพง */
export function bestPerProvider(offers: Offer[]) {
  const best = new Map<ProviderId, Offer>();
  for (const o of offers) {
    const cur = best.get(o.provider);
    if (!cur || o.price < cur.price) best.set(o.provider, o);
  }
  return [...best.values()].sort((a, b) => a.price - b.price);
}
export const minPrice = (h: Hotel) => Math.min(...h.offers.map((o) => o.price));

export type City = { id: string; name: string; province: string; count: number; from: number; photo: StaticImageData };
export const cities: City[] = [
  { id: "pattaya", name: "พัทยา", province: "ชลบุรี", count: 5, from: 1290, photo: pattaya },
  { id: "bangkok", name: "กรุงเทพฯ", province: "กรุงเทพมหานคร", count: 2, from: 1590, photo: bangkok },
  { id: "phuket", name: "ภูเก็ต", province: "ภูเก็ต", count: 2, from: 2450, photo: phuket },
  { id: "chiang-mai", name: "เชียงใหม่", province: "เชียงใหม่", count: 2, from: 1190, photo: chiangmai },
  { id: "hua-hin", name: "หัวหิน", province: "ประจวบคีรีขันธ์", count: 2, from: 1750, photo: huahin },
  { id: "bang-saen", name: "บางแสน", province: "ชลบุรี", count: 2, from: 990, photo: bangsaen },
];
export const getCity = (id: string | null | undefined) => cities.find((c) => c.id === id);

export type ReviewSource = Exclude<ProviderId, "expedia">;
export type Review = { score: number; label: string; author: string; when: string; source: ReviewSource; text: string; lang?: "en" };
const TH = "ผู้เข้าพักไม่ระบุชื่อ";
const EN = "Anonymous";

export const reviewSummary = {
  score: 9.2,
  label: "ยอดเยี่ยม",
  total: 1284,
  bySource: { agoda: 642, booking: 418, trip: 224 } as Record<ReviewSource, number>,
  bars: [
    ["ความสะอาด", 9.4], ["อาหาร", 8.9], ["สิ่งอำนวยความสะดวก", 9.1],
    ["ทำเล", 9.6], ["ห้องพัก", 9.0], ["บริการ", 9.3],
  ] as [string, number][],
  travellers: [["คู่รัก", 518], ["ครอบครัว", 482], ["กลุ่มเพื่อน", 188], ["เดินทางคนเดียว", 96]] as [string, number][],
};

export const reviews: Review[] = [
  { score: 9.6, label: "ยอดเยี่ยม", author: TH, when: "พ.ย. 2026", source: "agoda", text: "ห้องสะอาด วิวทะเลสวยมาก เดินไปหาดไม่กี่ก้าว พนักงานช่วยเหลือดี อาหารเช้ามีให้เลือกเยอะ" },
  { score: 8.4, label: "ดีมาก", author: EN, when: "ต.ค. 2026", source: "booking", lang: "en", text: "Great location and a lovely pool. The room was a bit smaller than expected, but the bed was very comfortable." },
  { score: 5.6, label: "พอใช้", author: TH, when: "ส.ค. 2026", source: "trip", text: "ทำเลดี แต่ห้องฝั่งถนนได้ยินเสียงรถตอนกลางคืน ถ้าหลับยากควรขอห้องฝั่งทะเล" },
  { score: 8.8, label: "ดีมาก", author: TH, when: "ก.ค. 2026", source: "agoda", text: "มากับลูกเล็กสองคน สระน้ำกว้างและมีมุมน้ำตื้น ห้องอาหารมีเก้าอี้เด็กให้ ที่จอดรถเต็มเร็วช่วงวันหยุด" },
  { score: 9.2, label: "ยอดเยี่ยม", author: EN, when: "มิ.ย. 2026", source: "booking", lang: "en", text: "Woke up to the sea every morning. Staff were friendly and check-in took five minutes." },
  { score: 9.0, label: "ยอดเยี่ยม", author: TH, when: "พ.ค. 2026", source: "agoda", text: "เตียงนอนสบาย ห้องน้ำกว้าง เดินไปร้านอาหารริมหาดได้หลายร้าน" },
  { score: 7.4, label: "ดี", author: TH, when: "เม.ย. 2026", source: "trip", text: "มาช่วงสงกรานต์คนเยอะ รอลิฟต์นาน แต่ห้องสะอาดและแอร์เย็นดี" },
  { score: 9.8, label: "ยอดเยี่ยม", author: EN, when: "มี.ค. 2026", source: "booking", lang: "en", text: "The spa was the highlight of our trip. We would happily stay here again." },
  { score: 5.2, label: "พอใช้", author: TH, when: "ก.พ. 2026", source: "agoda", text: "Wi-Fi ในห้องหลุดบ่อย ต้องลงมาใช้ที่ล็อบบี้ ส่วนวิวและสระน้ำดีตามรูป" },
  { score: 8.6, label: "ดีมาก", author: EN, when: "ม.ค. 2026", source: "trip", lang: "en", text: "Good value for a beachfront hotel. Breakfast gets busy after nine, so go early." },
];

export const baht = (n: number, decimals = 2) =>
  `฿${n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;

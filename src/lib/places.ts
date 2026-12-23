import type { StaticImageData } from "next/image";
import athens from "@/assets/photos/cities/athens.webp";
import bali from "@/assets/photos/cities/bali.webp";
import bangkok from "@/assets/photos/bangkok.webp";
import bangsaen from "@/assets/photos/bangsaen.webp";
import budapest from "@/assets/photos/cities/budapest.webp";
import capeTown from "@/assets/photos/cities/cape-town.webp";
import chiangmai from "@/assets/photos/chiangmai.webp";
import hoChiMinh from "@/assets/photos/cities/ho-chi-minh.webp";
import hongKong from "@/assets/photos/cities/hong-kong.webp";
import huahin from "@/assets/photos/huahin.webp";
import istanbul from "@/assets/photos/cities/istanbul.webp";
import london from "@/assets/photos/cities/london.webp";
import milan from "@/assets/photos/cities/milan.webp";
import osaka from "@/assets/photos/cities/osaka.webp";
import paris from "@/assets/photos/cities/paris.webp";
import pattaya from "@/assets/photos/pattaya.webp";
import phuket from "@/assets/photos/phuket.webp";
import prague from "@/assets/photos/cities/prague.webp";
import seoul from "@/assets/photos/cities/seoul.webp";
import singapore from "@/assets/photos/cities/singapore.webp";
import split from "@/assets/photos/cities/split.webp";
import sydney from "@/assets/photos/cities/sydney.webp";
import tokyo from "@/assets/photos/cities/tokyo.webp";
import venice from "@/assets/photos/cities/venice.webp";

// จำนวนที่พักและราคาเริ่มต้นเป็นตัวเลขตัวอย่าง ของจริงต้องรวมจากที่พักของพันธมิตร (affiliate) กับที่พักที่ทีมงานเพิ่มเอง

export type City = { id: string; name: string; country: string; province?: string; count: number; from: number; photo: StaticImageData };
export type Country = { id: string; name: string; count: number };

/** จุดหมายยอดนิยม หน้าแรกโชว์ 6 เมืองแรก */
export let popularCities: City[] = [
  { id: "pattaya", name: "พัทยา", country: "th", province: "ชลบุรี", count: 2148, from: 1290, photo: pattaya },
  { id: "bangkok", name: "กรุงเทพฯ", country: "th", province: "กรุงเทพมหานคร", count: 5970, from: 1590, photo: bangkok },
  { id: "phuket", name: "ภูเก็ต", country: "th", province: "ภูเก็ต", count: 4312, from: 2450, photo: phuket },
  { id: "chiang-mai", name: "เชียงใหม่", country: "th", province: "เชียงใหม่", count: 2864, from: 1190, photo: chiangmai },
  { id: "hua-hin", name: "หัวหิน", country: "th", province: "ประจวบคีรีขันธ์", count: 1127, from: 1750, photo: huahin },
  { id: "bang-saen", name: "บางแสน", country: "th", province: "ชลบุรี", count: 318, from: 990, photo: bangsaen },
  { id: "tokyo", name: "โตเกียว", country: "jp", count: 6420, from: 3150, photo: tokyo },
  { id: "osaka", name: "โอซาก้า", country: "jp", count: 4185, from: 2480, photo: osaka },
  { id: "seoul", name: "โซล", country: "kr", count: 3760, from: 2290, photo: seoul },
  { id: "singapore", name: "สิงคโปร์", country: "sg", count: 1240, from: 4350, photo: singapore },
  { id: "hong-kong", name: "ฮ่องกง", country: "hk", count: 1385, from: 3680, photo: hongKong },
  { id: "bali", name: "บาหลี", country: "id", count: 7240, from: 1420, photo: bali },
];

/** จุดหมายน่าสนใจ */
export let moreCities: City[] = [
  { id: "sydney", name: "ซิดนีย์", country: "au", count: 2315, from: 4290, photo: sydney },
  { id: "budapest", name: "บูดาเปสต์", country: "hu", count: 3180, from: 2150, photo: budapest },
  { id: "milan", name: "มิลาน", country: "it", count: 4460, from: 3890, photo: milan },
  { id: "paris", name: "ปารีส", country: "fr", count: 6930, from: 4720, photo: paris },
  { id: "ho-chi-minh", name: "โฮจิมินห์", country: "vn", count: 3540, from: 1080, photo: hoChiMinh },
  { id: "split", name: "สปลิต", country: "hr", count: 2790, from: 2640, photo: split },
  { id: "london", name: "ลอนดอน", country: "gb", count: 7120, from: 4980, photo: london },
  { id: "istanbul", name: "อิสตันบูล", country: "tr", count: 5260, from: 1860, photo: istanbul },
  { id: "venice", name: "เวนิส", country: "it", count: 3075, from: 4410, photo: venice },
  { id: "prague", name: "ปราก", country: "cz", count: 2940, from: 2320, photo: prague },
  { id: "cape-town", name: "เคปทาวน์", country: "za", count: 3410, from: 2070, photo: capeTown },
  { id: "athens", name: "เอเธนส์", country: "gr", count: 3625, from: 2560, photo: athens },
];

export let cities = [...popularCities, ...moreCities];
export const getCity = (id: string | null | undefined) => cities.find((c) => c.id === id);

/** เรียงตามจำนวนที่พัก รหัสประเทศตาม ISO 3166-1 */
export let countries: Country[] = [
  { id: "it", name: "อิตาลี", count: 214300 },
  { id: "us", name: "สหรัฐอเมริกา", count: 198600 },
  { id: "es", name: "สเปน", count: 162400 },
  { id: "fr", name: "ฝรั่งเศส", count: 158900 },
  { id: "cn", name: "จีน", count: 147200 },
  { id: "gb", name: "สหราชอาณาจักร", count: 118500 },
  { id: "de", name: "เยอรมนี", count: 104700 },
  { id: "in", name: "อินเดีย", count: 96300 },
  { id: "hr", name: "โครเอเชีย", count: 92800 },
  { id: "br", name: "บราซิล", count: 81500 },
  { id: "gr", name: "กรีซ", count: 63900 },
  { id: "jp", name: "ญี่ปุ่น", count: 58400 },
  { id: "th", name: "ไทย", count: 54200 },
  { id: "pl", name: "โปแลนด์", count: 52600 },
  { id: "au", name: "ออสเตรเลีย", count: 49100 },
  { id: "id", name: "อินโดนีเซีย", count: 47800 },
  { id: "pt", name: "โปรตุเกส", count: 45300 },
  { id: "at", name: "ออสเตรีย", count: 40600 },
  { id: "mx", name: "เม็กซิโก", count: 36900 },
  { id: "tr", name: "ตุรกี", count: 35200 },
  { id: "vn", name: "เวียดนาม", count: 33700 },
  { id: "my", name: "มาเลเซีย", count: 30400 },
  { id: "ar", name: "อาร์เจนตินา", count: 29800 },
  { id: "ge", name: "จอร์เจีย", count: 28100 },
  { id: "ca", name: "แคนาดา", count: 27500 },
  { id: "za", name: "แอฟริกาใต้", count: 26900 },
  { id: "cl", name: "ชิลี", count: 24200 },
  { id: "ro", name: "โรมาเนีย", count: 22700 },
  { id: "ph", name: "ฟิลิปปินส์", count: 21600 },
  { id: "co", name: "โคลอมเบีย", count: 20900 },
  { id: "hu", name: "ฮังการี", count: 20300 },
  { id: "cz", name: "สาธารณรัฐเช็ก", count: 19800 },
  { id: "lk", name: "ศรีลังกา", count: 19200 },
  { id: "nl", name: "เนเธอร์แลนด์", count: 18700 },
  { id: "ch", name: "สวิตเซอร์แลนด์", count: 18100 },
  { id: "bg", name: "บัลแกเรีย", count: 16400 },
  { id: "kr", name: "เกาหลีใต้", count: 15900 },
  { id: "dk", name: "เดนมาร์ก", count: 15200 },
  { id: "nz", name: "นิวซีแลนด์", count: 14800 },
  { id: "tw", name: "ไต้หวัน", count: 14300 },
  { id: "ma", name: "โมร็อกโก", count: 13700 },
  { id: "be", name: "เบลเยียม", count: 13100 },
  { id: "me", name: "มอนเตเนโกร", count: 12600 },
  { id: "ie", name: "ไอร์แลนด์", count: 11800 },
  { id: "pe", name: "เปรู", count: 11200 },
  { id: "fi", name: "ฟินแลนด์", count: 10500 },
  { id: "se", name: "สวีเดน", count: 10100 },
  { id: "rs", name: "เซอร์เบีย", count: 9700 },
  { id: "cy", name: "ไซปรัส", count: 9300 },
  { id: "ae", name: "สหรัฐอาหรับเอมิเรตส์", count: 8900 },
  { id: "cr", name: "คอสตาริกา", count: 8200 },
  { id: "no", name: "นอร์เวย์", count: 7600 },
  { id: "kh", name: "กัมพูชา", count: 7100 },
  { id: "sk", name: "สโลวาเกีย", count: 6700 },
  { id: "al", name: "แอลเบเนีย", count: 6300 },
  { id: "ke", name: "เคนยา", count: 5900 },
  { id: "si", name: "สโลวีเนีย", count: 5600 },
  { id: "la", name: "ลาว", count: 4800 },
  { id: "hk", name: "ฮ่องกง", count: 1620 },
  { id: "sg", name: "สิงคโปร์", count: 1480 },
];
/** เรียกจาก settings.ts เมื่อผู้ดูแลแก้จุดหมายในหลังบ้าน */
export function setPlaces(next: { popularCities: City[]; moreCities: City[]; countries: Country[] }) {
  // ต้องกำหนดทีละตัว เพราะ Turbopack ไม่ส่งค่าใหม่ออกไปถ้ากำหนดแบบ destructuring
  popularCities = next.popularCities;
  moreCities = next.moreCities;
  countries = next.countries;
  cities = [...popularCities, ...moreCities];
}
export const getCountry = (id: string | null | undefined) => countries.find((c) => c.id === id);

/** ชื่อประเทศภาษาไทย ใช้ได้แม้ประเทศนั้นไม่อยู่ในรายการ */
export const countryName = (id: string) => getCountry(id)?.name ?? new Intl.DisplayNames(["th"], { type: "region" }).of(id.toUpperCase()) ?? id;

/** "โตเกียว · ญี่ปุ่น" หรือชื่อเดียวถ้าเมืองกับประเทศชื่อเดียวกัน */
export function placeText(cityId: string) {
  const city = getCity(cityId)!;
  const country = getCountry(city.country)!.name;
  return city.name === country ? country : `${city.name} · ${country}`;
}

/** ประเทศ > จังหวัด > เมือง สำหรับ breadcrumb โดยไม่ซ้ำชื่อเดียวกัน เช่น สิงคโปร์ */
export function placeCrumbs(city: City) {
  const country = getCountry(city.country)!.name;
  const href = `/th/hotels?country=${city.country}`;
  return [country, city.province].filter((label) => label && label !== city.name).map((label) => ({ label: label!, href }));
}

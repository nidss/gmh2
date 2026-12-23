"use client";

import type { StaticImageData } from "next/image";
import logo from "@/assets/brand/logo.svg";
import hero from "@/assets/photos/hero.webp";
import styleFamily from "@/assets/photos/style-family.webp";
import stylePet from "@/assets/photos/style-pet.webp";
import stylePool from "@/assets/photos/style-pool.webp";
import styleSea from "@/assets/photos/style-sea.webp";
import { content as firstContent, setContent, type Content } from "./content";
import { amenityFilters, amenityNames, defaultHotels, providerIds, providers, setCatalog, type Amenity, type Hotel, type Offer, type Provider, type ProviderId } from "./data";
import { privacy, setLegal, terms, type Block, type Legal } from "./legal";
import { cities, countries, popularCities, setPlaces, type City, type Country } from "./places";
import { photos } from "./photos";
import { hotelReviews, setReviews } from "./reviews";
import { createStore } from "./store";
import { findUpload } from "./uploads";

// ค่าที่ผู้ดูแลแก้ เก็บเฉพาะกลุ่มที่ต่างจากค่าเริ่มต้นใน localStorage ของเบราว์เซอร์นั้น
// มี server แล้วให้เปลี่ยน siteStore เป็นการเรียก API ส่วนอื่นใช้ต่อได้

export type PhotoItem = { id: string; name: string; group: "ที่พัก" | "เมือง" | "หน้าเว็บ" | "อัปโหลด"; src: StaticImageData };

/** รูปที่มากับเว็บ อ้างด้วย id เพราะชื่อไฟล์จริงเปลี่ยนทุกครั้งที่ build */
export const library: PhotoItem[] = [
  ...Object.entries(photos).map(([id, src]): PhotoItem => {
    const own = defaultHotels.find((h) => h.photo === src);
    const shot = defaultHotels.flatMap((h) => h.gallery).find((g) => g.src === src);
    return { id, src, group: "ที่พัก", name: own?.name ?? shot?.alt ?? id };
  }),
  ...cities.map((c): PhotoItem => ({ id: `city-${c.id}`, src: c.photo, group: "เมือง", name: c.name })),
  { id: "hero", src: hero, group: "หน้าเว็บ", name: "รูปใหญ่หน้าแรก" },
  { id: "logo", src: logo, group: "หน้าเว็บ", name: "โลโก้" },
  { id: "style-sea", src: styleSea, group: "หน้าเว็บ", name: "สไตล์ติดทะเล" },
  { id: "style-pool", src: stylePool, group: "หน้าเว็บ", name: "สไตล์สระว่ายน้ำ" },
  { id: "style-family", src: styleFamily, group: "หน้าเว็บ", name: "สไตล์ครอบครัว" },
  { id: "style-pet", src: stylePet, group: "หน้าเว็บ", name: "สไตล์สัตว์เลี้ยง" },
];
// รูปที่อัปโหลดใช้เวลาโหลดครู่หนึ่ง ระหว่างนั้นเว้นว่าง ไม่เอารูปอื่นมาแทน
const blank: StaticImageData = { src: "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==", width: 4, height: 3 };
/** หารูปจากรหัส ทั้งรูปที่มากับเว็บและรูปที่อัปโหลด (up-…) */
export const photoOf = (id: string) => (library.find((p) => p.id === id) ?? findUpload(id))?.src ?? blank;
const idOf = (src: StaticImageData) => library.find((p) => p.src === src)!.id;

export type HotelData = Omit<Hotel, "photo" | "gallery" | "featured"> & { photo: string; gallery: { photo: string; alt: string; category: string }[]; on: boolean };
export type CityData = Omit<City, "photo"> & { photo: string; popular: boolean; on: boolean };
export type CountryData = Country & { on: boolean };
export type AmenityData = { id: Amenity; name: string; filter: boolean };
export type ProviderData = Provider & { id: ProviderId; on: boolean };
/** body: บรรทัดว่างคั่นย่อหน้า ขึ้นต้น "- " คือรายการ และ **คำ** คือหัวข้อของรายการ */
export type LegalData = { title: string; intro: string; updated: string; sections: { title: string; body: string }[] };

export type Site = Content & {
  hotels: HotelData[];
  cities: CityData[];
  countries: CountryData[];
  amenities: AmenityData[];
  /** รีวิวที่ซ่อน เขียนเป็น "รหัสที่พัก#ลำดับ" */
  hiddenReviews: string[];
  providers: ProviderData[];
  privacy: LegalData;
  terms: LegalData;
};

const toText = (b: Block) =>
  typeof b === "string" ? b : b.map((i) => (typeof i === "string" ? `- ${i}` : `- **${i[0]}** ${i[1]}`)).join("\n");
export const toBlocks = (body: string): Block[] =>
  body.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean).map((part) =>
    part.startsWith("- ")
      ? part.split("\n").map((line) => {
          const [, lead, text] = line.match(/^- \*\*(.+?)\*\*\s*(.*)$/) ?? [];
          return lead ? ([lead, text] as [string, string]) : line.replace(/^- /, "");
        })
      : part,
  );
const legalData = (l: Legal): LegalData => ({ title: l.title, intro: l.intro, updated: l.updated, sections: l.sections.map((s) => ({ title: s.title, body: s.blocks.map(toText).join("\n\n") })) });

/** ค่าเริ่มต้นทั้งหมด อ่านจากไฟล์ข้อมูลตอนโหลดครั้งแรก ก่อนมีใครแก้ */
export const defaults: Site = {
  ...firstContent,
  hotels: defaultHotels.map(({ featured: _, ...h }) => ({ ...h, photo: idOf(h.photo), gallery: h.gallery.map((g) => ({ photo: idOf(g.src), alt: g.alt, category: g.category })), on: true })),
  cities: cities.map((c) => ({ ...c, photo: `city-${c.id}`, popular: popularCities.includes(c), on: true })),
  countries: countries.map((c) => ({ ...c, on: true })),
  amenities: amenityFilters.map((id) => ({ id, name: amenityNames[id], filter: true })),
  hiddenReviews: [],
  providers: providerIds.map((id) => ({ id, ...providers[id], on: true })),
  privacy: legalData(privacy),
  terms: legalData(terms),
};
/** รีวิวทั้งหมดก่อนซ่อน หลังบ้านใช้ตัวนี้ */
export const allReviews = hotelReviews;
const first = { privacy, terms };

export const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** ชุดค่าตั้ง: เก็บเฉพาะกลุ่มที่ต่างจากค่าเริ่มต้น */
export function createSettings<T extends object>(key: string, defaults: T, revive?: (o: Partial<T>) => Partial<T>) {
  const store = createStore<Partial<T>>(key, {}, revive, true);
  const keep = (o: Partial<T>, test: (k: keyof T) => boolean) => Object.fromEntries(Object.entries(o).filter(([k]) => test(k as keyof T))) as Partial<T>;
  return {
    store,
    defaults,
    merge: (o: Partial<T>): T => ({ ...defaults, ...o }),
    save: (changes: Partial<T>) => store.set((o) => { const all = { ...o, ...changes }; return keep(all, (k) => !same(all[k], defaults[k])); }),
    reset: (keys: (keyof T)[]) => store.set((o) => keep(o, (k) => !keys.includes(k))),
  };
}
export type Settings<T extends object> = ReturnType<typeof createSettings<T>>;
export const site = createSettings<Site>("gmh.site", defaults);

// direct.ts ใช้ createSettings จากไฟล์นี้ จึงให้ SiteProvider ส่งฟังก์ชันเข้ามาแทนการ import กลับ
export type DirectSource = { key: string; has: (hotel: string) => boolean; offers: (hotel: string) => Offer[] };

/** offers อ่านใหม่ทุกครั้ง เพราะราคาของโรงแรมที่ดีลตรงขึ้นกับวันที่ผู้ใช้เลือก */
export const toHotel = ({ offers, ...h }: HotelData, featured = false, more: (hotel: string) => Offer[] = () => []): Hotel => ({ ...h, get offers() { return [...offers, ...more(h.id)]; }, featured, photo: photoOf(h.photo), gallery: h.gallery.map((g) => ({ src: photoOf(g.photo), alt: g.alt, category: g.category })) });

let applied = "";
let version = 0;
/** ใส่ค่าที่แก้ลงในข้อมูลกลางที่หน้าเว็บอ่าน คืนเลขรุ่นที่เปลี่ยนทุกครั้งที่ค่าเปลี่ยน */
export function applySite(o: Partial<Site>, direct: DirectSource) {
  const values = JSON.stringify(o) + direct.key;
  // รูปที่อัปโหลดโหลดเสร็จทีหลัง ต้องวาดใหม่เมื่อรูปที่ใช้อยู่พร้อม
  const text = values + [...new Set(values.match(/up-\w+/g))].filter(findUpload);
  if (text === applied) return version;
  applied = text;
  const s = site.merge(o);
  // ปิดประเทศแล้วเมืองและที่พักในประเทศนั้นหายไปด้วย ไม่งั้นหน้าเว็บจะลิงก์ไปที่ที่ไม่มี
  const openCountries = s.countries.filter((c) => c.on);
  const openCities = s.cities.filter((c) => c.on && openCountries.some((x) => x.id === c.country));
  const city = ({ popular: _, on: __, ...c }: CityData): City => ({ ...c, photo: photoOf(c.photo) });
  const on = s.providers.filter((p) => p.on).map((p) => p.id);
  setPlaces({ popularCities: openCities.filter((c) => c.popular).map(city), moreCities: openCities.filter((c) => !c.popular).map(city), countries: openCountries });
  setCatalog({
    providerIds: on,
    providers: Object.fromEntries(s.providers.map((p) => [p.id, p])) as unknown as Record<ProviderId, Provider>,
    amenityNames: Object.fromEntries(s.amenities.map((a) => [a.id, a.name])) as Record<Amenity, string>,
    amenityFilters: s.amenities.filter((a) => a.filter).map((a) => a.id),
    hotels: s.hotels
      .filter((h) => h.on && openCities.some((c) => c.id === h.city))
      .map((h) => toHotel({ ...h, offers: h.offers.filter((x) => on.includes(x.provider as ProviderId)) }, s.recommended.pool.includes(h.id), direct.offers))
      .filter((h) => h.offers.length > 0 || direct.has(h.id)),
  });
  setReviews(Object.fromEntries(Object.entries(allReviews).map(([id, r]) => [id, r && { ...r, list: r.list.filter((_, i) => !s.hiddenReviews.includes(`${id}#${i}`)) }])));
  setLegal(Object.fromEntries((["privacy", "terms"] as const).map((k) => [k, { ...first[k], ...s[k], sections: s[k].sections.map((x) => ({ title: x.title, blocks: toBlocks(x.body) })) }])) as { privacy: Legal; terms: Legal });
  setContent(s);
  return ++version;
}

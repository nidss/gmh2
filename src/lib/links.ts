import { content } from "./content";
import { countries, moreCities, popularCities } from "./places";

export type LinkGroup = { title: string; links: [label: string, href: string][] };

const cityLinks = (list: typeof popularCities) => list.map((c): [string, string] => [c.name, `/th/hotels?city=${c.id}`]);

const help = (): LinkGroup["links"] => content.footer.help.filter((l) => l.on).map((l) => [l.label, l.href]);

export const footerGroups = (): LinkGroup[] => [
  { title: "จุดหมาย", links: cityLinks(popularCities.slice(0, content.footer.cities)) },
  { title: "ช่วยเหลือ", links: [...help(), ["Sitemap", "/th/sitemap"]] },
];

export const sitemapGroups = (): LinkGroup[] => [
  { title: "ค้นหาที่พัก", links: [["หน้าแรก", "/th"], ["ที่พักทั้งหมด", "/th/hotels?all=1"], ["จุดหมายทั้งหมด", "/th/hotels"]] },
  { title: "การใช้งานของคุณ", links: [["ที่บันทึก", "/th/saved"], ["ดูล่าสุด", "/th/recent"], ["ค้นหาล่าสุด", "/th/searches"]] },
  { title: "ช่วยเหลือ", links: help() },
  { title: "จุดหมายยอดนิยม", links: cityLinks(popularCities) },
  { title: "จุดหมายน่าสนใจ", links: cityLinks(moreCities) },
  { title: "ประเทศ", links: countries.map((c) => [c.name, `/th/hotels?country=${c.id}`]) },
];

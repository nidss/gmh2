import {
  Banknote, Building2, CalendarCheck, ChartNoAxesCombined, CircleQuestionMark, Earth, FileText, Globe, Handshake, History, House, Images, KeyRound, LayoutDashboard, ListChecks, Mail, MapPin,
  Network, PanelBottom, RefreshCw, ScanSearch, Settings, ShieldCheck, Sparkles, Star, UserRound, UsersRound, type LucideIcon,
} from "lucide-react";
import type { Area } from "@/lib/office";

export type Item = { path: string; name: string; Icon: LucideIcon; area: Area | null };

export const menu: { title: string; items: Item[] }[] = [
  { title: "", items: [{ path: "", name: "ภาพรวม", Icon: LayoutDashboard, area: null }] },
  {
    title: "ที่พักและจุดหมาย",
    items: [
      { path: "hotels", name: "ที่พัก", Icon: Building2, area: "hotels" },
      { path: "cities", name: "เมือง", Icon: MapPin, area: "hotels" },
      { path: "countries", name: "ประเทศ", Icon: Earth, area: "hotels" },
      { path: "amenities", name: "สิ่งอำนวยความสะดวก", Icon: ListChecks, area: "hotels" },
      { path: "reviews", name: "รีวิว", Icon: Star, area: "hotels" },
    ],
  },
  {
    title: "เว็บจองและ affiliate",
    items: [
      { path: "providers", name: "เว็บจอง", Icon: Network, area: "partners" },
      { path: "fetch", name: "การดึงราคา", Icon: RefreshCw, area: "partners" },
      { path: "reports", name: "รายงานคลิก", Icon: ChartNoAxesCombined, area: "reports" },
    ],
  },
  {
    title: "โรงแรมที่ดีลตรง",
    items: [
      { path: "direct", name: "สัญญาโรงแรม", Icon: Handshake, area: "direct" },
      { path: "bookings", name: "การจอง", Icon: CalendarCheck, area: "direct" },
      { path: "payouts", name: "โอนเงินให้โรงแรม", Icon: Banknote, area: "direct" },
    ],
  },
  {
    title: "หน้าเว็บและเนื้อหา",
    items: [
      { path: "home", name: "หน้าแรก", Icon: House, area: "content" },
      { path: "recommended", name: "ที่พักแนะนำ", Icon: Sparkles, area: "content" },
      { path: "faq", name: "คำถามที่พบบ่อย", Icon: CircleQuestionMark, area: "content" },
      { path: "footer", name: "ท้ายเว็บและการติดต่อ", Icon: PanelBottom, area: "content" },
      { path: "legal", name: "นโยบายและข้อตกลง", Icon: FileText, area: "content" },
      { path: "seo", name: "SEO", Icon: ScanSearch, area: "content" },
      { path: "languages", name: "ภาษา", Icon: Globe, area: "content" },
      { path: "media", name: "คลังรูป", Icon: Images, area: "content" },
    ],
  },
  {
    title: "ผู้ใช้และระบบ",
    items: [
      { path: "members", name: "สมาชิก", Icon: UsersRound, area: "users" },
      { path: "admins", name: "ผู้ดูแล", Icon: UserRound, area: "users" },
      { path: "roles", name: "สิทธิ์ตามบทบาท", Icon: ShieldCheck, area: "system" },
      { path: "general", name: "ตั้งค่าทั่วไป", Icon: Settings, area: "system" },
      { path: "login", name: "เข้าสู่ระบบและอีเมล", Icon: KeyRound, area: "system" },
      { path: "log", name: "ประวัติการแก้ไข", Icon: History, area: "system" },
    ],
  },
];

/** หน้าที่ไม่อยู่ในเมนู เปิดจากหน้าแม่ */
export const subPages: Item[] = [
  { path: "hotels/edit", name: "แก้ไขที่พัก", Icon: Building2, area: "hotels" },
  { path: "hotels/new", name: "เพิ่มที่พัก", Icon: Building2, area: "hotels" },
  { path: "cities/edit", name: "แก้ไขเมือง", Icon: MapPin, area: "hotels" },
  { path: "providers/edit", name: "ตั้งค่าเว็บจอง", Icon: Network, area: "partners" },
  { path: "direct/new", name: "เพิ่มสัญญา", Icon: Handshake, area: "direct" },
  { path: "direct/edit", name: "สัญญาโรงแรม", Icon: Handshake, area: "direct" },
  { path: "bookings/view", name: "รายละเอียดการจอง", Icon: CalendarCheck, area: "direct" },
  { path: "admins/invite", name: "เชิญผู้ดูแล", Icon: Mail, area: "users" },
];
export const pages = [...menu.flatMap((g) => g.items), ...subPages];
export const findPage = (path: string) => pages.find((p) => p.path === path);

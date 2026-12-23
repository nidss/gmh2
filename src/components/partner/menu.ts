import { BadgeCheck, Banknote, BedDouble, Building2, CalendarCheck, CalendarDays, LayoutDashboard, Settings, type LucideIcon } from "lucide-react";

export type PartnerItem = { path: string; name: string; Icon: LucideIcon; /** พนักงานต้อนรับเข้าได้ */ front?: boolean };
export const partnerMenu: { title: string; items: PartnerItem[] }[] = [
  {
    title: "งานประจำวัน",
    items: [
      { path: "", name: "ภาพรวม", Icon: LayoutDashboard, front: true },
      { path: "bookings", name: "การจอง", Icon: CalendarCheck, front: true },
      { path: "calendar", name: "ปฏิทินราคา", Icon: CalendarDays, front: true },
    ],
  },
  {
    title: "โรงแรมของคุณ",
    items: [
      { path: "rooms", name: "ห้องพัก", Icon: BedDouble },
      { path: "hotel", name: "ข้อมูลโรงแรม", Icon: Building2 },
      { path: "income", name: "รายรับ", Icon: Banknote },
      { path: "settings", name: "ตั้งค่า", Icon: Settings },
    ],
  },
];
const subPages: PartnerItem[] = [
  { path: "bookings/view", name: "รายละเอียดการจอง", Icon: CalendarCheck, front: true },
  { path: "rooms/edit", name: "แก้ไขห้องพัก", Icon: BedDouble },
  { path: "join", name: "รับคำเชิญ", Icon: BadgeCheck, front: true },
];
export const partnerPages = [...partnerMenu.flatMap((g) => g.items), ...subPages];

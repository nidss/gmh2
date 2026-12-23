"use client";

import { Lock } from "lucide-react";
import Link from "next/link";
import { type ComponentType } from "react";
import { accessOf, office, roles, session } from "@/lib/office";
import { useMounted } from "@/lib/store";
import { useUploads } from "@/lib/uploads";
import { Toaster } from "../ui";
import { AdminBooking, AdminBookings, DealEdit, DealList, DealNew, Payouts } from "./Direct";
import { Frame } from "./Frame";
import { findPage, menu } from "./menu";
import { Faq, Footer, HomePage, Languages, LegalEditor, Media, Recommended, SeoPage } from "./Content";
import { HotelEdit, HotelList, HotelNew } from "./Hotels";
import { ClickReport, FetchPage, ProviderEdit, ProviderList } from "./Partners";
import { Amenities, CityEdit, CityList, CountryList, ReviewList } from "./Places";
import { Login, Overview } from "./Start";
import { AdminList, General, Invite, LoginSettings, LogPage, Members, Roles } from "./System";
import { button, Page } from "./ui";

const screens: Record<string, ComponentType> = {
  "": Overview,
  hotels: HotelList, "hotels/edit": HotelEdit, "hotels/new": HotelNew, cities: CityList, "cities/edit": CityEdit, countries: CountryList, amenities: Amenities, reviews: ReviewList,
  providers: ProviderList, "providers/edit": ProviderEdit, fetch: FetchPage, reports: ClickReport,
  direct: DealList, "direct/new": DealNew, "direct/edit": DealEdit, bookings: AdminBookings, "bookings/view": AdminBooking, payouts: Payouts,
  home: HomePage, recommended: Recommended, faq: Faq, footer: Footer, legal: LegalEditor, seo: SeoPage, languages: Languages, media: Media,
  members: Members, admins: AdminList, "admins/invite": Invite, roles: Roles, general: General, login: LoginSettings, log: LogPage,
};
const url = (path: string) => `/th/admin${path && `/${path}`}`;

export function Shell({ path }: { path: string }) {
  const mounted = useMounted();
  useUploads();
  const role = session.use();
  const access = accessOf(office.store.use(), role ?? "viewer");

  // บทบาทอยู่ในเบราว์เซอร์ ไฟล์ static จึงยังไม่รู้ว่าจะโชว์อะไร
  if (!mounted) return <main className="min-h-screen bg-canvas" />;
  if (!role) return <><Login /><Toaster /></>;

  const page = findPage(path)!;
  const level = page.area ? access[page.area] : 1;
  const Screen = level ? screens[path] : NoAccess;
  return (
    <Frame
      groups={menu.map((g) => ({ title: g.title, items: g.items.filter((i) => !i.area || access[i.area]).map((i) => ({ ...i, href: url(i.path) })) }))}
      label="เมนูหลังบ้าน"
      home="/th/admin"
      here={path.split("/")[0]}
      access={{ level: page.area ? level : 2, area: page.area ?? "system", who: roles[role].name }}
      onLogout={() => session.set(null)}
    >
      <Screen key={path} />
    </Frame>
  );
}

function NoAccess() {
  return (
    <Page title="ไม่มีสิทธิ์เข้าหน้านี้">
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-tint text-link"><Lock size={28} /></span>
        <h2 className="mt-2 text-[20px]/[30px] font-bold">บทบาทของคุณเข้าหน้านี้ไม่ได้</h2>
        <p className="max-w-[400px] text-[15px]/[24px] text-balance text-muted">ถ้าต้องใช้หน้านี้ ให้ขอเจ้าของเว็บเปลี่ยนบทบาทหรือเปิดสิทธิ์ให้</p>
        <Link href="/th/admin" className={`${button.primary} mt-3`}>กลับไปหน้าภาพรวม</Link>
      </div>
    </Page>
  );
}

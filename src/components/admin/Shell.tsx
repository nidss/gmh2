"use client";

import { Lock, LogOut, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState, type ComponentType } from "react";
import { office, session, type Role } from "@/lib/office";
import { useMounted } from "@/lib/store";
import { Logo } from "../Brand";
import { Toaster } from "../ui";
import { findPage, menu } from "./menu";
import { Faq, Footer, HomePage, Languages, LegalEditor, Media, Recommended, SeoPage } from "./Content";
import { HotelEdit, HotelList, HotelNew } from "./Hotels";
import { ClickReport, FetchPage, ProviderEdit, ProviderList } from "./Partners";
import { Amenities, CityEdit, CityList, CountryList, ReviewList } from "./Places";
import { Login, Overview } from "./Start";
import { AdminList, General, Invite, LoginSettings, LogPage, Members, Roles } from "./System";
import { Access, button, confirm, ConfirmHost, Page, unsaved } from "./ui";

const screens: Record<string, ComponentType> = {
  "": Overview,
  hotels: HotelList, "hotels/edit": HotelEdit, "hotels/new": HotelNew, cities: CityList, "cities/edit": CityEdit, countries: CountryList, amenities: Amenities, reviews: ReviewList,
  providers: ProviderList, "providers/edit": ProviderEdit, fetch: FetchPage, reports: ClickReport,
  home: HomePage, recommended: Recommended, faq: Faq, footer: Footer, legal: LegalEditor, seo: SeoPage, languages: Languages, media: Media,
  members: Members, admins: AdminList, "admins/invite": Invite, roles: Roles, general: General, login: LoginSettings, log: LogPage,
};
const url = (path: string) => `/th/admin${path && `/${path}`}`;

export function Shell({ path }: { path: string }) {
  const mounted = useMounted();
  const role = session.use();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const at = usePathname();
  useEffect(() => setOpen(false), [at]);

  // กดลิงก์ขณะมีค่าที่ยังไม่บันทึก ถามก่อนออกจากหน้า
  useEffect(() => {
    const onClick = async (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (!unsaved.now || !a || a.target === "_blank" || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      e.stopPropagation();
      if (!(await confirm({ title: "ออกโดยไม่บันทึก?", text: "ค่าที่แก้ในหน้านี้ยังไม่ได้บันทึก ถ้าออกตอนนี้ค่าจะหายไป", action: "ออกจากหน้านี้", danger: true }))) return;
      unsaved.now = false;
      const { pathname, search } = new URL(a.href);
      router.push(pathname.replace(process.env.NEXT_PUBLIC_BASE_PATH ?? "", "") + search);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  // บทบาทอยู่ในเบราว์เซอร์ ไฟล์ static จึงยังไม่รู้ว่าจะโชว์อะไร
  if (!mounted) return <main className="min-h-screen bg-canvas" />;
  if (!role) return <><Login /><Toaster /></>;

  const page = findPage(path)!;
  const access = office.merge(office.store.get()).access[role];
  const level = page.area ? access[page.area] : 1;
  const Screen = level ? screens[path] : NoAccess;
  return (
    <Access value={{ level: page.area ? level : 2, area: page.area ?? "system", openMenu: () => setOpen(true) }}>
      <div className="flex min-h-screen bg-canvas">
        {open && <button type="button" aria-label="ปิดเมนู" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-ink/40 lg:hidden" />}
        <Sidebar path={path} role={role} open={open} onClose={() => setOpen(false)} />
        <div className="flex min-w-0 flex-1 flex-col">
          <Suspense><Screen key={path} /></Suspense>
        </div>
      </div>
      <ConfirmHost />
      <Toaster />
    </Access>
  );
}

function Sidebar({ path, role, open, onClose }: { path: string; role: Role; open: boolean; onClose: () => void }) {
  const access = office.merge(office.store.use()).access[role];
  const here = path.split("/")[0];
  return (
    <aside className={`w-[248px] shrink-0 flex-col border-r border-line bg-white max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 lg:sticky lg:top-0 lg:flex lg:h-screen ${open ? "flex" : "max-lg:hidden"}`}>
      <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-line pr-2 pl-5">
        <Link href="/th/admin"><Logo width={132} /></Link>
        <button type="button" aria-label="ปิดเมนู" onClick={onClose} className="grid size-10 place-items-center rounded-full hover:bg-soft lg:hidden"><X size={20} /></button>
      </div>
      <nav aria-label="เมนูหลังบ้าน" className="flex flex-1 flex-col gap-3.5 overflow-y-auto px-3 py-4 [scrollbar-width:thin]">
        {menu.map((g) => {
          const items = g.items.filter((i) => !i.area || access[i.area]);
          if (!items.length) return null;
          return (
            <div key={g.title}>
              {g.title && <h2 className="px-3 pb-1 text-[13px]/[20px] text-muted">{g.title}</h2>}
              <ul>
                {items.map(({ path: p, name, Icon }) => (
                  <li key={p}>
                    <Link href={url(p)} aria-current={p === here ? "page" : undefined} className={`flex h-9 items-center gap-2.5 rounded-[9px] px-3 text-[14px]/[22px] ${p === here ? "bg-tint font-semibold text-link" : "hover:bg-soft"}`}><Icon size={17} />{name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>
      <div className="shrink-0 border-t border-line p-3">
        <button type="button" onClick={async () => { if (!unsaved.now || (await confirm({ title: "ออกโดยไม่บันทึก?", text: "ค่าที่แก้ในหน้านี้ยังไม่ได้บันทึก ถ้าออกตอนนี้ค่าจะหายไป", action: "ออกจากระบบ", danger: true }))) session.set(null); }} className="flex h-10 w-full items-center gap-2.5 rounded-[9px] px-3 text-[14px]/[22px] hover:bg-soft"><LogOut size={17} />ออกจากระบบ</button>
      </div>
    </aside>
  );
}

function NoAccess() {
  return (
    <Page title="ไม่มีสิทธิ์เข้าหน้านี้">
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-tint text-link"><Lock size={28} /></span>
        <h2 className="mt-2 text-[20px]/[30px] font-bold">บทบาทของคุณเข้าหน้านี้ไม่ได้</h2>
        <p className="max-w-[400px] text-[15px]/[24px] text-muted">ถ้าต้องใช้หน้านี้ ให้ขอเจ้าของเว็บเปลี่ยนบทบาทหรือเปิดสิทธิ์ให้</p>
        <Link href="/th/admin" className={`${button.primary} mt-3`}>กลับไปหน้าภาพรวม</Link>
      </div>
    </Page>
  );
}

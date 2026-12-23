"use client";

import { LogOut, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { Logo } from "../Brand";
import { Toaster } from "../ui";
import { Access, confirm, ConfirmHost, unsaved } from "./ui";

type Props = {
  groups: { title: string; items: { path: string; href: string; name: string; Icon: LucideIcon; count?: number }[] }[];
  label: string;
  home: string;
  /** path ของเมนูที่เปิดอยู่ */
  here: string;
  /** ข้อความใต้โลโก้ เช่น ชื่อโรงแรม */
  title?: ReactNode;
  access: Omit<ComponentProps<typeof Access>["value"], "openMenu">;
  onLogout: () => void;
  children: ReactNode;
};

const leaveText = "ค่าที่แก้ในหน้านี้ยังไม่ได้บันทึก ถ้าออกตอนนี้ค่าจะหายไป";

/** โครงหน้าที่มีเมนูซ้าย ใช้ทั้งหลังบ้านของทีมงานและหน้าของโรงแรม */
export function Frame({ groups, label, home, here, title, access, onLogout, children }: Props) {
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
      if (!(await confirm({ title: "ออกโดยไม่บันทึก?", text: leaveText, action: "ออกจากหน้านี้", danger: true }))) return;
      unsaved.now = false;
      const { pathname, search } = new URL(a.href);
      router.push(pathname.replace(process.env.NEXT_PUBLIC_BASE_PATH ?? "", "") + search);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  const logout = async () => {
    if (!unsaved.now || (await confirm({ title: "ออกโดยไม่บันทึก?", text: leaveText, action: "ออกจากระบบ", danger: true }))) onLogout();
  };
  return (
    <Access value={{ ...access, openMenu: () => setOpen(true) }}>
      <div className="flex min-h-screen bg-canvas">
        {open && <button type="button" aria-label="ปิดเมนู" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-ink/40 lg:hidden" />}
        <aside className={`w-[248px] shrink-0 flex-col border-r border-line bg-white max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 lg:sticky lg:top-0 lg:flex lg:h-screen ${open ? "flex" : "max-lg:hidden"}`}>
          <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-line pr-2 pl-5">
            <Link href={home}><Logo width={132} /></Link>
            <button type="button" aria-label="ปิดเมนู" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full hover:bg-soft lg:hidden"><X size={20} /></button>
          </div>
          {title && <div className="border-b border-line px-5 py-3.5">{title}</div>}
          <nav aria-label={label} className="flex flex-1 flex-col gap-1.5 overflow-y-auto px-3 py-3 [scrollbar-width:thin]">
            {groups.map((g) => g.items.length > 0 && (
              <div key={g.title} className="border-line not-first:border-t not-first:pt-2">
                {g.title && <h2 className="px-3 pb-1 text-[13px]/[20px] font-bold text-ink">{g.title}</h2>}
                <ul>
                  {g.items.map(({ path: p, href, name, Icon, count }) => (
                    <li key={p}>
                      <Link href={href} aria-current={p === here ? "page" : undefined} className={`flex h-9 items-center gap-2.5 rounded-[9px] px-3 text-[14px]/[22px] ${p === here ? "bg-tint font-semibold text-link" : "hover:bg-soft"}`}>
                        <Icon size={17} />{name}
                        {Boolean(count) && <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[12px] font-semibold text-white">{count}<span className="sr-only"> รายการรอจัดการ</span></span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <div className="shrink-0 border-t border-line p-3">
            <button type="button" onClick={logout} className="flex h-10 w-full items-center gap-2.5 rounded-[9px] px-3 text-[14px]/[22px] hover:bg-soft"><LogOut size={17} />ออกจากระบบ</button>
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col"><Suspense>{children}</Suspense></div>
      </div>
      <ConfirmHost />
      <Toaster />
    </Access>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { FooterLinks } from "@/components/Footer";
import { Crumbs } from "@/components/ui";
import { sitemapGroups } from "@/lib/links";

export const metadata: Metadata = { title: "Sitemap" };

export default function Page() {
  return (
    <>
      <main className="bg-canvas">
        <div className="wrap pt-7 pb-20">
          <Crumbs gap={9} items={[{ label: "หน้าแรก", href: "/th" }, { label: "Sitemap" }]} />
          <h1 className="pt-[22px] text-[30px]/[44px] font-bold md:text-[38px]/[54px]">Sitemap</h1>
          {sitemapGroups.map((g) => (
            <section key={g.title} className="mt-8 border-t border-line pt-6">
              <h2 className="text-[20px]/[30px] font-bold">{g.title}</h2>
              <ul className="grid grid-cols-2 gap-x-6 pt-2 md:grid-cols-4 lg:grid-cols-6">
                {g.links.map(([label, href]) => (
                  <li key={href}><Link href={href} className="block py-2 text-[15px]/[24px] text-muted hover:text-link">{label}</Link></li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <FooterLinks />
    </>
  );
}

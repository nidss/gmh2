import type { Metadata } from "next";
import { FooterLinks } from "@/components/Footer";
import { SitemapPage } from "@/components/SitemapPage";

export const metadata: Metadata = { title: "Sitemap" };

export default function Page() {
  return (
    <>
      <SitemapPage />
      <FooterLinks />
    </>
  );
}

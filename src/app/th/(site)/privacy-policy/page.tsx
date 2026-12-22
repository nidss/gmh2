import type { Metadata } from "next";
import { FooterLinks } from "@/components/Footer";
import { LegalPage } from "@/components/LegalPage";
import { privacy } from "@/lib/legal";

export const metadata: Metadata = { title: privacy.title };

export default function Page() {
  return (
    <>
      <LegalPage doc={privacy} />
      <FooterLinks />
    </>
  );
}

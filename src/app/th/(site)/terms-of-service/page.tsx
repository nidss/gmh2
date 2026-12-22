import type { Metadata } from "next";
import { FooterLinks } from "@/components/Footer";
import { LegalPage } from "@/components/LegalPage";
import { terms } from "@/lib/legal";

export const metadata: Metadata = { title: terms.title };

export default function Page() {
  return (
    <>
      <LegalPage doc={terms} />
      <FooterLinks />
    </>
  );
}

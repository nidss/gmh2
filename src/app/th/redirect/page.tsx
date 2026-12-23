import type { Metadata } from "next";
import { Suspense } from "react";
import { Redirect } from "@/components/Redirect";
import { SiteProvider } from "@/components/SiteProvider";

export const metadata: Metadata = { title: "กำลังพาไปเว็บจอง", robots: { index: false } };

export default function Page() {
  return (
    <SiteProvider>
      <Suspense>
        <Redirect />
      </Suspense>
    </SiteProvider>
  );
}

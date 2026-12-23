import type { Metadata } from "next";
import { Suspense } from "react";
import { HotelView } from "@/components/HotelPage";

const title = "รายละเอียดที่พัก";
export const metadata: Metadata = { title, robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<main className="min-h-screen" />}>
      <HotelView pageTitle={title} />
    </Suspense>
  );
}

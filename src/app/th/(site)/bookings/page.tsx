import type { Metadata } from "next";
import { Suspense } from "react";
import { MyBookings } from "@/components/booking/MyBookings";

export const metadata: Metadata = { title: "การจองของฉัน", robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<main className="min-h-screen" />}>
      <MyBookings />
    </Suspense>
  );
}

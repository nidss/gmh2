import type { Metadata } from "next";
import { Suspense } from "react";
import { MyBooking } from "@/components/booking/MyBookings";

export const metadata: Metadata = { title: "รายละเอียดการจอง", robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<main className="min-h-screen" />}>
      <MyBooking />
    </Suspense>
  );
}

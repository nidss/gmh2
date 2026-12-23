import type { Metadata } from "next";
import { Suspense } from "react";
import { Book } from "@/components/booking/Book";

export const metadata: Metadata = { title: "จองห้องพัก", robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<main className="min-h-screen" />}>
      <Book />
    </Suspense>
  );
}

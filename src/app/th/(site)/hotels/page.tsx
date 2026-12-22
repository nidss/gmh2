import type { Metadata } from "next";
import { Suspense } from "react";
import { Results } from "@/components/Results";

export const metadata: Metadata = { title: "ผลการค้นหาที่พัก" };

export default function Page() {
  return (
    <Suspense fallback={<main className="min-h-screen" />}>
      <Results />
    </Suspense>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { Results } from "@/components/Results";

const title = "ผลการค้นหาที่พัก";
export const metadata: Metadata = { title };

export default function Page() {
  return (
    <Suspense fallback={<main className="min-h-screen" />}>
      <Results pageTitle={title} />
    </Suspense>
  );
}

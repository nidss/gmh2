import type { Metadata } from "next";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "ที่พักที่ดูล่าสุด" };

export default function Page() {
  return <Library tab="recent" />;
}

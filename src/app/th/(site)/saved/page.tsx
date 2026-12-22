import type { Metadata } from "next";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "ที่พักที่บันทึก" };

export default function Page() {
  return <Library tab="saved" />;
}

import type { Metadata } from "next";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "การค้นหาล่าสุด" };

export default function Page() {
  return <Library tab="searches" />;
}

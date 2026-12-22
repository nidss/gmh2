import type { Metadata } from "next";
import { Suspense } from "react";
import { ForgotPassword } from "@/components/ForgotPassword";

export const metadata: Metadata = { title: "ลืมรหัสผ่าน" };

export default function Page() {
  return (
    <Suspense fallback={<main className="min-h-[745px] bg-canvas" />}>
      <ForgotPassword />
    </Suspense>
  );
}

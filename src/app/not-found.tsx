import Link from "next/link";
import { Logo } from "@/components/Brand";
import { btn } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-content-center justify-items-center gap-5 px-4 text-center">
      <Logo />
      <h1 className="text-[24px]/[36px] font-medium">ไม่พบหน้านี้</h1>
      <Link href="/th" className={`${btn} h-11 rounded-[11px] px-[18px] text-[14px]`}>กลับหน้าแรก</Link>
    </main>
  );
}

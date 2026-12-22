import Link from "next/link";

// เว็บเป็นไฟล์ static จึง redirect ไปหน้าภาษาไทยด้วย meta refresh แทน redirect ของเซิร์ฟเวอร์
export default function Root() {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return (
    <main className="grid min-h-screen place-items-center">
      <meta httpEquiv="refresh" content={`0; url=${base}/th/`} />
      <Link href="/th" className="font-semibold text-link">ไปหน้าแรก Go More Hub</Link>
    </main>
  );
}

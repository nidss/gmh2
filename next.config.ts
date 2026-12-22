import type { NextConfig } from "next";

// GitHub Pages เสิร์ฟเว็บใต้ /gmh2 จึงรับ base path จาก workflow ส่วนตอน dev ใช้ราก "/"
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  images: { unoptimized: true },
};

export default nextConfig;

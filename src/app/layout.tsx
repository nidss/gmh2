import "@fontsource-variable/anuphan";
import "@fontsource-variable/inter";
import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { default: "Go More Hub · เทียบราคาที่พักในที่เดียว", template: "%s · Go More Hub" },
  description: "ดูราคาที่พักจากหลายเว็บพร้อมกัน แล้วเลือกดีลที่คุ้มที่สุด",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="th" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}

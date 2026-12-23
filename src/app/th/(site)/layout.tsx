import type { ReactNode } from "react";
import { CookieBar } from "@/components/CookieBar";
import { FooterBar } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LoginDialog } from "@/components/LoginDialog";
import { SiteProvider } from "@/components/SiteProvider";
import { Tracking } from "@/components/Tracking";
import { Toaster } from "@/components/ui";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <SiteProvider>
      <Tracking />
      <Header />
      {children}
      <FooterBar />
      <LoginDialog />
      <Toaster />
      <CookieBar />
    </SiteProvider>
  );
}

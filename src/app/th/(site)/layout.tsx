import type { ReactNode } from "react";
import { FooterBar } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LoginDialog } from "@/components/LoginDialog";
import { SiteProvider } from "@/components/SiteProvider";
import { Toaster } from "@/components/ui";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <SiteProvider>
      <Header />
      {children}
      <FooterBar />
      <LoginDialog />
      <Toaster />
    </SiteProvider>
  );
}

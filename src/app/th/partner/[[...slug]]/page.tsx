import type { Metadata } from "next";
import { Suspense } from "react";
import { partnerPages } from "@/components/partner/menu";
import { PartnerShell } from "@/components/partner/Shell";

type Props = { params: Promise<{ slug?: string[] }> };

export const dynamicParams = false;
export const generateStaticParams = () => partnerPages.map(({ path }) => ({ slug: path ? path.split("/") : [] }));

const pathOf = async (params: Props["params"]) => ((await params).slug ?? []).join("/");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = await pathOf(params);
  return { title: `${partnerPages.find((p) => p.path === path)?.name} · สำหรับโรงแรม`, robots: { index: false, follow: false } };
}

export default async function Page({ params }: Props) {
  return <Suspense fallback={<main className="min-h-screen bg-canvas" />}><PartnerShell path={await pathOf(params)} /></Suspense>;
}

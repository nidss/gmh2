import type { Metadata } from "next";
import { findPage, pages } from "@/components/admin/menu";
import { Shell } from "@/components/admin/Shell";

type Props = { params: Promise<{ slug?: string[] }> };

export const dynamicParams = false;
export const generateStaticParams = () => pages.map(({ path }) => ({ slug: path ? path.split("/") : [] }));

const pathOf = async (params: Props["params"]) => ((await params).slug ?? []).join("/");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${findPage(await pathOf(params))?.name} · หลังบ้าน`, robots: { index: false, follow: false } };
}

export default async function Page({ params }: Props) {
  return <Shell path={await pathOf(params)} />;
}

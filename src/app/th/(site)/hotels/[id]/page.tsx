import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HotelPage } from "@/components/HotelPage";
import { getHotel, hotels } from "@/lib/data";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => hotels.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const hotel = getHotel((await params).id);
  return { title: hotel?.name, description: hotel?.overview };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  if (!getHotel(id)) notFound();
  return <HotelPage id={id} />;
}

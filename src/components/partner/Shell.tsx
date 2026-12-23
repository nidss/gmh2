"use client";

import { useRouter } from "next/navigation";
import type { ComponentType } from "react";
import { dealNames, direct, partnerRoles, partnerSession, useBookings, type Deal } from "@/lib/direct";
import { useMounted } from "@/lib/store";
import { useUploads } from "@/lib/uploads";
import { BookingDetail, BookingList, useHotelName } from "../admin/BookingDesk";
import { Frame } from "../admin/Frame";
import { Badge, Card, Empty, Page, TextLink } from "../admin/ui";
import { Toaster } from "../ui";
import { Calendar } from "./Calendar";
import { HotelInfo, Income, PartnerSettings } from "./House";
import { partnerMenu, partnerPages } from "./menu";
import { RoomEdit, RoomList } from "./Rooms";
import { Join, PartnerLogin, PartnerOverview } from "./Start";

const screens: Record<string, ComponentType<{ deal: Deal }>> = {
  "": PartnerOverview, calendar: Calendar, rooms: RoomList, "rooms/edit": RoomEdit, hotel: HotelInfo, income: Income, settings: PartnerSettings,
  bookings: ({ deal }) => <BookingList side="hotel" hotel={deal.id} />,
  "bookings/view": ({ deal }) => <BookingDetail side="hotel" hotel={deal.id} />,
};

export function PartnerShell({ path }: { path: string }) {
  const mounted = useMounted();
  useUploads();
  const router = useRouter();
  const me = partnerSession.use();
  const { deals } = direct.merge(direct.store.use());
  const name = useHotelName();
  const waiting = useBookings().filter((b) => b.hotel === me?.hotel && b.status === "pending").length;
  if (!mounted) return <main className="min-h-screen bg-canvas" />;
  if (path === "join") return <><Join /><Toaster /></>;
  const deal = deals.find((d) => d.id === me?.hotel);
  if (!me || !deal || deal.status === "invited") return <><PartnerLogin /><Toaster /></>;

  const page = partnerPages.find((p) => p.path === path)!;
  const front = me.role === "front";
  const Screen = screens[path];
  return (
    <Frame
      groups={partnerMenu.map((g) => ({ title: g.title, items: g.items.filter((i) => !front || i.front).map((i) => ({ ...i, href: `/th/partner${i.path && `/${i.path}`}`, count: i.path === "bookings" ? waiting : 0 })) }))}
      label="เมนูโรงแรม"
      home="/th/partner"
      here={path.split("/")[0]}
      title={<><p className="text-[15px]/[24px] font-bold">{name(deal.id)}</p><span className="mt-1.5 block"><Badge tone={dealNames[deal.status].tone}>{dealNames[deal.status].name}</Badge></span></>}
      access={{ level: 2, area: "direct", who: partnerRoles[me.role] }}
      onLogout={() => { partnerSession.set(null); router.push("/th/partner"); }}
    >
      {front && !page.front ? <Page title={page.name}><Card><Empty>หน้านี้เปิดได้เฉพาะเจ้าของโรงแรม <TextLink href="/th/partner">กลับไปหน้าภาพรวม</TextLink></Empty></Card></Page> : <Screen key={path} deal={deal} />}
    </Frame>
  );
}

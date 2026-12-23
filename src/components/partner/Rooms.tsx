"use client";

import { Pencil, Plus } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { baht, hotelHref } from "@/lib/data";
import { useBookings, type Deal, type Room } from "@/lib/direct";
import { Card, Cell, confirm, EditButton, Empty, Field, IconButton, Input, Page, PhotoField, RemoveButton, Row, SaveBar, Select, Table, TextLink, Thumb, Toggle, usePages } from "../admin/ui";
import { toast } from "../ui";
import { useDeal } from "./deal";

const roomUrl = (id: string) => `/th/partner/rooms/edit?id=${id}`;
const cancelOptions: [string, string][] = [["7", "ยกเลิกฟรีถึง 7 วันก่อนเข้าพัก"], ["3", "ยกเลิกฟรีถึง 3 วันก่อนเข้าพัก"], ["1", "ยกเลิกฟรีถึง 1 วันก่อนเข้าพัก"], ["", "คืนเงินไม่ได้"]];

export function RoomList({ deal: { id } }: { deal: Deal }) {
  const router = useRouter();
  const { draft, deal, set } = useDeal(id, "แก้รายการห้องพัก");
  const waiting = useBookings().filter((b) => b.hotel === id && ["pending", "confirmed", "staying"].includes(b.status));
  const { rows, pager } = usePages(deal.rooms, 10);
  const remove = async (r: Room) => {
    // ห้องที่ยังมีคนจองอยู่ลบไม่ได้ ไม่งั้นการจองจะไม่มีห้องให้อ้างถึง
    if (waiting.some((b) => b.room === r.id)) return toast("ห้องนี้ยังมีการจองอยู่ ให้ปิดขายแทนการลบ");
    if (await confirm({ title: "ลบห้องนี้?", text: `${r.name} และราคาในปฏิทินจะหายไปหลังกดบันทึก`, action: "ลบห้อง", danger: true })) set({ rooms: deal.rooms.filter((x) => x.id !== r.id) });
  };
  return (
    <Page title="ห้องพัก" preview={hotelHref(id)} about="ห้องที่เปิดขายจะโชว์ในหน้าที่พักคู่กับราคาจากเว็บจองอื่น" actions={<EditButton kind="primary" disabled={draft.dirty} onClick={() => router.push(roomUrl("new"))}><Plus size={17} />เพิ่มห้อง</EditButton>}>
      <Card flush className="overflow-hidden">
        {deal.rooms.length ? (
          <Table min={820} head={["ห้อง", "ราคาปกติ", "ศุกร์และเสาร์", "จำนวน", "เปิดขาย", <span key="a" className="sr-only">จัดการ</span>]}>
            {rows.map((r) => (
              <Row key={r.id}>
                <Cell at={1} span={2}><span className="flex items-center gap-3"><Thumb id={r.photo} /><span><span className="block text-[15px]"><TextLink href={roomUrl(r.id)}>{r.name}</TextLink></span><span className="block text-muted">{r.beds} · {r.guests} คน</span><span className="block text-muted md:hidden">{r.units} ห้องต่อคืน</span></span></span></Cell>
                <Cell at={3} label="ราคาปกติ" className="font-semibold">{baht(r.price, 0)}</Cell>
                <Cell at={4} label="ศุกร์และเสาร์" className="font-semibold">{baht(r.weekend, 0)}</Cell>
                <Cell at={6} className="whitespace-nowrap max-md:hidden">{r.units} ห้อง</Cell>
                <Cell at={2} end><Toggle on={r.on} onChange={(on) => set({ rooms: deal.rooms.map((x) => (x.id === r.id ? { ...x, on } : x)) })} label={`เปิดขาย ${r.name}`} /></Cell>
                <Cell at={5} end><span className="flex justify-end max-md:-mr-2"><IconButton label={`แก้ไข ${r.name}`} disabled={draft.dirty} onClick={() => router.push(roomUrl(r.id))}><Pencil size={17} /></IconButton><RemoveButton name={r.name} onClick={() => remove(r)} /></span></Cell>
              </Row>
            ))}
          </Table>
        ) : <Empty>ยังไม่มีห้อง เพิ่มห้องแรกเพื่อเริ่มตั้งราคา</Empty>}
        {pager}
      </Card>
      <SaveBar draft={draft} />
    </Page>
  );
}

const blank: Room = { id: "", name: "", photo: "", beds: "เตียงใหญ่ 1 เตียง", guests: 2, units: 1, price: 0, weekend: 0, breakfast: false, freeDays: 3, on: true };

export function RoomEdit({ deal: { id } }: { deal: Deal }) {
  const params = useSearchParams();
  const router = useRouter();
  const roomId = params.get("id") ?? "";
  const isNew = roomId === "new";
  const { draft, deal, set } = useDeal(id, isNew ? "เพิ่มห้องพัก" : "แก้ห้องพัก");
  // ห้องใหม่ใช้รหัสชั่วคราวระหว่างกรอก แล้วเปลี่ยนเป็นรหัสจริงตอนบันทึก
  const r = deal.rooms.find((x) => x.id === roomId) ?? (isNew ? { ...blank, id: "new" } : undefined);
  const back = { href: "/th/partner/rooms", label: "ห้องพัก" };
  if (!r) return <Page title="ไม่พบห้องนี้" back={back}><Card><Empty>ห้องนี้อาจถูกลบไปแล้ว</Empty></Card></Page>;
  const put = (patch: Partial<Room>) => set({ rooms: deal.rooms.some((x) => x.id === r.id) ? deal.rooms.map((x) => (x.id === r.id ? { ...x, ...patch } : x)) : [...deal.rooms, { ...r, ...patch }] });
  const num = (key: "price" | "weekend" | "units" | "guests") => ({ inputMode: "numeric" as const, value: r[key] || "", onChange: (e: { target: { value: string } }) => put({ [key]: Number(e.target.value.replace(/\D/g, "")) }) });
  const error = !r.name.trim() ? "ใส่ชื่อห้องก่อนบันทึก" : !r.price || !r.weekend ? "ใส่ราคาทั้งสองช่อง" : !r.units || !r.guests ? "ใส่จำนวนห้องและจำนวนคน" : !r.photo ? "อัปโหลดรูปห้องก่อนบันทึก" : undefined;
  const save = () => {
    if (!isNew) return draft.save();
    const fresh = `room-${Date.now().toString(36)}`;
    // ตั้งรหัสจริงแล้วบันทึกตรง เพราะค่าที่ set ไปยังไม่ทันเข้า draft
    draft.saveWith({ deals: draft.value.deals.map((d) => (d.id === id ? { ...d, rooms: d.rooms.map((x) => (x.id === "new" ? { ...x, id: fresh } : x)) } : d)) });
    router.push("/th/partner/rooms");
  };
  return (
    <Page title={isNew ? r.name || "เพิ่มห้อง" : r.name || "ไม่มีชื่อ"} back={back} preview={hotelHref(id)}>
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Card title="ข้อมูลห้อง">
            <Field label="ชื่อห้อง"><Input value={r.name} onChange={(e) => put({ name: e.target.value })} placeholder="เช่น ห้องวิวทะเล" /></Field>
            <Field label="เตียง"><Input value={r.beds} onChange={(e) => put({ beds: e.target.value })} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="พักได้สูงสุด (คนต่อห้อง)"><Input {...num("guests")} /></Field>
              <Field label="ห้องที่ให้ขายต่อคืน" hint="กันไว้ขายหน้าโรงแรมได้ ไม่ต้องใส่ทั้งหมด"><Input {...num("units")} /></Field>
            </div>
          </Card>
          <Card title="ราคาและเงื่อนไข" about="ราคาต่อคืนต่อห้อง รวมภาษีและค่าบริการแล้ว แก้เฉพาะบางวันได้ที่ปฏิทินราคา">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="วันอาทิตย์ถึงพฤหัสบดี (บาท)"><Input {...num("price")} /></Field>
              <Field label="วันศุกร์และเสาร์ (บาท)"><Input {...num("weekend")} /></Field>
            </div>
            {r.price > 0 && <p className="rounded-xl bg-soft px-4 py-3 text-[14px]/[22px]">ขายได้ {baht(r.price, 0)} หักค่าคอมมิชชัน {deal.commission}% คุณได้รับ <b>{baht(r.price - Math.round((r.price * deal.commission) / 100), 0)}</b></p>}
            <Field label="การยกเลิก" hint="การจองที่รับไปแล้วใช้เงื่อนไขเดิม"><Select value={r.freeDays ?? ""} onChange={(e) => put({ freeDays: e.target.value ? Number(e.target.value) : null })} options={cancelOptions} /></Field>
            <Toggle on={r.breakfast} onChange={(breakfast) => put({ breakfast })} label="รวมอาหารเช้า" text="รวมอาหารเช้า" />
          </Card>
        </div>
        <div className="flex flex-col gap-5">
          <Card title="การขาย"><Toggle on={r.on} onChange={(on) => put({ on })} label="เปิดขายห้องนี้" text={<>เปิดขายห้องนี้<span className="block text-[13px]/[20px] text-muted">ปิดแล้วการจองเดิมยังอยู่</span></>} /></Card>
          <Card title="รูปห้อง"><PhotoField label="ใช้ในหน้าจอง" id={r.photo} onChange={(photo) => put({ photo })} /></Card>
        </div>
      </div>
      <SaveBar draft={{ ...draft, save }} error={error} />
    </Page>
  );
}

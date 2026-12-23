"use client";

import { ChevronRight, Phone } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { use, useState } from "react";
import { baht } from "@/lib/data";
import { formatDate, formatRange, nightsBetween, todayIso } from "@/lib/dates";
import { accept, cancel, checkInGuest, checkOutGuest, decline, direct, leftText, money, noShow, payNames, payText, useBookings, type Booking, type Deal } from "@/lib/direct";
import { addLog } from "@/lib/office";
import { site } from "@/lib/settings";
import { guestText } from "@/lib/store";
import { cancelText, Facts, PriceLines, StatusBadge, Timeline } from "../booking/parts";
import { card, Checkbox, toast } from "../ui";
import { Access, button, Card, Cell, confirm, EditButton, Empty, Field, Modal, Page, Row, SearchInput, Select, Table, Tabs, TextLink, useEditable, usePages } from "./ui";

// การจองของโรงแรมที่ดีลตรง side = "hotel" คือหน้าของโรงแรม "team" คือหลังบ้านของเรา
type Side = "hotel" | "team";
const viewUrl = (side: Side, id: string) => `/th/${side === "hotel" ? "partner" : "admin"}/bookings/view?id=${id}`;
export const useHotelName = () => {
  const { hotels } = site.merge(site.store.use());
  return (id: string) => hotels.find((h) => h.id === id)?.name ?? "ที่พักถูกลบแล้ว";
};

const groups: [string, string, (b: Booking) => boolean][] = [
  ["pending", "รอรับ", (b) => b.status === "pending"],
  ["coming", "กำลังจะมา", (b) => b.status === "confirmed"],
  ["staying", "เข้าพักอยู่", (b) => b.status === "staying"],
  ["past", "เช็กเอาต์แล้ว", (b) => b.status === "done"],
  ["ended", "ยกเลิกหรือไม่สำเร็จ", (b) => ["declined", "expired", "cancelled", "noshow"].includes(b.status)],
];

export function BookingTable({ list, side }: { list: Booking[]; side: Side }) {
  const name = useHotelName();
  return (
    <>
      <div className="max-md:hidden">
        <Table min={side === "team" ? 960 : 820} head={["ผู้จอง", ...(side === "team" ? ["โรงแรม"] : []), "วันเข้าพัก", "ห้อง", "ยอดรวม", "สถานะ", <span key="a" className="sr-only">เปิดดู</span>]}>
          {list.map((b) => (
            <tr key={b.id} className="relative hover:bg-soft">
              <td><Link href={viewUrl(side, b.id)} className="text-[15px] font-semibold text-link after:absolute after:inset-0 hover:underline">{b.guest.name}</Link><span className="block text-muted">{b.id}</span></td>
              {side === "team" && <td>{name(b.hotel)}</td>}
              <td className="whitespace-nowrap">{formatRange(b.checkIn, b.checkOut)}<span className="block text-muted">{nightsBetween(b.checkIn, b.checkOut)} คืน</span></td>
              <td>{b.roomName}<span className="block text-muted">{guestText(b)}</span></td>
              <td className="font-semibold whitespace-nowrap">{baht(b.total, 0)}</td>
              <td className="whitespace-nowrap"><StatusBadge b={b} />{b.status === "pending" && <span className="mt-1 block text-[13px]/[20px] text-muted">{leftText(b)}</span>}</td>
              <td><ChevronRight size={18} className="ml-auto text-muted" /></td>
            </tr>
          ))}
        </Table>
      </div>
      <ul className="border-t border-line md:hidden">
        {list.map((b) => (
          <li key={b.id} className="border-b border-line last:border-0">
            <Link href={viewUrl(side, b.id)} className="flex items-center gap-3 px-5 py-3.5 text-[14px]/[22px]">
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1"><b className="text-[15px]/[24px] font-semibold">{b.guest.name}</b><StatusBadge b={b} /></span>
                {side === "team" && <span className="block">{name(b.hotel)}</span>}
                <span className="block">{formatRange(b.checkIn, b.checkOut)} · {b.roomName}</span>
                <span className="block text-muted">{baht(b.total, 0)}{b.status === "pending" && ` · ${leftText(b)}`}</span>
              </span>
              <ChevronRight size={18} className="text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export function BookingList({ side, hotel }: { side: Side; hotel?: string }) {
  const params = useSearchParams();
  const all = useBookings().filter((b) => !hotel || b.hotel === hotel);
  const name = useHotelName();
  const { deals } = direct.merge(direct.store.use());
  const [text, setText] = useState("");
  const [only, setOnly] = useState("");
  const tab = groups.find(([id]) => id === params.get("tab"))?.[0] ?? "pending";
  const count = (id: string) => all.filter(groups.find(([g]) => g === id)![2]).length;
  const found = all.filter(groups.find(([id]) => id === tab)![2])
    .filter((b) => (!only || b.hotel === only) && `${b.id} ${b.guest.name} ${b.roomName}`.toLowerCase().includes(text.trim().toLowerCase()))
    // งานที่ต้องทำเรียงจากใกล้หมดเวลา ที่จบแล้วเรียงจากล่าสุด
    .sort((a, b) => (tab === "pending" ? a.answerBy - b.answerBy : ["past", "ended"].includes(tab) ? b.checkIn.localeCompare(a.checkIn) : a.checkIn.localeCompare(b.checkIn)));
  const { rows, pager } = usePages(found, 10, { filter: `${tab} ${only} ${text}` });
  return (
    <Page title="การจอง" preview="">
      <Tabs label="สถานะการจอง" items={groups.map(([id, label]) => [id, `${label} ${count(id)}`])} value={tab} onChange={(t) => window.history.replaceState(null, "", `?tab=${t}`)} />
      <Card flush>
        <div className="flex flex-wrap gap-2.5 p-4">
          <SearchInput label="ค้นหาชื่อหรือเลขที่จอง" value={text} onChange={setText} />
          {side === "team" && <Select free aria-label="โรงแรม" value={only} onChange={(e) => setOnly(e.target.value)} className="w-[240px]!" options={[["", "ทุกโรงแรม"], ...deals.filter((d) => all.some((b) => b.hotel === d.id)).map((d): [string, string] => [d.id, name(d.id)])]} />}
        </div>
        {rows.length ? <BookingTable list={rows} side={side} /> : <Empty>{text || only ? "ไม่พบการจองที่ค้นหา" : tab === "pending" ? "ไม่มีคำขอที่รอรับ" : "ยังไม่มีการจองในกลุ่มนี้"}</Empty>}
        {pager}
      </Card>
    </Page>
  );
}

const refuse = ["ห้องเต็มแล้ว", "ห้องปิดซ่อม", "ราคาไม่ถูกต้อง", "รับคำขอพิเศษไม่ได้"];
const cancels = ["ห้องเต็มแล้ว", "โรงแรมปิดชั่วคราว", "ผู้จองขอยกเลิกทางโทรศัพท์", "เหตุผลอื่น"];

export function BookingDetail({ side, hotel }: { side: Side; hotel?: string }) {
  const id = useSearchParams().get("id");
  const { who } = use(Access);
  const ok = useEditable();
  const b = useBookings().find((x) => x.id === id && (!hotel || x.hotel === hotel));
  const name = useHotelName();
  const { deals } = direct.merge(direct.store.use());
  const [ask, setAsk] = useState<"decline" | "cancel" | null>(null);
  const [reason, setReason] = useState("");
  const [close, setClose] = useState(true);
  const back = { href: `/th/${side === "hotel" ? "partner" : "admin"}/bookings`, label: "การจอง" };
  if (!b) return <Page title="ไม่พบการจองนี้" back={back}><Card><Empty>การจองนี้อาจเป็นของโรงแรมอื่น</Empty></Card></Page>;

  const deal = deals.find((d) => d.id === b.hotel);
  const m = money(b);
  const today = todayIso();
  const did = (done: boolean, text: string) => {
    if (done) addLog(`${text} ${b.id}`, "direct", who);
    toast(done ? `${text}แล้ว` : "ทำไม่ได้ สถานะการจองเพิ่งเปลี่ยน");
  };
  const open = (kind: "decline" | "cancel") => { setReason((kind === "decline" ? refuse : cancels)[0]); setAsk(kind); };
  const finish = () => {
    setAsk(null);
    if (ask === "cancel") return did(cancel(b.id, side, reason), "ยกเลิกการจอง");
    if (reason === refuse[0] && close && deal) direct.save({ deals: deals.map((d) => (d.id === deal.id ? closeDays(d, b) : d)) });
    did(decline(b.id, reason), "ไม่รับการจอง");
  };
  const missing = async () => {
    if (await confirm({ title: "ผู้จองไม่มาเข้าพัก?", text: "ผู้จองจะไม่ได้เงินคืน และโรงแรมได้รับเงินตามปกติหลังหักค่าคอมมิชชัน", action: "ไม่มาเข้าพัก", danger: true })) did(noShow(b.id), "แจ้งว่าไม่มาเข้าพัก");
  };
  const contactOpen = side === "team" || ["confirmed", "staying", "done", "noshow"].includes(b.status);
  return (
    <Page title={`การจอง ${b.id}`} back={back} preview={side === "team" ? `/th/bookings/view?id=${b.id}` : ""}>
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="flex flex-wrap items-center gap-2.5"><b className="text-[20px]/[30px] font-bold">{b.guest.name}</b><StatusBadge b={b} /></p>
            <p className="text-[15px]/[24px] text-muted">{side === "team" && `${name(b.hotel)} · `}{formatRange(b.checkIn, b.checkOut)} · {b.roomName}</p>
            {b.status === "pending" && <p className="mt-1 text-[14px]/[22px] font-medium text-[#6f4a00]">{leftText(b)} ถ้าไม่ตอบ คำขอจะหมดเวลาและผู้จองได้เงินคืน</p>}
          </div>
          <div className="flex flex-wrap gap-2.5">
            {b.status === "pending" && side === "hotel" && <><EditButton onClick={() => open("decline")}>ไม่รับ</EditButton><EditButton kind="primary" onClick={() => did(accept(b.id, "hotel"), "รับการจอง")}>รับการจอง</EditButton></>}
            {b.status === "pending" && side === "team" && <EditButton onClick={async () => { if (await confirm({ title: "รับแทนโรงแรม?", text: "ใช้เมื่อโรงแรมยืนยันทางโทรศัพท์แล้วว่ามีห้อง ระบบจะบันทึกว่าทีมงานเป็นคนรับ", action: "รับแทนโรงแรม" })) did(accept(b.id, "team"), "รับการจองแทนโรงแรม"); }}>รับแทนโรงแรม</EditButton>}
            {(b.status === "confirmed" || (b.status === "pending" && side === "team")) && <EditButton onClick={() => open("cancel")}>ยกเลิกและคืนเงิน</EditButton>}
            {b.status === "confirmed" && side === "hotel" && b.checkIn < today && <EditButton onClick={missing}>ไม่มาเข้าพัก</EditButton>}
            {b.status === "confirmed" && side === "hotel" && b.checkIn <= today && <EditButton kind="primary" onClick={() => did(checkInGuest(b.id), "เช็กอิน")}>เช็กอิน</EditButton>}
            {b.status === "staying" && side === "hotel" && <EditButton kind="primary" onClick={() => did(checkOutGuest(b.id), "เช็กเอาต์")}>เช็กเอาต์</EditButton>}
          </div>
        </div>
      </Card>
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_360px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Card title="รายละเอียดการเข้าพัก">
            <Facts items={[["ห้อง", b.roomName], ["ผู้เข้าพัก", guestText(b)], ["อาหารเช้า", b.breakfast ? "รวม" : "ไม่รวม"], ["เงื่อนไขยกเลิก", cancelText(b.freeUntil)], ["คำขอถึงโรงแรม", b.note || "ไม่มี"]]} />
          </Card>
          <Card title="ติดต่อผู้จอง">
            {contactOpen ? <Facts items={[["เบอร์โทร", <a key="t" href={`tel:${b.guest.phone}`} className="inline-flex items-center gap-2 text-link hover:underline"><Phone size={16} />{b.guest.phone}</a>], ["อีเมล", b.guest.email]]} /> : <p className="text-[15px]/[24px] text-muted">{b.status === "pending" ? "เห็นเบอร์โทรและอีเมลหลังกดรับการจอง" : "การจองนี้จบแล้ว จึงไม่แสดงข้อมูลติดต่อ"}</p>}
          </Card>
          <Card title="ประวัติ"><Timeline b={b} /></Card>
        </div>
        <Card title="เงินของการจองนี้">
          <PriceLines q={b}>
            <div className="flex justify-between gap-4"><dt className="text-muted">{payNames[b.pay]}</dt><dd className="text-right font-medium">{payText(b)}</dd></div>
            {m.base > 0 && (
              <>
                <div className="flex justify-between gap-4 border-t border-line pt-3"><dt className="text-muted">ค่าคอมมิชชัน {b.commission}%</dt><dd>−{baht(m.fee, 0)}</dd></div>
                <div className="flex justify-between gap-4 font-semibold"><dt>โรงแรมได้รับ</dt><dd>{baht(m.net, 0)}</dd></div>
                <p className="text-[13px]/[20px] text-muted">{b.paid ? "โอนให้โรงแรมแล้ว" : m.due ? "รอโอนในรอบถัดไป" : "โอนหลังเช็กเอาต์"}</p>
              </>
            )}
          </PriceLines>
        </Card>
      </div>
      {ask && (
        <Modal title={ask === "decline" ? "ไม่รับการจองนี้?" : "ยกเลิกการจองนี้?"} onClose={() => setAsk(null)}>
          <p className="text-[15px]/[24px] text-muted">ผู้จองจะได้เงินคืนเต็มจำนวน {baht(b.total, 0)} และเห็นเหตุผลที่เลือก</p>
          <Field label="เหตุผล" className="mt-4"><Select value={reason} onChange={(e) => setReason(e.target.value)} options={(ask === "decline" ? refuse : cancels).map((r) => [r, r])} /></Field>
          {ask === "decline" && reason === refuse[0] && <Checkbox label="ปิดขายห้องนี้ในวันเดียวกันด้วย" className="mt-4 text-[15px]/[24px]" checked={close} onChange={(e) => setClose(e.target.checked)} />}
          <div className="mt-6 flex justify-end gap-2.5">
            <button type="button" onClick={() => setAsk(null)} className={button.plain}>กลับ</button>
            <button type="button" disabled={!ok} onClick={finish} className={button.danger}>{ask === "decline" ? "ไม่รับการจอง" : "ยกเลิกและคืนเงิน"}</button>
          </div>
        </Modal>
      )}
    </Page>
  );
}

/** ปิดขายห้องในทุกคืนของการจองนี้ กันไม่ให้คนถัดไปจองห้องที่เต็มแล้ว */
function closeDays(d: Deal, b: Booking): Deal {
  const days = { ...d.days[b.room] };
  b.nights.forEach((_, i) => {
    const day = new Date(Date.parse(b.checkIn) + i * 86_400_000).toISOString().slice(0, 10);
    days[day] = { ...days[day], closed: true };
  });
  return { ...d, days: { ...d.days, [b.room]: days } };
}

/** ยอดที่โรงแรมได้รับหลังหักค่าคอมมิชชัน */
export const sumNet = (list: Booking[]) => list.reduce((a, b) => a + money(b).net, 0);
export const Tiles = ({ items }: { items: [string, string, string?][] }) => (
  <dl className="grid gap-4 sm:grid-cols-3">
    {items.map(([k, v, more]) => <div key={k} className={`${card} rounded-2xl px-5 py-4`}><dt className="text-[14px]/[22px] text-muted">{k}</dt><dd className="mt-1 text-[26px]/[36px] font-bold tracking-[-0.4px]">{v}</dd>{more && <dd className="text-[13px]/[20px] text-muted">{more}</dd>}</div>)}
  </dl>
);

export function IncomeTable({ list, url }: { list: Booking[]; url: (id: string) => string }) {
  const { rows, pager } = usePages(list, 10);
  return (
    <>
      <Table min={760} head={["การจอง", "เช็กเอาต์", "สถานะ", <span key="t" className="block text-right">ยอดจอง</span>, <span key="f" className="block text-right">ค่าคอมมิชชัน</span>, <span key="n" className="block text-right">โรงแรมได้รับ</span>]}>
        {rows.map((b) => {
          const m = money(b);
          return (
            <Row key={b.id}>
              <Cell at={1} span={2}><TextLink href={url(b.id)}>{b.id}</TextLink><span className="block text-muted">{b.guest.name}<span className="block md:hidden">เช็กเอาต์ {formatDate(b.checkOut)}</span></span></Cell>
              <Cell at={6} className="whitespace-nowrap max-md:hidden">{formatDate(b.checkOut)}</Cell>
              <Cell at={2} end className="max-md:self-start"><StatusBadge b={b} /></Cell>
              <Cell at={3} label="ยอดจอง" className="md:text-right">{baht(m.base, 0)}</Cell>
              <Cell at={4} label="ค่าคอมมิชชัน" className="whitespace-nowrap text-muted md:text-right">−{baht(m.fee, 0)} ({b.commission}%)</Cell>
              <Cell at={5} end label="โรงแรมได้รับ" className="text-right font-semibold">{baht(m.net, 0)}</Cell>
            </Row>
          );
        })}
      </Table>
      {pager}
    </>
  );
}

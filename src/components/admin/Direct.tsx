"use client";

import { Copy, Plus } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { baht, hotelHref } from "@/lib/data";
import { formatDate, todayIso } from "@/lib/dates";
import { dealNames, direct, money, nextPayout, payHotel, payoutNames, useBookings, type Deal, type DealStatus } from "@/lib/direct";
import { addLog } from "@/lib/office";
import { site } from "@/lib/settings";
import { toast } from "../ui";
import { BookingDetail, BookingList, IncomeTable, sumNet, Tiles, useHotelName } from "./BookingDesk";
import { Badge, button, Card, Cell, confirm, EditButton, Empty, Field, Input, Modal, Page, Row, SaveBar, SearchInput, Select, Table, TextArea, TextLink, Thumb, useDraft, usePages } from "./ui";

// ฝั่งทีมงานของโรงแรมที่ดีลตรง: ทำสัญญา เชิญ ตรวจก่อนเปิดขาย ดูการจองทุกโรงแรม และโอนเงิน

const editUrl = (id: string) => `/th/admin/direct/edit?id=${id}`;
const statusOptions = Object.entries(dealNames).map(([id, { name }]): [string, string] => [id, name]);
const answerOptions = [6, 12, 24, 48].map((n): [string, string] => [`${n}`, `ภายใน ${n} ชั่วโมง`]);
const payoutOptions = Object.entries(payoutNames);
const mail = /^\S+@\S+\.\S+$/;

export function DealList() {
  const router = useRouter();
  const name = useHotelName();
  const { hotels } = site.merge(site.store.use());
  const { deals } = direct.merge(direct.store.use());
  const list = useBookings();
  const [text, setText] = useState("");
  const [state, setState] = useState("");
  const found = deals.filter((d) => name(d.id).toLowerCase().includes(text.trim().toLowerCase()) && (!state || d.status === state));
  const { rows, pager } = usePages(found, 10, { filter: `${state} ${text}` });
  return (
    <Page title="สัญญาโรงแรม" preview="" about="โรงแรมที่ขายห้องกับเราโดยตรง ลูกค้าจ่ายผ่านเว็บนี้ โรงแรมตั้งราคาและรับการจองเองที่หน้าสำหรับโรงแรม" actions={<><TextLinkButton href="/th/partner">หน้าสำหรับโรงแรม</TextLinkButton><EditButton kind="primary" onClick={() => router.push("/th/admin/direct/new")}><Plus size={17} />เพิ่มสัญญา</EditButton></>}>
      <Card flush>
        <div className="flex flex-wrap gap-2.5 p-4">
          <SearchInput label="ค้นหาชื่อโรงแรม" value={text} onChange={setText} />
          <Select free aria-label="สถานะ" value={state} onChange={(e) => setState(e.target.value)} className="w-[190px]!" options={[["", "ทุกสถานะ"], ...statusOptions]} />
        </div>
        {rows.length ? (
          <Table min={900} head={["โรงแรม", "สถานะ", "ค่าคอมมิชชัน", "ห้องที่เปิดขาย", "รอรับ", "รอโอน", "สิ้นสุดสัญญา"]}>
            {rows.map((d) => {
              const own = list.filter((b) => b.hotel === d.id);
              return (
                <Row key={d.id}>
                  <Cell at={1} span={3}><span className="flex items-center gap-3"><Thumb id={hotels.find((h) => h.id === d.id)?.photo ?? ""} /><span><span className="block text-[15px]"><TextLink href={editUrl(d.id)}>{name(d.id)}</TextLink></span><span className="text-muted">{d.contact.name}</span></span></span></Cell>
                  <Cell at={2} label="สถานะ"><Badge tone={dealNames[d.status].tone}>{dealNames[d.status].name}</Badge></Cell>
                  <Cell at={3} span={2} label="ค่าคอมมิชชัน">{d.commission}%</Cell>
                  <Cell at={4} label="ห้องที่เปิดขาย">{d.rooms.filter((r) => r.on).length || "ยังไม่มี"}</Cell>
                  <Cell at={5} span={2} label="รอรับ">{own.filter((b) => b.status === "pending").length}</Cell>
                  <Cell at={6} label="รอโอน" className="font-semibold whitespace-nowrap">{baht(sumNet(own.filter((b) => money(b).due)), 0)}</Cell>
                  <Cell at={7} span={2} label="สิ้นสุดสัญญา" className="whitespace-nowrap">{formatDate(d.end)}</Cell>
                </Row>
              );
            })}
          </Table>
        ) : <Empty>ไม่มีสัญญาที่ตรงกับตัวกรอง</Empty>}
        {pager}
      </Card>
    </Page>
  );
}
const TextLinkButton = ({ href, children }: { href: string; children: string }) => <a href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${href}`} target="_blank" className={button.plain}>{children}</a>;

function Terms({ v, put }: { v: Pick<Deal, "commission" | "payout" | "answerHours" | "start" | "end">; put: (patch: Partial<Deal>) => void }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="ค่าคอมมิชชัน (%)" hint="คิดจากยอดที่เข้าพักจริง การจองเดิมใช้อัตราเดิม"><Input inputMode="numeric" value={v.commission || ""} onChange={(e) => put({ commission: Math.min(50, Number(e.target.value.replace(/\D/g, ""))) })} /></Field>
        <Field label="รอบโอนเงินให้โรงแรม"><Select value={v.payout} onChange={(e) => put({ payout: e.target.value as Deal["payout"] })} options={payoutOptions} /></Field>
        <Field label="เริ่มสัญญา"><Input type="date" value={v.start} onChange={(e) => put({ start: e.target.value || v.start })} /></Field>
        <Field label="สิ้นสุดสัญญา"><Input type="date" value={v.end} onChange={(e) => put({ end: e.target.value || v.end })} /></Field>
      </div>
      <Field label="เวลาที่โรงแรมต้องตอบคำขอจอง" hint="เกินเวลานี้คำขอจบเองและผู้จองได้เงินคืนเต็มจำนวน" className="sm:max-w-[calc(50%-8px)]"><Select value={v.answerHours} onChange={(e) => put({ answerHours: Number(e.target.value) })} options={answerOptions} /></Field>
    </>
  );
}
const termsError = (v: Pick<Deal, "commission" | "start" | "end">) => (!v.commission ? "ใส่ค่าคอมมิชชัน" : v.end <= v.start ? "วันสิ้นสุดต้องอยู่หลังวันเริ่ม" : undefined);

export function DealNew() {
  const router = useRouter();
  const preset = useSearchParams().get("hotel") ?? "";
  const { hotels, cities } = site.merge(site.store.use());
  const { deals } = direct.merge(direct.store.use());
  const free = hotels.filter((h) => !deals.some((d) => d.id === h.id));
  const [v, setV] = useState({ id: free.some((h) => h.id === preset) ? preset : "", name: "", email: "", phone: "", commission: 15, payout: "monthly" as Deal["payout"], answerHours: 24, start: todayIso(), end: `${Number(todayIso().slice(0, 4)) + 1}-12-31` });
  const [tried, setTried] = useState(false);
  const put = (patch: Partial<typeof v>) => setV({ ...v, ...patch });
  const create = () => {
    setTried(true);
    if (!v.id || !v.name.trim() || !mail.test(v.email) || termsError(v)) return;
    const { id, name, email, phone, ...terms } = v;
    direct.save({ deals: [{ ...terms, id, status: "invited", open: true, leadDays: 1, checkIn: "14:00", checkOut: "12:00", contact: { name: name.trim(), email, phone }, bank: { bank: "", name: "", number: "" }, rooms: [], days: {}, staff: [] }, ...deals] });
    addLog(`เพิ่มสัญญา ${hotels.find((h) => h.id === id)!.name}`, "direct");
    toast("เพิ่มสัญญาแล้ว ส่งลิงก์คำเชิญให้โรงแรมได้เลย");
    router.push(editUrl(id));
  };
  return (
    <Page title="เพิ่มสัญญา" back={{ href: "/th/admin/direct", label: "สัญญาโรงแรม" }} preview="" about="กรอกตามที่ตกลงกับโรงแรม โรงแรมจะเห็นข้อตกลงนี้และต้องกดยอมรับก่อนเริ่มตั้งค่า">
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Card title="โรงแรม">
            <Field label="ที่พัก" error={tried && !v.id ? "เลือกที่พัก" : undefined} hint="แสดงเฉพาะที่พักที่ยังไม่มีสัญญา"><Select value={v.id} onChange={(e) => put({ id: e.target.value })} options={[["", "เลือกที่พัก"], ...free.map((h): [string, string] => [h.id, `${h.name} · ${cities.find((c) => c.id === h.city)?.name ?? ""}`])]} /></Field>
            <p className="text-[14px]/[22px] text-muted">ไม่มีในรายการ? <TextLink href="/th/admin/hotels/new">เพิ่มที่พักใหม่</TextLink> ก่อน แล้วกลับมาที่หน้านี้</p>
          </Card>
          <Card title="ข้อตกลง"><Terms v={v} put={put} />{tried && termsError(v) && <p role="alert" className="text-[13px]/[20px] text-[#a01323]">{termsError(v)}</p>}</Card>
          <Card title="คนที่จะเชิญ" about="คนนี้จะเป็นเจ้าของบัญชีโรงแรม เพิ่มพนักงานเองได้ทีหลัง">
            <Field label="ชื่อ" error={tried && !v.name.trim() ? "ใส่ชื่อ" : undefined}><Input value={v.name} onChange={(e) => put({ name: e.target.value })} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="อีเมล" error={tried && !mail.test(v.email) ? "ใส่อีเมลให้ถูกต้อง" : undefined}><Input type="email" value={v.email} onChange={(e) => put({ email: e.target.value.trim() })} placeholder="name@example.com" /></Field>
              <Field label="เบอร์โทร"><Input type="tel" value={v.phone} onChange={(e) => put({ phone: e.target.value })} /></Field>
            </div>
          </Card>
        </div>
        <Card title="หลังเพิ่มสัญญา">
          <ol className="flex flex-col gap-3.5 text-[14px]/[22px]">{["ส่งลิงก์คำเชิญให้โรงแรม", "โรงแรมยอมรับข้อตกลง แล้วใส่ห้อง ราคา และบัญชี", "ทีมงานตรวจแล้วกดเปิดขาย", "ห้องขึ้นหน้าเว็บคู่กับราคาจากเว็บจอง"].map((t, i) => <li key={t} className="flex gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-tint text-[13px] font-bold text-link">{i + 1}</span>{t}</li>)}</ol>
        </Card>
      </div>
      <div className="flex gap-2.5">
        <EditButton kind="primary" onClick={create}>เพิ่มสัญญา</EditButton>
        <button type="button" onClick={() => router.push("/th/admin/direct")} className={button.plain}>ยกเลิก</button>
      </div>
    </Page>
  );
}

const steps: [DealStatus, string][] = [["invited", "ส่งคำเชิญ"], ["setup", "โรงแรมตั้งค่า"], ["review", "ทีมงานตรวจ"], ["live", "เปิดขาย"]];

export function DealEdit() {
  const id = useSearchParams().get("id");
  const name = useHotelName();
  const d = useDraft(direct, ["deals"], `แก้สัญญา ${name(id ?? "")}`);
  const list = useBookings().filter((b) => b.hotel === id);
  const [fixing, setFixing] = useState<string | null>(null);
  const deal = d.value.deals.find((x) => x.id === id);
  const { rows: rooms, pager } = usePages(deal?.rooms ?? [], 10, { auto: true });
  const back = { href: "/th/admin/direct", label: "สัญญาโรงแรม" };
  if (!deal) return <Page title="ไม่พบสัญญานี้" back={back} preview=""><Card><Empty>สัญญานี้อาจถูกลบไปแล้ว</Empty></Card></Page>;
  const set = (patch: Partial<Deal>) => d.set({ deals: d.value.deals.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  // เปลี่ยนสถานะมีผลทันที ไม่รวมกับค่าที่กำลังแก้ จึงปิดปุ่มไว้จนกว่าจะบันทึก
  const move = (status: DealStatus, text: string, fix?: string) => {
    direct.save({ deals: direct.merge(direct.store.get()).deals.map((x) => (x.id === id ? { ...x, status, fix } : x)) });
    addLog(`${text} ${name(deal.id)}`, "direct");
    toast(`${text}แล้ว`);
  };
  const sure = async (title: string, text: string, status: DealStatus, action: string) => { if (await confirm({ title, text, action, danger: true })) move(status, action); };
  const link = `${typeof location === "undefined" ? "" : location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/th/partner/join?hotel=${deal.id}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); toast("คัดลอกลิงก์แล้ว"); } catch { toast("คัดลอกไม่สำเร็จ เลือกข้อความในช่องแล้วคัดลอกเอง"); }
  };
  const at = steps.findIndex(([s]) => s === deal.status);
  const answered = list.filter((b) => !["pending"].includes(b.status));
  const taken = answered.filter((b) => !["declined", "expired"].includes(b.status)).length;
  const blocked = d.dirty;
  return (
    <Page title={name(deal.id)} back={back} preview={deal.status === "live" ? hotelHref(deal.id) : ""}>
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          {at >= 0 ? (
            <ol className="flex flex-wrap gap-x-6 gap-y-2 text-[14px]/[22px]">{steps.map(([s, t], i) => <li key={s} aria-current={i === at ? "step" : undefined} className={`flex items-center gap-2 ${i === at ? "font-semibold" : "text-muted"}`}><span className={`grid size-6 place-items-center rounded-full text-[13px] font-bold ${i <= at ? "bg-primary text-white" : "bg-[#eaf0f3]"}`}>{i + 1}</span>{t}</li>)}</ol>
          ) : <Badge tone={dealNames[deal.status].tone}>{dealNames[deal.status].name}</Badge>}
          <div className="flex flex-wrap gap-2.5">
            {deal.status === "review" && <><EditButton disabled={blocked} onClick={() => setFixing("")}>ขอให้แก้ไข</EditButton><EditButton kind="primary" disabled={blocked} onClick={() => move("live", "เปิดขาย")}>อนุมัติและเปิดขาย</EditButton></>}
            {deal.status === "live" && <EditButton disabled={blocked} onClick={() => sure("พักการขาย?", "ห้องจะหายจากหน้าเว็บทันที การจองที่รับไปแล้วยังอยู่ และโรงแรมยังเข้าระบบได้", "paused", "พักการขาย")}>พักการขาย</EditButton>}
            {deal.status === "paused" && <EditButton kind="primary" disabled={blocked} onClick={() => move("live", "เปิดขายอีกครั้ง")}>เปิดขายอีกครั้ง</EditButton>}
            {["live", "paused"].includes(deal.status) && <EditButton disabled={blocked} onClick={() => sure("จบสัญญา?", "ผู้จองใหม่จะจองไม่ได้ การจองที่รับไปแล้วและยอดที่ยังไม่โอนต้องดูแลจนครบ", "ended", "จบสัญญา")}>จบสัญญา</EditButton>}
          </div>
        </div>
        {deal.fix && <p className="rounded-xl bg-[#fff4dc] px-4 py-3 text-[14px]/[22px] text-[#6f4a00]"><b className="font-semibold">รอโรงแรมแก้:</b> {deal.fix}</p>}
      </Card>
      {deal.status === "invited" && (
        <Card title="ลิงก์คำเชิญ" about={`ส่งให้ ${deal.contact.name} ที่ ${deal.contact.email} ระบบยังไม่ส่งอีเมลให้เอง`}>
          <div className="flex gap-2.5"><Input aria-label="ลิงก์คำเชิญ" readOnly value={link} onFocus={(e) => e.target.select()} /><button type="button" onClick={copy} className={`${button.plain} h-11!`}><Copy size={16} />คัดลอก</button></div>
        </Card>
      )}
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_360px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Card title="ข้อตกลง"><Terms v={deal} put={set} /></Card>
          <Card title={`ห้องและราคา (${deal.rooms.length})`} about="โรงแรมเป็นคนตั้งและแก้เอง" flush>
            {rooms.length ? (
              <Table min={600} head={["ห้อง", "ราคาปกติ", "ศุกร์และเสาร์", "จำนวน", "สถานะ"]}>
                {rooms.map((r) => <Row key={r.id}><Cell at={1} span={2}><span className="flex items-center gap-3"><Thumb id={r.photo} className="size-10" /><span className="font-medium">{r.name}</span></span></Cell><Cell at={3} label="ราคาปกติ">{baht(r.price, 0)}</Cell><Cell at={4} label="ศุกร์และเสาร์">{baht(r.weekend, 0)}</Cell><Cell at={5} label="จำนวน" className="whitespace-nowrap">{r.units} ห้อง</Cell><Cell at={2} end><Badge tone={r.on ? "good" : "off"}>{r.on ? "เปิดขาย" : "ปิดอยู่"}</Badge></Cell></Row>)}
              </Table>
            ) : <Empty>โรงแรมยังไม่ได้เพิ่มห้อง</Empty>}
            {pager}
          </Card>
        </div>
        <div className="flex flex-col gap-5">
          <Card title="ผลงาน">
            <dl className="flex flex-col gap-2.5 text-[15px]/[24px]">
              {[["การจองทั้งหมด", `${list.length}`], ["รับการจอง", answered.length ? `${Math.round((taken / answered.length) * 100)}%` : "ยังไม่มี"], ["รอรับ", `${list.filter((b) => b.status === "pending").length}`], ["รอโอน", baht(sumNet(list.filter((b) => money(b).due)), 0)]].map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
            </dl>
          </Card>
          <Card title="ผู้ติดต่อ"><Lines items={[["ชื่อ", deal.contact.name], ["อีเมล", deal.contact.email], ["เบอร์โทร", deal.contact.phone]]} /></Card>
          <Card title="บัญชีรับเงิน">{deal.bank.number ? <Lines items={[["ธนาคาร", deal.bank.bank], ["ชื่อบัญชี", deal.bank.name], ["เลขที่บัญชี", deal.bank.number]]} /> : <p className="text-[15px]/[24px] text-muted">โรงแรมยังไม่ได้ใส่</p>}</Card>
        </div>
      </div>
      <SaveBar draft={d} error={termsError(deal)} />
      {fixing !== null && (
        <Modal title="ขอให้โรงแรมแก้ไข" onClose={() => setFixing(null)}>
          <Field label="สิ่งที่ต้องแก้" hint="โรงแรมเห็นข้อความนี้ในหน้าภาพรวม และส่งตรวจใหม่ได้"><TextArea rows={4} value={fixing} onChange={(e) => setFixing(e.target.value)} /></Field>
          <div className="mt-6 flex justify-end gap-2.5">
            <button type="button" onClick={() => setFixing(null)} className={button.plain}>ยกเลิก</button>
            <button type="button" disabled={!fixing.trim()} onClick={() => { move("setup", "ส่งกลับให้แก้ไข", fixing.trim()); setFixing(null); }} className={button.primary}>ส่งกลับให้แก้ไข</button>
          </div>
        </Modal>
      )}
    </Page>
  );
}
const Lines = ({ items }: { items: [string, string][] }) => <dl className="flex flex-col gap-2.5 text-[15px]/[24px]">{items.map(([k, v]) => <div key={k}><dt className="text-[13px]/[20px] text-muted">{k}</dt><dd className="font-medium wrap-break-word">{v || "ยังไม่ได้ใส่"}</dd></div>)}</dl>;

export const AdminBookings = () => <BookingList side="team" />;
export const AdminBooking = () => <BookingDetail side="team" />;

export function Payouts() {
  const name = useHotelName();
  const { deals } = direct.merge(direct.store.use());
  const list = useBookings();
  const due = list.filter((b) => money(b).due);
  const paid = list.filter((b) => b.paid);
  const fees = [...due, ...paid].reduce((a, b) => a + money(b).fee, 0);
  const pay = async (d: Deal) => {
    const own = due.filter((b) => b.hotel === d.id);
    if (!(await confirm({ title: "บันทึกว่าโอนแล้ว?", text: `${name(d.id)} ${own.length} การจอง รวม ${baht(sumNet(own), 0)} เข้า ${d.bank.bank} ${d.bank.number} โอนจากธนาคารให้เสร็จก่อนกดปุ่มนี้`, action: "บันทึกว่าโอนแล้ว" }))) return;
    payHotel(own.map((b) => b.id));
    addLog(`โอนเงินให้ ${name(d.id)} ${baht(sumNet(own), 0)}`, "direct");
    toast("บันทึกการโอนแล้ว");
  };
  const waiting = deals.filter((d) => due.some((b) => b.hotel === d.id));
  return (
    <Page title="โอนเงินให้โรงแรม" preview="" about="รวมการจองที่เช็กเอาต์แล้ว ไม่มาเข้าพัก หรือยกเลิกแบบไม่คืนเงิน หลังหักค่าคอมมิชชัน">
      <Tiles items={[["รอโอน", baht(sumNet(due), 0), `${waiting.length} โรงแรม`], ["โอนแล้ว", baht(sumNet(paid), 0), `${paid.length} การจอง`], ["ค่าคอมมิชชันที่ได้", baht(fees, 0), "จากการจองที่จบแล้ว"]]} />
      {waiting.map((d) => {
        const own = due.filter((b) => b.hotel === d.id);
        return (
          <Card key={d.id} title={name(d.id)} about={`${d.bank.bank ? `${d.bank.bank} ${d.bank.number} · ${d.bank.name}` : "โรงแรมยังไม่ได้ใส่บัญชี"} · รอบถัดไป ${formatDate(nextPayout(d))}`} action={<span className="flex items-center gap-4"><b className="text-[18px]">{baht(sumNet(own), 0)}</b><EditButton kind="primary" disabled={!d.bank.number} onClick={() => pay(d)}>บันทึกว่าโอนแล้ว</EditButton></span>} flush className="overflow-hidden">
            <IncomeTable list={own} url={(b) => `/th/admin/bookings/view?id=${b}`} />
          </Card>
        );
      })}
      {!waiting.length && <Card><Empty>ไม่มียอดรอโอน</Empty></Card>}
      {paid.length > 0 && <Card title="โอนแล้ว" flush className="overflow-hidden"><IncomeTable list={paid} url={(b) => `/th/admin/bookings/view?id=${b}`} /></Card>}
    </Page>
  );
}

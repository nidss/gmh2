"use client";

import { Eye, Minus, Pencil, Plus } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import apple from "@/assets/brand/apple.svg";
import facebook from "@/assets/brand/facebook.svg";
import google from "@/assets/brand/google.svg";
import line from "@/assets/brand/line.svg";
import type { LoginId } from "@/lib/content";
import { accessOf, addLog, areas, logStore, office, roleIds, roles, samplelog, type Admin, type Area, type Level, type Role } from "@/lib/office";
import { site } from "@/lib/settings";
import { toast } from "../ui";
import { Badge, button, Card, Cell, confirm, EditButton, Empty, Field, initial, Input, Page, PhotoField, RemoveButton, ResetButton, Row, SaveBar, SearchInput, Select, Table, TextArea, Toggle, useDraft, usePages } from "./ui";

const Face = ({ name }: { name: string }) => <span className="grid size-10 shrink-0 place-items-center rounded-full bg-tint text-[15px] font-bold text-link">{initial(name)}</span>;
const Person = ({ name, email }: { name: string; email: string }) => <span className="flex items-center gap-3"><Face name={name} /><span><span className="block text-[15px] font-medium">{name}</span><span className="text-[13px] text-muted">{email}</span></span></span>;

export function Members() {
  const d = useDraft(office, ["members"], "แก้สถานะสมาชิก");
  const { members } = d.value;
  const [text, setText] = useState("");
  const [via, setVia] = useState("");
  const { rows, pager } = usePages(members.filter((m) => `${m.name} ${m.email}`.includes(text.trim().toLowerCase()) && (!via || m.via === via)), 10, { filter: `${via} ${text}` });
  return (
    <Page title="สมาชิก" actions={<ResetButton draft={d} />}>
      <Card flush>
        <div className="flex flex-wrap gap-2.5 p-4">
          <SearchInput label="ค้นหาชื่อหรืออีเมล" value={text} onChange={setText} />
          <Select free aria-label="สมัครด้วย" value={via} onChange={(e) => setVia(e.target.value)} className="w-[180px]!" options={[["", "สมัครด้วยทุกช่องทาง"], ...["Google", "Facebook", "Apple", "LINE", "อีเมล"].map((v): [string, string] => [v, v])]} />
        </div>
        {rows.length ? (
          <Table min={780} head={["สมาชิก", "สมัครด้วย", "วันที่สมัคร", "ที่พักที่บันทึก", "สถานะ", "ใช้งานได้"]}>
            {rows.map((m) => (
              <Row key={m.id}><Cell at={1} span={2}><Person name={m.name} email={m.email} /></Cell><Cell at={3} label="สมัครด้วย">{m.via}</Cell><Cell at={4} span={2} label="วันที่สมัคร" className="whitespace-nowrap">{m.joined}</Cell><Cell at={5} label="ที่พักที่บันทึก">{m.saved}</Cell><Cell at={6} span={2} label="สถานะ"><Badge tone={m.on ? "good" : "bad"}>{m.on ? "ใช้งานได้" : "ถูกระงับ"}</Badge></Cell><Cell at={2} end><Toggle on={m.on} onChange={(on) => d.set({ members: members.map((x) => (x.id === m.id ? { ...x, on } : x)) })} label={`ให้ ${m.name} ใช้งานได้`} /></Cell></Row>
            ))}
          </Table>
        ) : <Empty>ไม่พบสมาชิก</Empty>}
        {pager}
      </Card>
      <SaveBar draft={d} />
    </Page>
  );
}

const states = { active: ["good", "ใช้งานอยู่"], invited: ["warn", "รอตอบรับ"], off: ["off", "ปิดบัญชี"] } as const;
const roleOptions = roleIds.map((r): [string, string] => [r, roles[r].name]);

export function AdminList() {
  const router = useRouter();
  const d = useDraft(office, ["admins"], "แก้รายชื่อผู้ดูแล");
  const { admins } = d.value;
  const { rows, pager } = usePages(admins, 10);
  const owners = admins.filter((a) => a.role === "owner").length;
  const change = (id: string, patch: Partial<Admin>) => d.set({ admins: admins.map((a) => (a.id === id ? { ...a, ...patch } : a)) });
  return (
    <Page title="ผู้ดูแล" actions={<><ResetButton draft={d} /><EditButton kind="primary" onClick={() => router.push("/th/admin/admins/invite")}><Plus size={17} />เชิญผู้ดูแล</EditButton></>}>
      <Card flush className="overflow-hidden">
        <Table min={780} head={["ผู้ดูแล", "บทบาท", "สถานะ", "ใช้งานล่าสุด", <span key="a" className="sr-only">จัดการ</span>]}>
          {rows.map((a) => {
            const last = a.role === "owner" && owners === 1;
            return (
              <Row key={a.id}>
                <Cell at={1} span={2}><Person name={a.name} email={a.email} /></Cell>
                <Cell at={5} span={3} line label="บทบาท" className="md:w-[200px]"><Select aria-label={`บทบาทของ ${a.name}`} disabled={last} value={a.role} onChange={(e) => change(a.id, { role: e.target.value as Role })} options={roleOptions} className="max-md:max-w-[230px]" /></Cell>
                <Cell at={3} label="สถานะ"><Badge tone={states[a.status][0]}>{states[a.status][1]}</Badge></Cell>
                <Cell at={4} span={2} label="ใช้งานล่าสุด" className="md:text-muted">{a.seen}</Cell>
                <Cell at={2} end><span className="flex justify-end"><RemoveButton name={a.name} disabled={last} onClick={async () => { if (await confirm({ title: "ลบผู้ดูแลคนนี้?", text: `${a.name} จะเข้าหลังบ้านไม่ได้หลังกดบันทึก`, action: "ลบผู้ดูแล", danger: true })) d.set({ admins: admins.filter((x) => x.id !== a.id) }); }} /></span></Cell>
              </Row>
            );
          })}
        </Table>
        {pager}
      </Card>
      <p className="text-[14px]/[22px] text-muted">ต้องมีเจ้าของอย่างน้อย 1 คนเสมอ</p>
      <SaveBar draft={d} />
    </Page>
  );
}

const levels = ["เข้าไม่ได้", "ดูอย่างเดียว", "แก้ไขได้"];

export function Invite() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("editor");
  const all = office.merge(office.store.use());
  const { admins } = all;
  const [tried, setTried] = useState(false);
  const error = !/^\S+@\S+\.\S+$/.test(email) ? "ใส่อีเมลให้ถูกต้อง" : admins.some((a) => a.email === email) ? "มีผู้ดูแลที่ใช้อีเมลนี้แล้ว" : "";
  const send = () => {
    setTried(true);
    if (error || !name.trim()) return;
    office.save({ admins: [...admins, { id: `a${Date.now()}`, name: name.trim(), email, role, status: "invited", seen: "ยังไม่เคยเข้า" }] });
    addLog(`เชิญ ${name.trim()} เป็น${roles[role].name}`, "users");
    toast("เพิ่มคำเชิญแล้ว แต่ระบบยังไม่ส่งอีเมล");
    router.push("/th/admin/admins");
  };
  return (
    <Page title="เชิญผู้ดูแล" back={{ href: "/th/admin/admins", label: "ผู้ดูแล" }}>
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_400px]">
        <Card title="คนที่จะเชิญ">
          <Field label="ชื่อ" error={tried && !name.trim() ? "ใส่ชื่อ" : undefined}><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="ชื่อที่ใช้ในทีม" /></Field>
          <Field label="อีเมล" error={tried && error ? error : undefined}><Input type="email" value={email} onChange={(e) => setEmail(e.target.value.trim())} placeholder="name@example.com" /></Field>
          <fieldset className="flex flex-col gap-2.5">
            <legend className="pb-1.5 text-[14px]/[22px] font-medium">บทบาท</legend>
            {roleIds.map((r) => (
              <label key={r} className={`flex gap-3 rounded-xl border px-4 py-3 ${r === role ? "border-primary ring-1 ring-primary" : "border-line"}`}>
                <input type="radio" name="role" checked={r === role} onChange={() => setRole(r)} className="mt-1 size-4 shrink-0 accent-primary" />
                <span><b className="block text-[15px]/[24px] font-semibold">{roles[r].name}</b><span className="text-[14px]/[22px] text-muted">{roles[r].about}</span></span>
              </label>
            ))}
          </fieldset>
        </Card>
        <Card title={`${roles[role].name}ทำอะไรได้บ้าง`} flush>
          <ul className="border-t border-line">
            {(Object.keys(areas) as Area[]).map((a) => <li key={a} className="flex min-h-11 items-center justify-between gap-3 border-b border-line px-5 py-2 text-[14px]/[22px] last:border-0">{areas[a]}<LevelMark level={accessOf(all, role)[a]} /></li>)}
          </ul>
        </Card>
      </div>
      <div className="flex gap-2.5">
        <EditButton kind="primary" onClick={send}>ส่งคำเชิญ</EditButton>
        <button type="button" onClick={() => router.push("/th/admin/admins")} className={button.plain}>ยกเลิก</button>
      </div>
    </Page>
  );
}
function LevelMark({ level }: { level: Level }) {
  const Icon = [Minus, Eye, Pencil][level];
  return <span className={`flex items-center gap-1.5 whitespace-nowrap ${["text-muted", "", "font-medium text-positive"][level]}`}><Icon size={15} />{levels[level]}</span>;
}

export function Roles() {
  const d = useDraft(office, ["access"], "แก้สิทธิ์ตามบทบาท");
  const access = Object.fromEntries(roleIds.map((r) => [r, accessOf(d.value, r)])) as Record<Role, Record<Area, Level>>;
  const { admins } = office.merge(office.store.use());
  return (
    <Page title="สิทธิ์ตามบทบาท" about="มีผลกับเมนูและปุ่มแก้ไขทันทีหลังบันทึก บทบาทเจ้าของแก้ไม่ได้ เพื่อไม่ให้ล็อกตัวเองออกจากระบบ" actions={<ResetButton draft={d} />}>
      <Card flush className="overflow-hidden">
        <Table min={900} head={["ส่วนของระบบ", ...roleIds.map((r) => <span key={r} className="block py-1"><b className="block text-[14px] font-semibold text-ink">{roles[r].name}</b>{admins.filter((a) => a.role === r).length} คน</span>)]}>
          {(Object.keys(areas) as Area[]).map((a) => (
            <Row key={a}>
              <Cell at={0} span={3} className="text-[15px] font-medium max-md:font-semibold md:w-[230px]">{areas[a]}</Cell>
              {roleIds.map((r, i) => (
                <Cell key={r} at={i + 1} span={3} line label={roles[r].name}>{r === "owner" ? <LevelMark level={2} /> : <Select aria-label={`${areas[a]} ของ${roles[r].name}`} value={access[r][a]} onChange={(e) => d.set({ access: { ...access, [r]: { ...access[r], [a]: Number(e.target.value) as Level } } })} options={levels.map((l, i) => [`${i}`, l])} className="min-w-[138px] max-md:max-w-[200px]" />}</Cell>
              ))}
            </Row>
          ))}
        </Table>
      </Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{roleIds.map((r) => <div key={r} className="rounded-2xl border border-line bg-white px-5 py-4"><b className="text-[15px]/[24px] font-semibold">{roles[r].name}</b><p className="text-[14px]/[22px] text-muted">{roles[r].about}</p></div>)}</div>
      <SaveBar draft={d} />
    </Page>
  );
}

export function General() {
  const d = useDraft(site, ["general"], "แก้ตั้งค่าทั่วไป");
  const g = d.value.general;
  const set = (patch: Partial<typeof g>) => d.set({ general: { ...g, ...patch } });
  const wipe = async () => {
    if (!(await confirm({ title: "คืนค่าเริ่มต้นทั้งเว็บ?", text: "ทุกอย่างที่แก้ในหลังบ้านจะหายไป รวมถึงที่พักและเมืองที่เพิ่มเอง ย้อนกลับไม่ได้", action: "ลบค่าที่แก้ทั้งหมด", danger: true }))) return;
    d.cancel();
    site.store.set({});
    office.store.set({});
    addLog("คืนค่าเริ่มต้นทั้งเว็บ", "system");
    toast("คืนค่าเริ่มต้นแล้ว");
  };
  return (
    <Page title="ตั้งค่าทั่วไป" actions={<ResetButton draft={d} />}>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Card title="เว็บไซต์">
          <Field label="ชื่อเว็บ" hint="โชว์ท้ายเว็บและในหน้านโยบาย"><Input value={g.name} onChange={(e) => set({ name: e.target.value })} /></Field>
          <Field label="อีเมลติดต่อทีมงาน"><Input type="email" value={g.email} onChange={(e) => set({ email: e.target.value.trim() })} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="สกุลเงินหลัก" hint="ตอนนี้ราคามีเฉพาะเงินบาท"><Select disabled value={g.currency} options={[["THB", "บาท (THB)"]]} /></Field>
            <Field label="เขตเวลา"><Select value={g.timezone} onChange={(e) => set({ timezone: e.target.value })} options={[["Asia/Bangkok", "กรุงเทพฯ (UTC+7)"], ["Asia/Singapore", "สิงคโปร์ (UTC+8)"], ["Asia/Tokyo", "โตเกียว (UTC+9)"]]} /></Field>
          </div>
        </Card>
        <div className="flex flex-col gap-5">
          <Card title="โลโก้"><PhotoField contain label="ใช้ทุกหน้าและในหลังบ้าน" id={g.logo ?? "logo"} onChange={(logo) => set({ logo })} />{g.logo && <EditButton className="self-start" onClick={() => set({ logo: undefined })}>กลับไปใช้โลโก้เดิม</EditButton>}</Card>
          <Card title="ปิดปรับปรุงเว็บ">
            <Toggle on={g.closed} onChange={(closed) => set({ closed })} label="ปิดปรับปรุงเว็บ" text={<>แสดงหน้าปิดปรับปรุงแทนทุกหน้า<span className="block text-[13px]/[20px] text-muted">หลังบ้านยังเข้าได้ตามปกติ</span></>} />
            <Field label="ข้อความในหน้าปิดปรับปรุง"><TextArea rows={2} value={g.closedText} onChange={(e) => set({ closedText: e.target.value })} /></Field>
          </Card>
          <Card title="คืนค่าเริ่มต้นทั้งเว็บ" about="ลบทุกอย่างที่แก้ในหลังบ้านของเบราว์เซอร์นี้"><EditButton kind="danger" className="self-start" onClick={wipe}>คืนค่าเริ่มต้นทั้งหมด</EditButton></Card>
        </div>
      </div>
      <SaveBar draft={d} error={!g.name.trim() ? "ชื่อเว็บว่างไม่ได้" : undefined} />
    </Page>
  );
}

const methods: [LoginId, string, typeof google | null][] = [["google", "Google", google], ["facebook", "Facebook", facebook], ["apple", "Apple", apple], ["line", "LINE", line], ["email", "อีเมลและรหัสผ่าน", null]];

export function LoginSettings() {
  const d = useDraft(site, ["login"], "แก้วิธีเข้าสู่ระบบและอีเมล");
  const l = d.value.login;
  const set = (patch: Partial<typeof l>) => d.set({ login: { ...l, ...patch } });
  const on = Object.values(l.methods).filter(Boolean).length;
  return (
    <Page title="เข้าสู่ระบบและอีเมล" actions={<ResetButton draft={d} />}>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Card title="วิธีเข้าสู่ระบบของสมาชิก" about="ช่องทางที่ปิดจะหายจากหน้าต่างเข้าสู่ระบบ" flush>
          <ul className="border-t border-line">
            {methods.map(([id, name, src]) => (
              <li key={id} className="flex h-[58px] items-center gap-3.5 border-b border-line px-5 text-[15px]/[24px] last:border-0">
                <span className="grid w-6 place-items-center">{src ? <Image src={src} alt="" /> : <span className="text-[17px] font-bold text-link">@</span>}</span><span className="flex-1">{name}</span>
                <Toggle on={l.methods[id]} disabled={l.methods[id] && on === 1} onChange={(v) => set({ methods: { ...l.methods, [id]: v } })} label={`เปิด ${name}`} />
              </li>
            ))}
          </ul>
        </Card>
        <Card title="อีเมลที่ระบบส่ง">
          <Field label="ส่งจาก"><Input type="email" value={l.sender} onChange={(e) => set({ sender: e.target.value.trim() })} /></Field>
          <Toggle on={l.verify} onChange={(verify) => set({ verify })} label="ให้ยืนยันอีเมลก่อนใช้งาน" text="ให้ยืนยันอีเมลก่อนใช้งาน" />
          <ul className="border-t border-line">
            {l.mails.map((m) => (
              <li key={m.id} className="flex items-center gap-3 border-b border-line py-3 last:border-0 last:pb-0">
                <span className="flex min-w-0 flex-1 flex-col gap-1.5"><span className="text-[14px]/[22px] font-medium">{m.name}</span><Input aria-label={`หัวเรื่องของ ${m.name}`} value={m.subject} onChange={(e) => set({ mails: l.mails.map((x) => (x.id === m.id ? { ...x, subject: e.target.value } : x)) })} /></span>
                <Toggle on={m.on} onChange={(v) => set({ mails: l.mails.map((x) => (x.id === m.id ? { ...x, on: v } : x)) })} label={`ส่ง ${m.name}`} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <SaveBar draft={d} />
    </Page>
  );
}

export function LogPage() {
  const own = logStore.use();
  const [area, setArea] = useState("");
  const { rows, pager } = usePages([...own, ...samplelog].filter((l) => !area || l.area === area), 12, { filter: area });
  return (
    <Page title="ประวัติการแก้ไข" about="เก็บ 100 รายการล่าสุดของเบราว์เซอร์นี้">
      <Card flush>
        <div className="p-4"><Select free aria-label="ส่วนของระบบ" value={area} onChange={(e) => setArea(e.target.value)} className="w-[240px]!" options={[["", "ทุกส่วนของระบบ"], ...Object.entries(areas)]} /></div>
        {rows.length ? (
          <Table min={760} head={["เวลา", "ใคร", "ทำอะไร", "ส่วนของระบบ"]}>
            {rows.map((l, i) => <Row key={i} className="max-md:gap-y-1!"><Cell at={4} span={2} end className="whitespace-nowrap text-muted">{l.at}</Cell><Cell at={3} className="whitespace-nowrap">{l.who}</Cell><Cell at={1} span={3} className="font-medium max-md:text-[15px]">{l.what}</Cell><Cell at={2} span={3} className="max-md:text-muted">{areas[l.area]}</Cell></Row>)}
          </Table>
        ) : <Empty>ยังไม่มีการแก้ไขในส่วนนี้</Empty>}
        {pager}
      </Card>
    </Page>
  );
}

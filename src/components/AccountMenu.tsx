"use client";

import { ChevronDown, Heart, History, KeyRound, Lock, LogOut, Search, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useRef, useState, type FormEvent, type RefObject } from "react";
import { accountStore, signOut, type Account } from "@/lib/account";
import { Field } from "./LoginDialog";
import { FieldError, NewPasswordFields, useNewPassword } from "./NewPasswordFields";
import { useDismiss } from "./SearchFields";
import { btn, link, toast } from "./ui";

const pages = [
  { href: "/th/saved", label: "ที่บันทึกไว้", Icon: Heart },
  { href: "/th/recent", label: "ดูล่าสุด", Icon: History },
  { href: "/th/searches", label: "ค้นหาล่าสุด", Icon: Search },
];
const Avatar = ({ name, className }: { name: string; className: string }) => (
  <span aria-hidden className={`grid shrink-0 place-items-center rounded-full bg-primary font-semibold text-white uppercase ${className}`}>{/\p{L}|\p{N}/u.exec(name)?.[0]}</span>
);

/** ปุ่มโปรไฟล์ที่มาแทนปุ่มเข้าสู่ระบบ กดแล้วเปิดเมนูบัญชี */
export function AccountMenu({ account }: { account: Account }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);
  const openPassword = () => {
    close();
    dialog.current?.showModal();
    dialog.current?.querySelector<HTMLInputElement>("input:not([hidden])")?.focus();
  };
  const item = "flex h-11 w-full items-center gap-3 rounded-[10px] px-3 text-[15px] hover:bg-soft";
  return (
    <>
      <div ref={ref} className="relative lg:ml-1">
        <button type="button" aria-label={`บัญชีของ ${account.name}`} aria-expanded={open} aria-controls="account-list" onClick={() => setOpen(!open)} className={`flex h-11 items-center gap-2 rounded-full border p-[5px] text-[14px] font-semibold hover:bg-soft md:pr-3 ${open ? "border-primary bg-soft" : "border-line"}`}>
          <Avatar name={account.name} className="size-8 text-[14px]" />
          <span className="hidden max-w-[130px] truncate md:block">{account.name}</span>
          <ChevronDown size={16} className={`hidden text-muted transition-transform md:block ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <div id="account-list" className="absolute top-[calc(100%+8px)] right-0 z-50 w-[272px] animate-[pop-in_.15s_ease-out] rounded-2xl border border-line bg-white p-2 shadow-[0_16px_38px_rgba(16,52,68,.18)]">
            <div className="flex items-center gap-3 border-b border-line px-3 pt-2 pb-3.5">
              <Avatar name={account.name} className="size-10 text-[17px]" />
              <p className="min-w-0">
                <span className="block truncate text-[15px]/[23px] font-semibold">{account.name}</span>
                <span className="block truncate text-[13px]/[20px] text-muted">{account.email}</span>
              </p>
            </div>
            <ul aria-label="บัญชีของคุณ" className="pt-2">
              <li><button type="button" className={item} onClick={openPassword}><KeyRound size={18} className="text-muted" />แก้ไขรหัสผ่าน</button></li>
              {pages.map(({ href, label, Icon }) => (
                <li key={href}><Link href={href} onClick={close} className={item}><Icon size={18} className="text-muted" />{label}</Link></li>
              ))}
              <li className="mt-2 border-t border-line pt-2"><button type="button" className={item} onClick={() => { signOut(); toast("ออกจากระบบแล้ว"); }}><LogOut size={18} className="text-muted" />ออกจากระบบ</button></li>
            </ul>
          </div>
        )}
      </div>
      <PasswordDialog ref={dialog} account={account} onClosed={() => ref.current?.querySelector("button")?.focus()} />
    </>
  );
}

function PasswordDialog({ ref, account, onClosed }: { ref: RefObject<HTMLDialogElement | null>; account: Account; onClosed: () => void }) {
  // เปลี่ยน key ทุกครั้งที่ปิด รหัสผ่านที่พิมพ์ค้างไว้จึงไม่อยู่ในหน้าอีก
  const [round, setRound] = useState(0);
  const close = () => ref.current?.close();
  return (
    <dialog
      ref={ref}
      aria-label="แก้ไขรหัสผ่าน"
      onClose={() => { setRound(round + 1); onClosed(); }}
      onClick={(e) => e.target === ref.current && close()}
      className="m-auto w-[calc(100%-32px)] max-w-[440px] rounded-[20px] bg-white text-ink shadow-[0_18px_48px_rgba(8,26,38,.28)]"
    >
      <div className="flex h-[66px] items-center border-b border-line pr-3.5 pl-6">
        <h2 className="text-[20px]/[30px] font-bold">แก้ไขรหัสผ่าน</h2>
        <button type="button" aria-label="ปิด" onClick={close} className="ml-auto grid size-10 place-items-center rounded-full hover:bg-soft"><X size={20} /></button>
      </div>
      <PasswordForm key={round} account={account} close={close} />
    </dialog>
  );
}

function PasswordForm({ account, close }: { account: Account; close: () => void }) {
  const [current, setCurrent] = useState("");
  const [same, setSame] = useState(false);
  const next = useNewPassword();
  // ยังไม่มีระบบหลังบ้าน จึงตรวจรหัสผ่านปัจจุบันไม่ได้ และไม่ส่งหรือเก็บรหัสผ่านที่กรอก
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (account.password && current === next.first) return setSame(true);
    if (!next.check()) return;
    accountStore.set({ ...account, password: true });
    close();
    toast("ระบบบัญชียังไม่เปิดใช้งานในเวอร์ชันนี้ รหัสผ่านไม่ได้ถูกบันทึก");
  };
  return (
    <form onSubmit={submit} onChange={() => setSame(false)} className="flex flex-col gap-[22px] px-6 pt-[22px] pb-[26px]">
      {!account.password && <p className="text-[15px]/[24px] text-muted">คุณเข้าสู่ระบบด้วย {account.via} จึงยังไม่มีรหัสผ่าน ตั้งไว้เพื่อเข้าด้วยอีเมลได้ด้วย</p>}
      <div className="flex flex-col gap-4">
        {/* ให้ตัวจัดการรหัสผ่านของเบราว์เซอร์รู้ว่าเป็นของบัญชีไหน */}
        <input type="email" autoComplete="username" value={account.email} readOnly hidden />
        {account.password && (
          <Field label="รหัสผ่านปัจจุบัน" icon={Lock} secret required autoComplete="current-password" placeholder="รหัสผ่านที่ใช้อยู่ตอนนี้" value={current} onChange={(e) => setCurrent(e.target.value)}
            hint={<Link href="/th/forgot-password" onClick={close} className={`self-end text-[14px]/[22px] ${link}`}>ลืมรหัสผ่าน?</Link>} />
        )}
        <NewPasswordFields {...next} />
        {same && <FieldError>รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านปัจจุบัน</FieldError>}
      </div>
      <button className={`${btn} h-[50px] rounded-xl text-[16px]`}>บันทึกรหัสผ่านใหม่</button>
    </form>
  );
}

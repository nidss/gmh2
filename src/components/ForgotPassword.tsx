"use client";

import { ArrowLeft, Check, Lock, Mail } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Field, openLogin } from "./LoginDialog";
import { btn, link, toast } from "./ui";

const RESEND = 45;

/** ?step=reset คือหน้าที่ลิงก์ในอีเมลจะพามา (ยังไม่มีระบบส่งอีเมลจริง ไม่มีข้อมูลถูกส่งออกจากหน้านี้) */
export function ForgotPassword() {
  const reset = useSearchParams().get("step") === "reset";
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  if (reset) return <NewPassword />;
  if (sent) return <LinkSent email={email} onChange={() => setSent(false)} />;
  return (
    <Panel Icon={Lock} title="ลืมรหัสผ่าน" sub="กรอกอีเมลที่ใช้สร้างบัญชี เราจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ให้">
      <form className="flex flex-col gap-[22px]" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
        <Field label="อีเมล" icon={Mail} type="email" autoComplete="email" placeholder="name@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className={`${btn} h-[50px] rounded-xl text-[16px]`}>ส่งลิงก์ตั้งรหัสผ่านใหม่</button>
      </form>
      <p className="text-[14px]/[22px] text-muted">ถ้าเคยเข้าด้วย Google, Facebook, Apple หรือ LINE ไม่ต้องตั้งรหัสผ่าน ให้กลับไปเข้าด้วยวิธีเดิม</p>
      <BackToLogin />
    </Panel>
  );
}

function Panel({ Icon, title, sub, children }: { Icon: typeof Lock; title: string; sub: string; children: ReactNode }) {
  return (
    <main className="grid min-h-[745px] place-items-center bg-canvas px-4 py-10">
      <div className="flex w-full max-w-[480px] flex-col gap-[22px] rounded-[20px] border border-line bg-white px-5 py-9 md:px-10">
        <span className="grid size-14 place-items-center rounded-2xl bg-tint text-link"><Icon size={26} /></span>
        <div>
          <h1 className="text-[26px]/[38px] font-bold">{title}</h1>
          <p className="mt-1 text-[16px]/[26px] text-muted">{sub}</p>
        </div>
        {children}
      </div>
    </main>
  );
}

const BackToLogin = () => (
  <button type="button" onClick={() => openLogin("email")} className={`flex items-center gap-2 self-start text-[15px]/[23px] ${link}`}><ArrowLeft size={17} />กลับไปเข้าสู่ระบบ</button>
);

function LinkSent({ email, onChange }: { email: string; onChange: () => void }) {
  const [left, setLeft] = useState(RESEND);
  useEffect(() => {
    if (!left) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return (
    <Panel Icon={Mail} title="ตรวจอีเมลของคุณ" sub={`ถ้า ${email} มีบัญชีอยู่ จะได้รับลิงก์ตั้งรหัสผ่านใหม่ในไม่กี่นาที ไม่เจอให้ดูในโฟลเดอร์สแปม`}>
      <button type="button" disabled={left > 0} onClick={() => setLeft(RESEND)} className="h-[50px] rounded-xl border border-line text-[16px] font-semibold text-link hover:bg-soft disabled:bg-soft disabled:text-muted">
        {left ? `ส่งอีกครั้งได้ใน 0:${String(left).padStart(2, "0")}` : "ส่งอีกครั้ง"}
      </button>
      <div className="flex items-center justify-between">
        <BackToLogin />
        <button type="button" onClick={onChange} className={`text-[15px]/[23px] ${link}`}>เปลี่ยนอีเมล</button>
      </div>
    </Panel>
  );
}

function NewPassword() {
  const router = useRouter();
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [error, setError] = useState("");
  const long = first.length >= 8;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (first !== second) return setError("รหัสผ่านทั้งสองช่องไม่ตรงกัน");
    router.push("/th");
    toast("ระบบบัญชียังไม่เปิดใช้งานในเวอร์ชันนี้ รหัสผ่านไม่ได้ถูกบันทึก");
  };
  return (
    <Panel Icon={Lock} title="ตั้งรหัสผ่านใหม่" sub="สำหรับบัญชี name@example.com">
      <form className="flex flex-col gap-[22px]" onSubmit={submit}>
        <div className="flex flex-col gap-4">
          <Field label="รหัสผ่านใหม่" icon={Lock} secret required minLength={8} autoComplete="new-password" value={first} onChange={(e) => setFirst(e.target.value)}
            hint={<span className={`mt-1 flex items-center gap-2 text-[14px]/[22px] font-medium ${long ? "text-success" : "text-muted"}`}><Check size={16} />อย่างน้อย 8 ตัวอักษร</span>} />
          <Field label="ยืนยันรหัสผ่านใหม่" icon={Lock} secret required autoComplete="new-password" placeholder="พิมพ์รหัสผ่านอีกครั้ง" value={second} onChange={(e) => { setSecond(e.target.value); setError(""); }}
            hint={error && <span role="alert" className="text-[14px]/[22px] font-medium text-[#b3261e]">{error}</span>} />
        </div>
        <button className={`${btn} h-[50px] rounded-xl text-[16px]`}>บันทึกรหัสผ่านใหม่</button>
      </form>
    </Panel>
  );
}

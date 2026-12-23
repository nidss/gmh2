"use client";

import { ArrowLeft, Eye, EyeOff, Lock, Mail, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import apple from "@/assets/brand/apple.svg";
import facebook from "@/assets/brand/facebook.svg";
import google from "@/assets/brand/google.svg";
import line from "@/assets/brand/line.svg";
import { signIn, type Account } from "@/lib/account";
import { content } from "@/lib/content";
import { track } from "@/lib/tracking";
import { btn, link, toast } from "./ui";

type View = "choose" | "email" | "create";
const EVENT = "gmh:login";
export const openLogin = (view: View = "choose") => window.dispatchEvent(new CustomEvent(EVENT, { detail: view }));

export function Field({
  label, icon: Icon, hint, secret = false, ...input
}: { label: string; icon: typeof Mail; hint?: ReactNode; secret?: boolean } & ComponentProps<"input">) {
  const [shown, setShown] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex flex-col gap-1.5">
        <span className="text-[14px]/[22px] font-medium">{label}</span>
        <span className="flex h-[50px] items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 text-muted focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
          <Icon size={18} />
          <input
            {...input}
            type={secret ? (shown ? "text" : "password") : input.type}
            className="h-full min-w-0 flex-1 text-[16px] text-ink outline-none"
          />
          {secret && (
            <button type="button" aria-label={shown ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"} onClick={() => setShown(!shown)}>
              {shown ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          )}
        </span>
      </label>
      {hint}
    </div>
  );
}

export function LoginDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState<View>("choose");

  useEffect(() => {
    const open = (e: Event) => {
      setView((e as CustomEvent<View>).detail);
      if (!ref.current?.open) ref.current?.showModal();
    };
    window.addEventListener(EVENT, open);
    return () => window.removeEventListener(EVENT, open);
  }, []);

  const { methods } = content.login;
  const close = () => ref.current?.close();
  const enter = (account: Account, isNew = false) => {
    signIn(account, isNew);
    track(isNew ? "sign_up" : "login", { method: account.password ? "email" : account.via.toLowerCase() });
    close();
    toast(isNew ? "สร้างบัญชีแล้ว" : "เข้าสู่ระบบแล้ว");
  };
  // ยังไม่มีระบบหลังบ้าน จึงเข้าได้ทุกอีเมล จำแค่อีเมลไว้ในเบราว์เซอร์นี้ ไม่ส่งและไม่เก็บรหัสผ่าน
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email"));
    e.currentTarget.reset();
    enter({ name: email.split("@")[0], email, via: "อีเมล", password: true }, view === "create");
  };
  const terms = (
    <p className="text-center text-[13px]/[21px] text-muted">
      ในการสร้างบัญชี คุณยอมรับ{" "}
      <Link href="/th/privacy-policy" onClick={close} className="whitespace-nowrap text-link underline underline-offset-2">นโยบายความเป็นส่วนตัว</Link>{" "}
      และ{" "}
      <Link href="/th/terms-of-service" onClick={close} className="whitespace-nowrap text-link underline underline-offset-2">ข้อตกลงการใช้งาน</Link> ของเรา
    </p>
  );
  const title = { choose: "เข้าสู่ระบบ หรือสร้างบัญชี", email: "เข้าสู่ระบบด้วยอีเมล", create: "สร้างบัญชีด้วยอีเมล" }[view];
  const method = "relative flex h-[50px] w-full items-center justify-center rounded-xl border border-line text-[16px]/[24px] font-medium hover:bg-soft";

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClick={(e) => e.target === ref.current && close()}
      className="m-auto w-[calc(100%-32px)] max-w-[440px] rounded-[20px] bg-white text-ink shadow-[0_18px_48px_rgba(8,26,38,.28)]"
    >
      <div className="flex h-[66px] items-center border-b border-line pr-3.5 pl-6">
        {view !== "choose" && (
          <button type="button" aria-label="ย้อนกลับ" onClick={() => setView("choose")} className="mr-1 -ml-2 grid size-9 place-items-center rounded-full hover:bg-soft">
            <ArrowLeft size={20} />
          </button>
        )}
        <h2 className="text-[20px]/[30px] font-bold">{title}</h2>
        <button type="button" aria-label="ปิด" onClick={close} className="ml-auto grid size-10 place-items-center rounded-full hover:bg-soft">
          <X size={20} />
        </button>
      </div>
      {view === "choose" ? (
        <div className="flex flex-col gap-[18px] px-6 pt-[22px] pb-[26px]">
          <p className="text-[15px]/[24px] text-muted">บันทึกที่พักที่ชอบ แล้วกลับมาดูราคาต่อได้จากทุกเครื่อง</p>
          <div className="flex flex-col gap-2.5">
            {([["google", "Google", google], ["facebook", "Facebook", facebook], ["apple", "Apple", apple], ["line", "LINE", line]] as const).filter(([id]) => methods[id]).map(([, name, src]) => (
              <button key={name} type="button" className={method} onClick={() => enter({ name: "มินตรา", email: "mintra@example.com", via: name, password: false })}>
                <Image src={src} alt="" className="absolute left-[17px]" />
                ดำเนินการต่อด้วย {name}
              </button>
            ))}
            {methods.email && <button type="button" className={method} onClick={() => setView("email")}>
              <Mail size={21} className="absolute left-[17px]" />
              ดำเนินการต่อด้วยอีเมล
            </button>}
          </div>
          {terms}
        </div>
      ) : (
        <form key={view} onSubmit={submit} className="flex flex-col gap-[18px] px-6 pt-[22px] pb-[26px]">
          <div className="flex flex-col gap-4">
            <Field label="อีเมล" icon={Mail} type="email" name="email" autoComplete="email" placeholder="name@example.com" required autoFocus />
            <Field
              label={view === "email" ? "รหัสผ่าน" : "ตั้งรหัสผ่าน"}
              icon={Lock}
              secret
              required
              minLength={view === "create" ? 8 : undefined}
              name="password"
              autoComplete={view === "email" ? "current-password" : "new-password"}
              placeholder={view === "email" ? "รหัสผ่านของคุณ" : "อย่างน้อย 8 ตัวอักษร"}
              hint={view === "email" && (
                <Link href="/th/forgot-password" onClick={close} className={`self-end text-[14px]/[22px] ${link}`}>ลืมรหัสผ่าน?</Link>
              )}
            />
          </div>
          <button className={`${btn} h-[50px] rounded-xl text-[16px]`}>{view === "email" ? "เข้าสู่ระบบ" : "สร้างบัญชี"}</button>
          {view === "create" && terms}
          <p className="text-center text-[15px]/[24px] text-muted">
            {view === "email" ? "ยังไม่มีบัญชี?" : "มีบัญชีแล้ว?"}{" "}
            <button type="button" className={link} onClick={() => setView(view === "email" ? "create" : "email")}>
              {view === "email" ? "สร้างบัญชี" : "เข้าสู่ระบบ"}
            </button>
          </p>
        </form>
      )}
    </dialog>
  );
}

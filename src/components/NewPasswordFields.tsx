"use client";

import { Check, Lock } from "lucide-react";
import { useState } from "react";
import { Field } from "./LoginDialog";

/** ค่าและข้อผิดพลาดของช่องรหัสผ่านใหม่กับช่องยืนยัน ใช้ทั้งหน้าลืมรหัสผ่านและ popup แก้ไขรหัสผ่าน */
export function useNewPassword() {
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [error, setError] = useState("");
  /** true เมื่อสองช่องตรงกัน ถ้าไม่ตรงจะแสดงข้อความใต้ช่องยืนยัน */
  const check = () => {
    if (first === second) return true;
    setError("รหัสผ่านทั้งสองช่องไม่ตรงกัน");
    return false;
  };
  return { first, setFirst, second, setSecond, error, setError, check };
}

export const FieldError = ({ children }: { children: string }) => <span role="alert" className="text-[14px]/[22px] font-medium text-[#b3261e]">{children}</span>;

export function NewPasswordFields({ first, setFirst, second, setSecond, error, setError }: ReturnType<typeof useNewPassword>) {
  return (
    <>
      <Field label="รหัสผ่านใหม่" icon={Lock} secret required minLength={8} autoComplete="new-password" placeholder="ตั้งรหัสผ่านใหม่" value={first} onChange={(e) => { setFirst(e.target.value); setError(""); }}
        hint={<span className={`mt-1 flex items-center gap-2 text-[14px]/[22px] font-medium ${first.length >= 8 ? "text-success" : "text-muted"}`}><Check size={16} />อย่างน้อย 8 ตัวอักษร</span>} />
      <Field label="ยืนยันรหัสผ่านใหม่" icon={Lock} secret required autoComplete="new-password" placeholder="พิมพ์รหัสผ่านอีกครั้ง" value={second} onChange={(e) => { setSecond(e.target.value); setError(""); }}
        hint={error && <FieldError>{error}</FieldError>} />
    </>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useMounted } from "@/lib/store";
import { consentStore, onCookieSettings, saveConsent } from "@/lib/tracking";
import { Modal, Toggle } from "./admin/ui";
import { btn, link, toast } from "./ui";

const kinds = [
  { id: "need", name: "คุกกี้ที่จำเป็น", text: "จำการเข้าสู่ระบบ การค้นหา และคำตอบเรื่องคุกกี้" },
  { id: "analytics", name: "คุกกี้วิเคราะห์", text: "ช่วยให้เรารู้ว่าหน้าไหนใช้งานยาก ผ่าน Google Analytics" },
  { id: "ads", name: "คุกกี้โฆษณา", text: "วัดผลและเลือกโฆษณาให้ตรงความสนใจ ผ่าน Google, Meta, TikTok และ LINE" },
] as const;
const plain = "inline-flex h-11 items-center justify-center rounded-[11px] border border-line bg-white px-5 text-[15px] font-semibold whitespace-nowrap hover:bg-soft";
const solid = `${btn} h-11 rounded-[11px] px-5 text-[15px]`;

/** ขอความยินยอมเรื่องคุกกี้ แถบเป็น sticky ท้ายหน้า เลื่อนสุดแล้วจึงไม่บังลิงก์ท้ายเว็บ */
export function CookieBar() {
  const mounted = useMounted();
  const consent = consentStore.use();
  const [open, setOpen] = useState(false);
  useEffect(() => onCookieSettings(() => setOpen(true)), []);
  const answer = (analytics: boolean, ads: boolean) => {
    setOpen(false);
    saveConsent({ analytics, ads });
    toast("บันทึกการตั้งค่าคุกกี้แล้ว");
  };
  return (
    <>
      {mounted && !consent && (
        <section aria-label="การใช้คุกกี้" data-cookie-bar className="pointer-events-none sticky bottom-0 z-50 px-3 pt-3 pb-3 md:px-6 md:pb-5 print:hidden">
          <div className="pointer-events-auto mx-auto flex max-w-[1120px] flex-col gap-4 rounded-2xl border border-line bg-white p-4 shadow-[0_16px_38px_rgba(16,52,68,.18)] md:p-5 lg:flex-row lg:items-center lg:gap-8">
            <div className="min-w-0 flex-1">
              <h2 className="text-[16px]/[24px] font-bold">เว็บนี้ใช้คุกกี้</h2>
              <p className="mt-0.5 text-[14px]/[22px] text-pretty text-muted">คุกกี้ที่จำเป็นช่วยให้เว็บทำงาน ส่วนคุกกี้วิเคราะห์และโฆษณาจะใช้เมื่อคุณยอมรับเท่านั้น <Link href="/th/privacy-policy" className="text-link underline underline-offset-2">นโยบายความเป็นส่วนตัว</Link></p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
              <button type="button" onClick={() => setOpen(true)} className={`h-11 px-3 text-[15px] max-sm:order-last max-sm:col-span-2 max-sm:-my-1.5 ${link}`}>ตั้งค่า</button>
              <button type="button" onClick={() => answer(false, false)} className={`${plain} sm:w-[136px]`}>ปฏิเสธ</button>
              <button type="button" onClick={() => answer(true, true)} className={`${solid} sm:w-[136px]`}>ยอมรับทั้งหมด</button>
            </div>
          </div>
        </section>
      )}
      {open && <CookieSettings first={{ analytics: consent?.analytics ?? false, ads: consent?.ads ?? false }} onSave={answer} onClose={() => setOpen(false)} />}
    </>
  );
}

function CookieSettings({ first, onSave, onClose }: { first: { analytics: boolean; ads: boolean }; onSave: (analytics: boolean, ads: boolean) => void; onClose: () => void }) {
  const [v, setV] = useState(first);
  return (
    <Modal title="ตั้งค่าคุกกี้" onClose={onClose}>
      <ul className="-mt-1 divide-y divide-line">
        {kinds.map(({ id, name, text }) => (
          <li key={id} className="py-4 first:pt-0">
            <Toggle
              on={id === "need" || v[id]}
              disabled={id === "need"}
              onChange={(on) => setV({ ...v, [id]: on })}
              label={name}
              text={<><b className="block font-semibold">{name}</b><span className="block text-[14px]/[22px] text-muted">{text}{id === "need" && " ปิดไม่ได้"}</span></>}
            />
          </li>
        ))}
      </ul>
      <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <button type="button" onClick={() => onSave(v.analytics, v.ads)} className={plain}>บันทึกที่เลือก</button>
        <button type="button" onClick={() => onSave(true, true)} className={solid}>ยอมรับทั้งหมด</button>
      </div>
    </Modal>
  );
}

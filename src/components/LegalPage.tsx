"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { content } from "@/lib/content";
import { privacy, terms } from "@/lib/legal";
import { Crumbs, link } from "./ui";

export function LegalPage({ id }: { id: "privacy" | "terms" }) {
  const doc = id === "privacy" ? privacy : terms;
  const [active, setActive] = useState(0);

  // ไฮไลต์หัวข้อล่าสุดที่เลื่อนผ่านขอบบนของจอ
  useEffect(() => {
    const onScroll = () => {
      let cur = 0;
      doc.sections.forEach((_, i) => {
        if (document.getElementById(`s${i + 1}`)!.getBoundingClientRect().top < 120) cur = i;
      });
      setActive(cur);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [doc]);

  return (
    <main className="bg-canvas">
      <div className="wrap pt-7 pb-20">
        <Crumbs gap={9} items={[{ label: "หน้าแรก", href: "/th" }, { label: doc.title }]} />
        <div className="pt-[22px] pb-8">
          <h1 className="text-[30px]/[44px] font-bold md:text-[38px]/[54px]">{doc.title}</h1>
          <p className="mt-1.5 text-[15px]/[24px] text-muted">{content.general.name} โดย บริษัท โก มอร์ ฮับ จำกัด · อัปเดตล่าสุด {doc.updated}</p>
        </div>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <nav aria-label="ในหน้านี้" className="flex w-full flex-col gap-1 lg:sticky lg:top-6 lg:w-[320px]">
            <p className="text-[14px]/[22px] font-semibold text-muted">ในหน้านี้</p>
            {doc.sections.map((s, i) => (
              <a key={s.title} href={`#s${i + 1}`} aria-current={i === active ? "true" : undefined} className={`rounded-[9px] px-3.5 py-[7px] text-[15px]/[23px] ${i === active ? "bg-tint font-semibold text-link" : "hover:bg-tint/60"}`}>{i + 1}. {s.title}</a>
            ))}
            <p className="pt-[18px] pl-3.5 text-[14px]/[22px] text-muted">อ่านเพิ่มเติม</p>
            <Link href={doc.other.href} className={`self-start pl-3.5 text-[15px]/[24px] ${link}`}>{doc.other.label}</Link>
          </nav>
          <article id="doc" className="flex w-full flex-col gap-9 rounded-[20px] border border-line bg-white p-5 text-[16px]/[28px] md:px-12 md:pt-10 md:pb-12 lg:w-[848px]">
            <p>{doc.intro}</p>
            {doc.sections.map((s, i) => (
              <section key={s.title} id={`s${i + 1}`} className="flex scroll-mt-6 flex-col gap-3">
                <h2 className="text-[21px]/[32px] font-bold">{i + 1}. {s.title}</h2>
                {s.blocks.map((b, k) =>
                  typeof b === "string" ? <p key={k}>{b}</p> : (
                    <ul key={k} className="flex flex-col gap-2">
                      {b.map((item) => {
                        const [lead, text] = typeof item === "string" ? [null, item] : item;
                        return (
                          <li key={text} className="flex before:mt-[11px] before:mr-[11px] before:ml-1 before:size-[5px] before:shrink-0 before:rounded-full before:bg-muted">
                            <span>{lead && <b className="font-semibold">{lead}: </b>}{text}</span>
                          </li>
                        );
                      })}
                    </ul>
                  ),
                )}
              </section>
            ))}
          </article>
        </div>
      </div>
    </main>
  );
}

"use client";

import { Heart, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { bestPerProvider, getHotel } from "@/lib/data";
import { savedStore, toggleSaved } from "@/lib/store";
import { itemOf, track } from "@/lib/tracking";

export const btn =
  "inline-flex shrink-0 items-center justify-center whitespace-nowrap bg-primary font-semibold text-white transition-colors hover:bg-primary-dark";
export const card = "border border-line bg-white";
export const link = "font-semibold text-link hover:underline underline-offset-4";

export function Stars({ n, size = 13, gap = 1 }: { n: number; size?: number; gap?: number }) {
  return (
    <span className="inline-flex text-star" style={{ gap }} role="img" aria-label={`โรงแรม ${n} ดาว`}>
      {Array.from({ length: n }, (_, i) => (
        <Star key={i} size={size} fill="currentColor" />
      ))}
    </span>
  );
}

export function SaveButton({ id, name, className, size = 19 }: { id: string; name: string; className: string; size?: number }) {
  const saved = savedStore.use().includes(id);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `เลิกบันทึก ${name}` : `บันทึก ${name}`}
      onClick={() => {
        toggleSaved(id);
        const h = getHotel(id);
        if (h) track(saved ? "remove_from_wishlist" : "add_to_wishlist", {}, { items: [itemOf(h, bestPerProvider(h.offers)[0])] });
        toast(saved ? "นำออกจากที่บันทึกแล้ว" : "บันทึกที่พักแล้ว");
      }}
      className={`grid place-items-center rounded-full transition-colors ${saved ? "text-heart!" : ""} ${className}`}
    >
      <Heart size={size} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

export function Checkbox({ label, size = 17, className = "", ...rest }: { label: ReactNode; size?: number } & Omit<ComponentProps<"input">, "size">) {
  return (
    <label className={`inline-flex items-center gap-2 ${className}`}>
      <input type="checkbox" className="check" style={{ width: size, height: size }} {...rest} />
      {label}
    </label>
  );
}

export function Crumbs({ items, className = "", gap = 7 }: { items: { label: string; href?: string }[]; className?: string; gap?: number }) {
  return (
    <nav aria-label="เส้นทาง" className={className}>
      <ol className="flex flex-wrap items-center text-[14px]/[22px]" style={{ gap }}>
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center" style={{ gap }}>
            {i > 0 && <span aria-hidden className="text-muted [&>svg]:size-3.5"><Chevron /></span>}
            {it.href ? (
              <Link href={it.href} className="font-medium text-link hover:underline">{it.label}</Link>
            ) : (
              <span aria-current="page" className="text-muted">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
const Chevron = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="m9 18 6-6-6-6" />
  </svg>
);

const TOAST = "gmh:toast";
export const toast = (message: string) => window.dispatchEvent(new CustomEvent(TOAST, { detail: message }));

export function Toaster() {
  const [message, setMessage] = useState("");
  useEffect(() => {
    let timer = 0;
    const show = (e: Event) => {
      setMessage((e as CustomEvent<string>).detail);
      clearTimeout(timer);
      timer = window.setTimeout(() => setMessage(""), 3200);
    };
    window.addEventListener(TOAST, show);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(TOAST, show);
    };
  }, []);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6 z-[60] flex justify-center in-[body:has([data-cookie-bar])]:top-6 in-[body:has([data-cookie-bar])]:bottom-auto">
      {message && (
        <p className="animate-[pop-in_.2s_ease-out] rounded-xl bg-ink px-4 py-3 text-[14px]/[22px] font-medium text-white shadow-lg">{message}</p>
      )}
    </div>
  );
}

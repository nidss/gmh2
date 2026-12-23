import { useEffect } from "react";

/** ตั้งชื่อบนแท็บฝั่ง client แทนชื่อกลางของหน้า (from) */
export function useTitle(title: string, from: string) {
  useEffect(() => {
    const want = `${title} · Go More Hub`;
    document.title = want;
    // ชื่อตรงกันอยู่แล้วไม่ต้องเฝ้า ไม่งั้นการตั้งชื่อเดิมซ้ำจะปลุกตัวเฝ้าวนไม่จบ
    if (title === from) return;
    // Next ใส่ชื่อจาก metadata ทับอีกครั้งหลังโหลด จึงเฝ้าดูแล้วตั้งกลับ
    // ทับเฉพาะชื่อกลางของหน้านี้ ไม่งั้นชื่อจะค้างตอนไปหน้าอื่น
    const watch = new MutationObserver(() => { if (document.title === `${from} · Go More Hub`) document.title = want; });
    watch.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => watch.disconnect();
  }, [title, from]);
}

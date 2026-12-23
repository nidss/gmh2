"use client";

import type { StaticImageData } from "next/image";
import { useSyncExternalStore } from "react";

// รูปที่อัปโหลดเก็บใน IndexedDB ของเบราว์เซอร์นั้น เพราะ localStorage เล็กเกินไป
// มี server แล้วให้เปลี่ยน addUpload กับ load เป็นการเรียก API ส่วนอื่นใช้ต่อได้

export type Upload = { id: string; name: string; src: StaticImageData };
type Row = { id: string; name: string; at: number; width: number; height: number; blob: Blob };

export const uploadTypes = ["image/jpeg", "image/png", "image/webp"];
export const uploadHint = "JPG, PNG หรือ WebP ไม่เกิน\u00a015\u00a0MB";
const maxBytes = 15 * 1024 * 1024;
const maxSide = 1600;
const day = 86_400_000;

let list: Upload[] = [];
let started = false;
const listeners = new Set<() => void>();
let channel: BroadcastChannel | undefined;

const show = (r: Row): Upload => ({ id: r.id, name: r.name, src: { src: URL.createObjectURL(r.blob), width: r.width, height: r.height } });
const put = (more: Upload[]) => {
  if (!more.length) return;
  list = [...more, ...list];
  listeners.forEach((l) => l());
};

let db: Promise<IDBDatabase> | undefined;
const open = () =>
  (db ??= new Promise<IDBDatabase>((done, fail) => {
    const q = indexedDB.open("gmh", 1);
    q.onupgradeneeded = () => q.result.createObjectStore("photos", { keyPath: "id" });
    q.onsuccess = () => done(q.result);
    q.onerror = () => fail(q.error);
  }));
/** สั่งงานหนึ่งชุด คืนค่าหลังเขียนลงดิสก์แล้ว */
async function run<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>) {
  const t = (await open()).transaction("photos", mode);
  const q = work(t.objectStore("photos"));
  return new Promise<T>((done, fail) => {
    t.oncomplete = () => done(q.result);
    t.onerror = t.onabort = () => fail(t.error);
  });
}

async function load() {
  try {
    const rows = await run<Row[]>("readonly", (s) => s.getAll());
    // รูปที่อัปโหลดแล้วไม่ได้บันทึก หรือถูกเอาออก ลบทิ้งเมื่อเกิน 1 วัน
    const used = Object.keys(localStorage).filter((k) => k.startsWith("gmh.")).map((k) => localStorage.getItem(k)).join();
    const old = rows.filter((r) => Date.now() - r.at > day && !used.includes(r.id));
    old.forEach((r) => void run("readwrite", (s) => s.delete(r.id)).catch(() => {}));
    put(rows.filter((r) => !old.includes(r) && !list.some((u) => u.id === r.id)).sort((a, b) => b.at - a.at).map(show));
  } catch {
    // เบราว์เซอร์ปิด storage ใช้ได้เฉพาะรูปที่อัปโหลดในหน้านี้
  }
}

function subscribe(l: () => void) {
  listeners.add(l);
  if (!started) {
    started = true;
    void load();
    channel = new BroadcastChannel("gmh.photos");
    channel.onmessage = () => void load();
  }
  return () => void listeners.delete(l);
}

const none: Upload[] = [];
/** รูปที่อัปโหลดทั้งหมด ใหม่สุดก่อน เรียกแล้ว component วาดใหม่เมื่อรูปโหลดเสร็จ */
export const useUploads = () => useSyncExternalStore(subscribe, () => list, () => none);
export const findUpload = (id: string) => list.find((u) => u.id === id);

const encode = (c: HTMLCanvasElement, type: string) => new Promise<Blob | null>((done) => c.toBlob(done, type, 0.85));
/** ย่อด้านยาวเหลือ 1600px แล้วแปลงเป็น WebP */
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  let blob = await encode(canvas, "image/webp");
  // Safari แปลงเป็น WebP ไม่ได้และคืน PNG ที่ใหญ่มาก รูปถ่ายจึงใช้ JPEG แทน
  if (blob?.type !== "image/webp" && file.type === "image/jpeg") blob = await encode(canvas, "image/jpeg");
  if (!blob) throw new Error("encode");
  return { blob, width: canvas.width, height: canvas.height };
}

/** เก็บรูปหนึ่งไฟล์ คืนรหัสรูป หรือข้อความบอกว่าทำไมใช้ไฟล์นี้ไม่ได้ */
export async function addUpload(file: File): Promise<{ id: string; warning?: string } | { error: string }> {
  if (!uploadTypes.includes(file.type)) return { error: `${file.name} ใช้ไม่ได้ ต้องเป็น JPG, PNG หรือ WebP` };
  if (file.size > maxBytes) return { error: `${file.name} ใหญ่เกิน 15 MB` };
  let row: Row;
  try {
    row = { id: `up-${crypto.randomUUID().replaceAll("-", "")}`, name: file.name.replace(/\.\w+$/, ""), at: Date.now(), ...(await shrink(file)) };
  } catch {
    return { error: `เปิดไฟล์ ${file.name} ไม่ได้ ไฟล์อาจเสีย` };
  }
  let warning: string | undefined;
  try {
    await run("readwrite", (s) => s.put(row));
    channel?.postMessage(null);
  } catch {
    warning = `เก็บ ${file.name} ในเบราว์เซอร์ไม่ได้ รูปจะหายเมื่อรีเฟรชหน้า`;
  }
  put([show(row)]);
  return { id: row.id, warning };
}

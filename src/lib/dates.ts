// วันที่เก็บเป็นข้อความ YYYY-MM-DD และคำนวณแบบ UTC เพื่อไม่ให้เขตเวลาทำให้วันเลื่อน
const SHORT = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
export const MONTHS = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม",
];
const DAY = 86_400_000;

export const toIso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);

export function parts(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m: m - 1, d };
}

export function todayIso() {
  const n = new Date();
  return toIso(n.getFullYear(), n.getMonth(), n.getDate());
}

export function addDays(iso: string, n: number) {
  const { y, m, d } = parts(iso);
  return toIso(y, m, d + n);
}

export const nightsBetween = (a: string, b: string) => Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / DAY));

export function formatDate(iso: string, withYear = true) {
  const { y, m, d } = parts(iso);
  return `${d} ${SHORT[m]}${withYear ? ` ${y}` : ""}`;
}

export function formatMonth(iso: string) {
  const { y, m } = parts(iso);
  return `${SHORT[m]} ${y}`;
}

export function formatRange(a: string, b: string, { year = true, dash = "-" } = {}) {
  const crossYear = parts(a).y !== parts(b).y;
  return `${formatDate(a, year && crossYear)} ${dash} ${formatDate(b, year)}`;
}

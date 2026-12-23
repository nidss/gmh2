import { defaultHotels, minPrice, type Hotel } from "./data";

// ราคาย้อนหลังตัวอย่าง เก็บเป็น [กี่วันก่อน, ราคาต่ำสุดต่อคืน] แล้วเติมวันที่เหลือตามเส้นโค้ง
// ต่อข้อมูลจริงเมื่อไร ให้ priceHistory คืนราคาต่ำสุดที่เก็บไว้ของแต่ละวันแทน
const past: Record<string, [number, number][]> = {
  "hotel-1": [[365, 4390], [328, 4120], [290, 3980], [253, 4650], [214, 3820], [172, 3560], [133, 3390], [96, 3450], [62, 3690], [34, 3880], [13, 3560]],
  "hotel-2": [[365, 2890], [331, 2740], [288, 2680], [253, 3090], [211, 2520], [168, 2360], [127, 2290], [92, 2380], [58, 2560], [29, 2650], [10, 2510]],
  "hotel-3": [[365, 1950], [326, 1840], [292, 1790], [253, 2050], [216, 1690], [175, 1560], [138, 1590], [101, 1480], [66, 1620], [36, 1790], [14, 1740]],
  "hotel-4": [[365, 2480], [330, 2350], [286, 2260], [253, 2690], [209, 2140], [170, 1990], [131, 1850], [94, 1920], [60, 2080], [32, 2170], [11, 1960]],
  "hotel-5": [[365, 1790], [324, 1690], [287, 1650], [253, 1880], [212, 1560], [171, 1450], [130, 1390], [97, 1420], [61, 1530], [30, 1590], [12, 1480]],
};

// ที่พักตัวอย่างนอกพัทยายืมรูปทรงกราฟจากที่พักด้านบน แล้วปรับสเกลตามราคาของตัวเอง
const sameShape: Record<string, string> = {
  "hotel-6": "hotel-4", "hotel-7": "hotel-1", "hotel-8": "hotel-5", "hotel-9": "hotel-2", "hotel-10": "hotel-4",
  "hotel-11": "hotel-5", "hotel-12": "hotel-1", "hotel-13": "hotel-3", "hotel-14": "hotel-4", "hotel-15": "hotel-1",
};
function pastOf(hotel: Hotel) {
  if (past[hotel.id]) return past[hotel.id];
  // ที่พักที่เพิ่มจากหลังบ้านไม่มีในตาราง ยืมของ hotel-5
  const like = sameShape[hotel.id] ?? "hotel-5";
  const shape = defaultHotels.find((h) => h.id === like)!;
  const scale = (hotel.yesterday ?? minPrice(hotel)) / (shape.yesterday ?? minPrice(shape));
  return past[like].map(([ago, price]) => [ago, Math.round((price * scale) / 10) * 10]);
}

/** ความชันของเส้นโค้ง monotone cubic ที่แต่ละจุด เส้นโค้งแบบนี้ไม่ล้นเกินราคาจริงระหว่างจุด */
export function slopes(x: number[], y: number[]) {
  const d = x.slice(1).map((v, i) => (y[i + 1] - y[i]) / (v - x[i]));
  return x.map((_, i) => {
    if (i === 0) return d[0];
    if (i === d.length) return d[i - 1];
    const [a, b] = [d[i - 1], d[i]];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
}

/** ราคาต่ำสุดรายวันย้อนหลัง 1 ปี เรียงจากเก่าไปใหม่ ตัวสุดท้ายคือราคาวันนี้ */
export function priceHistory(hotel: Hotel): number[] {
  const known = [...pastOf(hotel), ...(hotel.yesterday ? [[1, hotel.yesterday]] : []), [0, minPrice(hotel)]];
  const x = known.map(([ago]) => 365 - ago);
  const y = known.map(([, price]) => price);
  const m = slopes(x, y);
  return Array.from({ length: 366 }, (_, day) => {
    const i = Math.min(x.length - 2, x.findLastIndex((v) => v <= day));
    const h = x[i + 1] - x[i];
    const t = (day - x[i]) / h;
    const u = 1 - t;
    return Math.round(u * u * (1 + 2 * t) * y[i] + t * u * u * h * m[i] + t * t * (3 - 2 * t) * y[i + 1] - t * t * u * h * m[i + 1]);
  });
}

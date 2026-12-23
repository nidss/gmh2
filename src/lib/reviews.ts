import type { ProviderId } from "./data";

// รีวิวตัวอย่างทั้งหมด ชุดของ hotel-1 มาจาก design ที่เหลือแต่งเพิ่มให้ตรงกับสิ่งอำนวยความสะดวกของแต่ละที่พัก

export type ReviewSource = Exclude<ProviderId, "expedia">;
export type Review = { score: number; author: string; when: string; source: ReviewSource; text: string; lang?: "en" };
export type HotelReviews = {
  score: number;
  total: number;
  bySource: Record<ReviewSource, number>;
  bars: [string, number][];
  travellers: [string, number][];
  list: Review[];
};

const TH = "ผู้เข้าพักไม่ระบุชื่อ";
const EN = "Anonymous";

export const scoreLabel = (n: number) => (n >= 9 ? "ยอดเยี่ยม" : n >= 8 ? "ดีมาก" : n >= 7 ? "ดี" : "พอใช้");

// ข้อความกลางที่ไม่อ้างถึงสิ่งอำนวยความสะดวก ใช้กับที่พักตัวอย่างนอกพัทยา [ส่วนต่างจากคะแนนรวม, ข้อความ]
const pool: [number, string][] = [
  [0.4, "ทำเลดีมาก เดินไปไหนก็สะดวก ห้องสะอาดตรงตามรูป"],
  [0.2, "Great location and a very comfortable bed. Check-in took five minutes."],
  [-0.4, "ห้องเล็กกว่าที่คิด แต่จัดของได้ลงตัว พนักงานช่วยเหลือดี"],
  [0.6, "พักสามคืน ห้องเงียบ หลับสบาย คราวหน้าจะกลับมาอีก"],
  [0, "Clean room and friendly staff. Good value for this part of town."],
  [-3, "Our room was not ready until an hour after check-in time, and nobody told us why."],
  [0.3, "พนักงานยิ้มแย้ม แนะนำร้านอาหารแถวนั้นให้ด้วย"],
  [-0.8, "ผนังบางไปหน่อย ได้ยินเสียงห้องข้าง ๆ แต่อย่างอื่นโอเค"],
  [0.5, "Spotless, quiet and easy to find. We would happily stay again."],
  [0.1, "ฝากกระเป๋าก่อนเช็กอินได้ สะดวกมากสำหรับคนที่มาถึงเช้า"],
  [0.4, "ห้องตกแต่งสวย น้ำแรง ผ้าเช็ดตัวเปลี่ยนให้ทุกวัน"],
  [-0.2, "Comfortable stay overall. The lift is slow in the morning."],
];
const months = ["พ.ย.", "ต.ค.", "ก.ย.", "ส.ค.", "ก.ค.", "มิ.ย.", "พ.ค.", "เม.ย.", "มี.ค.", "ก.พ."];
const near = (n: number) => Math.min(10, Math.round(n * 10) / 10);

function sample(score: number, total: number, start: number): HotelReviews {
  const agoda = Math.round(total * 0.48);
  const booking = Math.round(total * 0.33);
  const part = (r: number) => Math.round(total * r);
  return {
    score,
    total,
    bySource: { agoda, booking, trip: total - agoda - booking },
    bars: [["ความสะอาด", near(score + 0.2)], ["อาหาร", near(score - 0.4)], ["สิ่งอำนวยความสะดวก", near(score - 0.2)], ["ทำเล", near(score + 0.4)], ["ห้องพัก", near(score - 0.1)], ["บริการ", near(score + 0.1)]],
    travellers: [["คู่รัก", part(0.36)], ["ครอบครัว", part(0.27)], ["กลุ่มเพื่อน", part(0.16)], ["เดินทางคนเดียว", part(0.14)]],
    list: months.map((m, i) => {
      const [gap, text] = pool[(start + i) % pool.length];
      const en = /^[A-Z]/.test(text);
      return { score: near(score + gap), author: en ? EN : TH, when: `${m} 2026`, source: (["agoda", "booking", "trip"] as const)[(start + i) % 3], text, ...(en && { lang: "en" as const }) };
    }),
  };
}

/** ที่พักที่ไม่มีในนี้คือยังไม่มีรีวิว (จอมเทียน การ์เดน hotel-5 ตั้งใจเว้นไว้เพื่อดูหน้าตาแบบไม่มีรีวิว) */
export let hotelReviews: Record<string, HotelReviews | undefined> = {
  "hotel-6": sample(8.6, 1130, 0),
  "hotel-7": sample(9.1, 1874, 3),
  "hotel-8": sample(8.9, 412, 6),
  "hotel-9": sample(8.4, 2036, 9),
  "hotel-10": sample(8.7, 1518, 1),
  "hotel-11": sample(8.3, 967, 4),
  "hotel-12": sample(9.2, 2240, 7),
  "hotel-13": sample(9.0, 1365, 10),
  "hotel-14": sample(8.8, 1092, 2),
  "hotel-15": sample(8.5, 1647, 5),
  "hotel-1": {
    score: 9.2,
    total: 1284,
    bySource: { agoda: 642, booking: 418, trip: 224 },
    bars: [["ความสะอาด", 9.4], ["อาหาร", 8.9], ["สิ่งอำนวยความสะดวก", 9.1], ["ทำเล", 9.6], ["ห้องพัก", 9.0], ["บริการ", 9.3]],
    travellers: [["คู่รัก", 518], ["ครอบครัว", 482], ["กลุ่มเพื่อน", 188], ["เดินทางคนเดียว", 96]],
    list: [
      { score: 9.6, author: TH, when: "พ.ย. 2026", source: "agoda", text: "ห้องสะอาด วิวทะเลสวยมาก เดินไปหาดไม่กี่ก้าว พนักงานช่วยเหลือดี อาหารเช้ามีให้เลือกเยอะ" },
      { score: 8.4, author: EN, when: "ต.ค. 2026", source: "booking", lang: "en", text: "Great location and a lovely pool. The room was a bit smaller than expected, but the bed was very comfortable." },
      { score: 5.6, author: TH, when: "ส.ค. 2026", source: "trip", text: "ทำเลดี แต่ห้องฝั่งถนนได้ยินเสียงรถตอนกลางคืน ถ้าหลับยากควรขอห้องฝั่งทะเล" },
      { score: 8.8, author: TH, when: "ก.ค. 2026", source: "agoda", text: "มากับลูกเล็กสองคน สระน้ำกว้างและมีมุมน้ำตื้น ห้องอาหารมีเก้าอี้เด็กให้ ที่จอดรถเต็มเร็วช่วงวันหยุด" },
      { score: 9.2, author: EN, when: "มิ.ย. 2026", source: "booking", lang: "en", text: "Woke up to the sea every morning. Staff were friendly and check-in took five minutes." },
      { score: 9.0, author: TH, when: "พ.ค. 2026", source: "agoda", text: "เตียงนอนสบาย ห้องน้ำกว้าง เดินไปร้านอาหารริมหาดได้หลายร้าน" },
      { score: 7.4, author: TH, when: "เม.ย. 2026", source: "trip", text: "มาช่วงสงกรานต์คนเยอะ รอลิฟต์นาน แต่ห้องสะอาดและแอร์เย็นดี" },
      { score: 9.8, author: EN, when: "มี.ค. 2026", source: "booking", lang: "en", text: "The spa was the highlight of our trip. We would happily stay here again." },
      { score: 5.2, author: TH, when: "ก.พ. 2026", source: "agoda", text: "Wi-Fi ในห้องหลุดบ่อย ต้องลงมาใช้ที่ล็อบบี้ ส่วนวิวและสระน้ำดีตามรูป" },
      { score: 8.6, author: EN, when: "ม.ค. 2026", source: "trip", lang: "en", text: "Good value for a beachfront hotel. Breakfast gets busy after nine, so go early." },
    ],
  },
  "hotel-2": {
    score: 8.7,
    total: 968,
    bySource: { agoda: 487, booking: 301, trip: 180 },
    bars: [["ความสะอาด", 8.9], ["อาหาร", 8.5], ["สิ่งอำนวยความสะดวก", 9.0], ["ทำเล", 8.2], ["ห้องพัก", 8.7], ["บริการ", 9.1]],
    travellers: [["คู่รัก", 312], ["ครอบครัว", 401], ["กลุ่มเพื่อน", 167], ["เดินทางคนเดียว", 88]],
    list: [
      { score: 9.2, author: TH, when: "พ.ย. 2026", source: "agoda", text: "พาน้องหมาไปด้วยได้ พนักงานเตรียมชามน้ำให้ในห้อง สวนกว้างเดินเล่นสบาย" },
      { score: 8.8, author: EN, when: "ต.ค. 2026", source: "booking", lang: "en", text: "Beautiful palm-lined pool and very relaxed staff. The shuttle to the beach runs every hour." },
      { score: 8.4, author: TH, when: "ก.ย. 2026", source: "trip", text: "ห้องกว้าง เตียงนุ่ม ที่จอดรถเยอะ แต่ถ้าไม่มีรถต้องรอรถรับส่งเป็นรอบ" },
      { score: 9.0, author: TH, when: "ส.ค. 2026", source: "agoda", text: "สระสวยมากช่วงเย็น เด็กเล่นน้ำได้ยาว ห้องอาหารทำอาหารไทยอร่อย" },
      { score: 5.8, author: EN, when: "ก.ค. 2026", source: "booking", lang: "en", text: "Nice property, but our room was next to the lift and we heard it all night." },
      { score: 8.6, author: TH, when: "มิ.ย. 2026", source: "agoda", text: "เงียบกว่าโซนชายหาด เหมาะกับคนอยากพักจริง ๆ อาหารเช้าไม่เยอะแต่อร่อย" },
      { score: 9.4, author: TH, when: "พ.ค. 2026", source: "trip", text: "รับสัตว์เลี้ยงโดยไม่เรื่องมาก แจ้งล่วงหน้าแล้วได้ห้องชั้นล่างติดสวนเลย" },
      { score: 8.2, author: EN, when: "เม.ย. 2026", source: "booking", lang: "en", text: "Good breakfast and easy parking. The hill walk back from the beach is steep." },
      { score: 7.6, author: TH, when: "มี.ค. 2026", source: "agoda", text: "ห้องสะอาด แต่น้ำอุ่นมาช้าช่วงเช้า แจ้งแล้วช่างขึ้นมาดูให้ทันที" },
      { score: 8.8, author: TH, when: "ก.พ. 2026", source: "trip", text: "คุ้มราคา รูปตรงปก ไปครั้งหน้าก็จะพักที่นี่อีก" },
    ],
  },
  "hotel-3": {
    score: 8.1,
    total: 326,
    bySource: { agoda: 158, booking: 104, trip: 64 },
    bars: [["ความสะอาด", 8.5], ["อาหาร", 7.4], ["สิ่งอำนวยความสะดวก", 7.6], ["ทำเล", 8.6], ["ห้องพัก", 8.0], ["บริการ", 8.7]],
    travellers: [["คู่รัก", 82], ["ครอบครัว", 161], ["กลุ่มเพื่อน", 47], ["เดินทางคนเดียว", 36]],
    list: [
      { score: 8.6, author: TH, when: "พ.ย. 2026", source: "agoda", text: "ราคาดีสำหรับครอบครัว ห้องกว้าง จอดรถหน้าที่พักได้เลย" },
      { score: 8.2, author: EN, when: "ต.ค. 2026", source: "booking", lang: "en", text: "Simple, clean and quiet. Walking distance to Jomtien beach and plenty of street food." },
      { score: 7.8, author: TH, when: "ก.ย. 2026", source: "agoda", text: "ห้องสะอาด แอร์เย็น Wi-Fi แรงพอประชุมงานได้ ไม่มีสระแต่ใกล้หาด" },
      { score: 8.8, author: TH, when: "ส.ค. 2026", source: "trip", text: "เจ้าของใจดี ให้ยืมของเล่นชายหาดกับเสื่อฟรี เด็ก ๆ ชอบมาก" },
      { score: 5.4, author: EN, when: "ก.ค. 2026", source: "booking", lang: "en", text: "Fine for one night. The mattress was too firm for us and the walls are thin." },
      { score: 8.4, author: TH, when: "มิ.ย. 2026", source: "agoda", text: "เงียบดี ตอนเช้าเดินไปตลาดได้ ใกล้ร้านสะดวกซื้อ" },
      { score: 8.0, author: TH, when: "พ.ค. 2026", source: "trip", text: "เช็กอินไว ห้องตรงตามรูป ผ้าเช็ดตัวเปลี่ยนให้ทุกวัน" },
      { score: 7.2, author: TH, when: "เม.ย. 2026", source: "agoda", text: "ช่วงวันหยุดที่จอดรถเต็มเร็ว ควรมาถึงก่อนบ่ายสาม" },
      { score: 8.6, author: EN, when: "มี.ค. 2026", source: "booking", lang: "en", text: "Great value. The family room fits four people without feeling crowded." },
      { score: 9.0, author: TH, when: "ก.พ. 2026", source: "agoda", text: "พักสามคืนกับพ่อแม่ ห้องชั้นล่างเดินสะดวก พนักงานช่วยยกกระเป๋าให้" },
    ],
  },
  "hotel-4": {
    score: 8.8,
    total: 742,
    bySource: { agoda: 361, booking: 252, trip: 129 },
    bars: [["ความสะอาด", 9.0], ["อาหาร", 8.6], ["สิ่งอำนวยความสะดวก", 8.8], ["ทำเล", 8.3], ["ห้องพัก", 9.1], ["บริการ", 9.2]],
    travellers: [["คู่รัก", 398], ["ครอบครัว", 143], ["กลุ่มเพื่อน", 121], ["เดินทางคนเดียว", 80]],
    list: [
      { score: 9.0, author: TH, when: "พ.ย. 2026", source: "agoda", text: "วิวพระอาทิตย์ตกจากสระสวยมาก นั่งได้ทั้งเย็น ห้องอาหารบรรยากาศดี" },
      { score: 8.8, author: EN, when: "ต.ค. 2026", source: "booking", lang: "en", text: "The spa and the infinity pool made our weekend. Quiet area, away from the crowds." },
      { score: 8.4, author: TH, when: "ก.ย. 2026", source: "agoda", text: "ห้องตกแต่งสวย เตียงนอนสบาย แต่ทางขึ้นที่พักชัน ควรใช้รถรับส่ง" },
      { score: 9.4, author: TH, when: "ส.ค. 2026", source: "trip", text: "มาฉลองวันครบรอบ ทางที่พักจัดดอกไม้ให้ในห้อง ประทับใจมาก" },
      { score: 7.4, author: EN, when: "ก.ค. 2026", source: "booking", lang: "en", text: "Lovely views, but dinner prices are high and there are few restaurants nearby." },
      { score: 8.6, author: TH, when: "มิ.ย. 2026", source: "agoda", text: "นวดที่สปาดีมาก จองล่วงหน้าช่วงเย็นเพราะคิวเต็มไว" },
      { score: 5.6, author: TH, when: "พ.ค. 2026", source: "trip", text: "วิวดีแต่ Wi-Fi ในห้องหลุดบ่อย และที่จอดรถต้องจอดริมถนนด้านล่าง" },
      { score: 9.2, author: TH, when: "เม.ย. 2026", source: "agoda", text: "เงียบสงบ เหมาะกับคู่รัก พนักงานจำชื่อแขกได้ทุกคน" },
      { score: 8.8, author: EN, when: "มี.ค. 2026", source: "booking", lang: "en", text: "Friendly team and a generous breakfast. The shuttle driver was always on time." },
      { score: 8.2, author: TH, when: "ก.พ. 2026", source: "agoda", text: "สระสวยเหมือนในรูป ห้องน้ำกว้าง น้ำแรงดี" },
    ],
  },
};

export const setReviews = (next: typeof hotelReviews) => void (hotelReviews = next);

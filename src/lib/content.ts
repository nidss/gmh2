/** ข้อความและลำดับของหน้าเว็บ ค่าในไฟล์นี้คือค่าเริ่มต้น หลังบ้านแก้ทับได้ผ่าน settings.ts */
export type SectionId = "resume" | "destinations" | "recommended" | "styles" | "how" | "faq";
export type ContactId = "facebook" | "instagram" | "x" | "line";
export type LoginId = "google" | "facebook" | "apple" | "line" | "email";
export type LangId = "th" | "en" | "zh-Hans";

export type Content = {
  home: {
    title: string;
    sub: string;
    /** รหัสรูป */
    photo: string;
    /** รูปที่เปลี่ยนของส่วนเลือกตามสไตล์ key คือ id ใน styles */
    styles?: Record<string, string>;
    sections: { id: SectionId; title: string; on: boolean }[];
  };
  /** auto = เลือกตามประเทศของผู้ใช้จาก pool, ปิด auto = โชว์ ids ตามลำดับ */
  recommended: { auto: boolean; pool: string[]; ids: string[] };
  faq: { q: string; a: string; on: boolean }[];
  footer: {
    intro: string;
    note: string;
    /** จำนวนเมืองในแถวจุดหมาย */
    cities: number;
    help: { label: string; href: string; on: boolean }[];
    contacts: { id: ContactId; name: string; href: string; on: boolean }[];
  };
  general: { name: string; currency: string; timezone: string; email: string; /** รหัสรูปโลโก้ที่อัปโหลด */ logo?: string; closed: boolean; closedText: string };
  login: { methods: Record<LoginId, boolean>; sender: string; verify: boolean; mails: { id: string; name: string; subject: string; on: boolean }[] };
  languages: { id: LangId; on: boolean }[];
};

/** การ์ดในส่วนเลือกตามสไตล์การพัก id คือรหัสรูปเริ่มต้น f คือตัวกรองที่เปิดเมื่อกด */
export const styles = [
  { id: "style-sea", title: "ติดทะเล", sub: "พัทยา ภูเก็ต หัวหิน บางแสน", f: "beach" },
  { id: "style-pool", title: "มีสระว่ายน้ำ", sub: "พัทยา กรุงเทพฯ ภูเก็ต หัวหิน เชียงใหม่", f: "pool" },
  { id: "style-family", title: "เหมาะกับครอบครัว", sub: "ที่พัก 3 แห่งในพัทยา", f: "family" },
  { id: "style-pet", title: "รับสัตว์เลี้ยง", sub: "พัทยา กรุงเทพฯ เชียงใหม่ ภูเก็ต", f: "pets" },
];

export const defaultContent: Content = {
  home: {
    title: "เทียบราคาที่พักในที่เดียว",
    sub: "ดูราคาจากหลายเว็บพร้อมกัน แล้วเลือกดีลที่คุ้มที่สุด",
    photo: "hero",
    sections: [
      { id: "resume", title: "ดูต่อจากครั้งก่อน", on: true },
      { id: "destinations", title: "จุดหมายยอดนิยม", on: true },
      { id: "recommended", title: "ที่พักแนะนำ", on: true },
      { id: "styles", title: "เลือกตามสไตล์การพัก", on: true },
      { id: "how", title: "Go More Hub เทียบราคาให้อย่างไร", on: true },
      { id: "faq", title: "คำถามที่พบบ่อย", on: true },
    ],
  },
  recommended: {
    auto: true,
    pool: ["hotel-3", "hotel-2", "hotel-1", "hotel-6", "hotel-9", "hotel-10", "hotel-11", "hotel-12", "hotel-13", "hotel-14", "hotel-15"],
    ids: ["hotel-3", "hotel-2", "hotel-1", "hotel-6"],
  },
  faq: [
    { q: "จองที่พักกับ Go More Hub ได้เลยไหม", a: "ได้เฉพาะที่พักที่มีข้อเสนอของ Go More Hub คุณจ่ายเงินบนเว็บนี้แล้วรอโรงแรมกดรับ ข้อเสนออื่นต้องไปจองและจ่ายเงินที่เว็บนั้นโดยตรง", on: true },
    { q: "ราคาที่แสดงรวมภาษีและค่าธรรมเนียมแล้วหรือยัง", a: "รวมแล้ว ตามข้อมูลที่ได้รับจากเว็บจอง แต่บางที่พักอาจเก็บค่าใช้จ่ายเพิ่มเมื่อเข้าพัก", on: true },
    { q: "ทำไมราคาบนเว็บจองไม่ตรงกับที่เห็นที่นี่", a: "ราคาและห้องว่างมาจากเว็บจองและอาจเปลี่ยนก่อนที่คุณจะจองเสร็จ ให้ยึดราคาสุดท้ายบนเว็บจอง", on: true },
    { q: "ถ้าต้องการยกเลิกหรือเปลี่ยนวันต้องติดต่อใคร", a: "ถ้าจองกับ Go More Hub ยกเลิกได้ในหน้าการจองของฉัน ถ้าจองกับเว็บอื่น ให้ติดต่อเว็บนั้น เราไม่มีข้อมูลการจองและแก้ไขแทนไม่ได้", on: true },
  ],
  footer: {
    intro: "เทียบราคาที่พักจากหลายเว็บในที่เดียว\nจองและจ่ายเงินกับเว็บที่คุณเลือก",
    note: "",
    cities: 6,
    help: [
      { label: "เทียบราคาอย่างไร", href: "/th#how", on: true },
      { label: "คำถามที่พบบ่อย", href: "/th#faq", on: true },
      { label: "การจองของฉัน", href: "/th/bookings", on: true },
      { label: "นโยบายความเป็นส่วนตัว", href: "/th/privacy-policy", on: true },
      { label: "ข้อตกลงการใช้งาน", href: "/th/terms-of-service", on: true },
    ],
    contacts: [
      { id: "facebook", name: "Facebook", href: "", on: true },
      { id: "instagram", name: "Instagram", href: "", on: true },
      { id: "x", name: "X", href: "", on: true },
      { id: "line", name: "LINE", href: "", on: true },
    ],
  },
  general: {
    name: "Go More Hub",
    currency: "THB",
    timezone: "Asia/Bangkok",
    email: "hello@example.com",
    closed: false,
    closedText: "กำลังปรับปรุงเว็บ กลับมาอีกครั้งเร็ว ๆ นี้",
  },
  login: {
    methods: { google: true, facebook: true, apple: true, line: true, email: true },
    sender: "no-reply@example.com",
    verify: true,
    mails: [
      { id: "welcome", name: "ยินดีต้อนรับสมาชิกใหม่", subject: "ยินดีต้อนรับสู่ Go More Hub", on: true },
      { id: "reset", name: "ตั้งรหัสผ่านใหม่", subject: "ลิงก์ตั้งรหัสผ่านใหม่ของคุณ", on: true },
      { id: "invite-hotel", name: "เชิญโรงแรมเข้าระบบ", subject: "คำเชิญเปิดขายห้องพักกับ Go More Hub", on: true },
      { id: "new-booking", name: "มีคำขอจองใหม่ ถึงโรงแรม", subject: "มีคำขอจองใหม่ กดรับภายในเวลาที่กำหนด", on: true },
      { id: "booked", name: "ส่งคำขอจองแล้ว ถึงผู้จอง", subject: "ได้รับคำขอจองแล้ว รอโรงแรมยืนยัน", on: true },
      { id: "confirmed", name: "โรงแรมรับการจอง", subject: "การจองยืนยันแล้ว ใบยืนยันอยู่ในอีเมลนี้", on: true },
      { id: "refused", name: "โรงแรมไม่รับ หรือหมดเวลารับ", subject: "จองไม่สำเร็จ เราคืนเงินเต็มจำนวน", on: true },
      { id: "cancelled", name: "ยกเลิกการจอง", subject: "ยกเลิกการจองแล้ว", on: true },
      { id: "drop", name: "แจ้งเตือนราคาลด", subject: "ที่พักที่คุณบันทึกไว้ราคาลดแล้ว", on: false },
    ],
  },
  languages: [{ id: "th", on: true }, { id: "en", on: true }, { id: "zh-Hans", on: true }],
};

export let content = defaultContent;
export const setContent = (next: Content) => void (content = next);
export const sectionTitle = (id: SectionId) => content.home.sections.find((s) => s.id === id)!.title;

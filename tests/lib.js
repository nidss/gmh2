// ของที่ทุกชุดใช้ร่วมกัน ชุดเทสต์เปิดเบราว์เซอร์ผ่าน chromium ในไฟล์นี้เสมอ
const path = require("path");
const playwright = require("playwright");

/** ที่อยู่ของหน้าแรก run.js เป็นคนตั้งให้ */
const U = process.env.TEST_URL;
if (!U) {
  console.error("รันผ่าน npm test หรือ node tests/run.js <ชื่อชุด>");
  process.exit(1);
}
const host = new URL(U).host;
/** วันที่ในเทสต์คงที่ ไม่งั้นวันที่เริ่มต้นของเว็บ (28 ก.พ. 2027) จะกลายเป็นอดีต */
const NOW = new Date("2026-12-23T10:00:00+07:00");
const refuse = JSON.stringify({ analytics: false, ads: false, at: NOW.getTime() });

/** รูปทดสอบที่ run.js สร้างไว้ */
const F = (name) => path.join(__dirname, ".tmp", name);

const chromium = {
  /** consent: false = ให้แถบคุกกี้ขึ้น ปกติตอบปฏิเสธไว้ก่อนเพื่อไม่ให้แถบบังปุ่ม */
  async launch({ consent = true } = {}) {
    const b = await playwright.chromium.launch();
    const open = b.newContext.bind(b);
    b.newContext = async (options) => {
      const c = await open({ timezoneId: "Asia/Bangkok", locale: "th-TH", ...options });
      await c.clock.setSystemTime(NOW);
      // ไม่ยิงบริการภายนอกจริง ชุดที่ต้องการคำตอบลงทะเบียน route ของตัวเองทับ
      await c.route((url) => url.protocol.startsWith("http") && url.host !== host, (r) => r.abort());
      if (consent) await c.addInitScript((v) => { localStorage["gmh.consent"] ??= v; }, refuse);
      return c;
    };
    b.newPage = async (options) => (await b.newContext(options)).newPage();
    return b;
  },
};

/** จบชุด มีข้อไม่ผ่านแล้ว run.js จะรายงานและคืน exit code 1 */
const finish = (bad) => {
  console.log(bad ? `ไม่ผ่าน ${bad} ข้อ` : "ผ่านทุกข้อ");
  process.exitCode = bad ? 1 : 0;
};

module.exports = { chromium, U, F, finish };

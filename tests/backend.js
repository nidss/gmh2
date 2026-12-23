// หลังบ้าน: แก้แล้วมีผลกับหน้าเว็บ คืนค่าเริ่มต้นได้ และสิทธิ์ตามบทบาท
const { chromium, U, F, finish } = require("./lib");
const T = {};
const t = (n, f) => (T[n] = f);
const save = async (p) => {
  await p.getByRole("button", { name: "บันทึก", exact: true }).click();
  await p.waitForTimeout(150);
};
const ok = (c, m) => {
  if (!c) throw new Error("FAIL " + m);
};
const go = (p, u) => p.goto(U + u).then(() => p.waitForTimeout(800));
t("hotel edit+rename+persist+reset", async (p) => {
  await go(p, "admin/hotels/edit/?id=hotel-1");
  await p.getByLabel("ชื่อที่พัก").fill("โรงแรมทดสอบ");
  await p.getByLabel("ระดับดาว").selectOption("3");
  await save(p);
  await go(p, "hotels/hotel-1/");
  ok((await p.getByRole("heading", { level: 1 }).innerText()) == "โรงแรมทดสอบ", "name");
  ok(/โรงแรมทดสอบ/.test(await p.title()), "title " + (await p.title()));
  await p.reload();
  await p.waitForTimeout(400);
  ok((await p.getByRole("heading", { level: 1 }).innerText()) == "โรงแรมทดสอบ", "persist");
  await go(p, "admin/hotels/");
  await p.getByRole("button", { name: "คืนค่าเริ่มต้น" }).click();
  await p.getByRole("dialog").getByRole("button", { name: "คืนค่าเริ่มต้น" }).click();
  await p.waitForTimeout(200);
  ok((await p.evaluate(() => localStorage.getItem("gmh.site"))) == "{}", "reset");
  await go(p, "hotels/hotel-1/");
  ok(/ม่านฟ้า/.test(await p.getByRole("heading", { level: 1 }).innerText()), "back");
});
t("hotel hide/delete", async (p) => {
  await go(p, "admin/hotels/");
  await p.getByRole("switch", { name: /ลมทะเล/ }).click();
  await p.getByRole("button", { name: /^ลบ จอมเทียน/ }).click();
  await p.getByRole("button", { name: "ลบที่พัก" }).click();
  await save(p);
  await go(p, "hotels/?city=pattaya");
  const x = await p.locator("main").innerText();
  ok(!/ลมทะเล เรส/.test(x) && !/จอมเทียน การ์เดน/.test(x) && /เดอะ พาล์ม/.test(x), "list");
  await go(p, "hotels/hotel-3/");
  ok(/ไม่พบที่พัก/.test(await p.locator("main").innerText()), "hidden page");
});
t("new hotel", async (p) => {
  await go(p, "admin/hotels/new/");
  await p.getByRole("button", { name: "สร้างที่พัก" }).click();
  ok(await p.getByText("ใส่ชื่อที่พัก").isVisible(), "err");
  await p.getByLabel("ชื่อที่พัก").fill("บ้านใหม่");
  await p.getByLabel("เมือง").selectOption("hua-hin");
  ok(await p.getByText("อัปโหลดรูปหลักก่อน").isVisible(), "photo err");
  await p.getByLabel(/^อัปโหลดรูป /).setInputFiles(F("ext.webp"));
  await p.getByLabel(/^อัปโหลดรูปใหม่/).waitFor({ state: "attached" });
  await p.getByLabel("ราคาต่อคืนที่ Agoda (บาท)").fill("1234");
  await p.getByLabel("ราคาต่อคืนที่ Expedia (บาท)").fill("1300");
  await p.getByRole("button", { name: "สร้างที่พัก" }).click();
  await p.waitForURL(/edit/);
  ok(await p.getByLabel("ระดับดาว").isVisible(), "info tab");
  ok((await p.evaluate(() => JSON.parse(localStorage["gmh.site"]).hotels[0].offers.length)) == 2, "two offers");
  await p.getByRole("switch", { name: "แสดงบนหน้าเว็บ" }).click();
  await save(p);
  await go(p, "hotels/?city=hua-hin");
  await p.getByRole("link", { name: "บ้านใหม่" }).first().click();
  await p.waitForURL(/view/);
  await p.waitForTimeout(400);
  ok((await p.getByRole("heading", { level: 1 }).innerText()) == "บ้านใหม่", "view");
  ok(/บ้านใหม่/.test(await p.title()), "t");
});
t("price/offers", async (p) => {
  await go(p, "admin/hotels/edit/?id=hotel-6&tab=offers");
  await p.getByLabel("ราคาของข้อเสนอที่ 1").fill("");
  ok(await p.getByRole("button", { name: "บันทึก", exact: true }).isDisabled(), "bad price");
  await p.getByLabel("ราคาของข้อเสนอที่ 1").fill("999");
  await save(p);
  await go(p, "hotels/?city=bangkok");
  ok(/999/.test(await p.locator("main").innerText()), "price");
});
t("provider off + affiliate", async (p) => {
  await go(p, "admin/providers/");
  await p.getByRole("switch", { name: /Trip/ }).click();
  await save(p);
  await go(p, "admin/providers/edit/?id=booking");
  await p.getByPlaceholder("เช่น 1234567").fill("A&B 1");
  await p.getByLabel("รูปแบบลิงก์").fill("https://www.booking.com/?aid={affiliate}&in={checkin}&q={hotel}");
  await save(p);
  await go(p, "");
  ok(!(await p.locator('#how img[alt="Trip.com"]').count()) && (await p.locator('#how img[alt="Agoda"]').count()), "how");
  await go(p, "redirect/?hotel=hotel-1&offer=booking-1");
  const h = await p.getByRole("link", { name: "คลิกที่นี่" }).getAttribute("href");
  ok(h.startsWith("https://www.booking.com/?aid=A%26B%201&in=20"), h);
  await go(p, "redirect/?hotel=hotel-1&offer=trip-1");
  ok(/ไม่พบข้อเสนอ/.test(await p.locator("main").innerText()), "off offer");
  await go(p, "admin/providers/edit/?id=agoda");
  await p.getByLabel("หน้าแรกของเว็บ").fill("javascript:alert(1)");
  ok(await p.getByRole("button", { name: "บันทึก", exact: true }).isDisabled(), "js url");
});
t("last provider locked", async (p) => {
  await go(p, "admin/providers/");
  for (const n of ["Trip", "Booking", "Expedia"]) await p.getByRole("switch", { name: new RegExp(n) }).click();
  ok(await p.getByRole("switch", { name: /Agoda/ }).isDisabled(), "lock");
});
t("home content", async (p) => {
  await go(p, "admin/home/");
  await p.getByLabel("หัวข้อใหญ่").fill("หัวใหม่");
  await p.getByRole("switch", { name: /สไตล์/ }).click();
  await p.getByRole("button", { name: /^เลื่อน ที่พักแนะนำ ขึ้น/ }).click();
  await save(p);
  await go(p, "");
  const x = await p.locator("main").innerText();
  ok((await p.locator("h1").innerText()) == "หัวใหม่", "h1");
  ok(!/เลือกตามสไตล์/.test(x), "sec");
  ok(x.indexOf("ที่พักแนะนำ") < x.indexOf("จุดหมายยอดนิยม"), "order");
});
t("recommended manual", async (p) => {
  await go(p, "admin/recommended/");
  await p.getByText("จัดเองทุกตำแหน่ง").click();
  await p.getByRole("button", { name: /^ลบ ลมทะเล/ }).click();
  await p.getByRole("button", { name: /^เพิ่ม บ้านไม้/ }).click();
  await save(p);
  await go(p, "");
  const n = await p.locator("article h3").allInnerTexts();
  ok(n.length == 4 && n[0] == "เดอะ พาล์ม พัทยา" && n[3] == "บ้านไม้เวียงพิงค์", n.join());
});
t("faq", async (p) => {
  await go(p, "admin/faq/");
  await p.getByRole("button", { name: "เพิ่มคำถาม" }).click();
  ok(await p.getByRole("button", { name: "บันทึก", exact: true }).isDisabled(), "empty");
  await p.getByLabel("คำถามข้อที่ 5").fill("ถามใหม่");
  await p.getByLabel("คำตอบข้อที่ 5").fill("ตอบ");
  await p.getByRole("switch", { name: "แสดงข้อที่ 1" }).click();
  await save(p);
  await go(p, "");
  ok((await p.locator("#faq details").count()) == 4 && /ถามใหม่/.test(await p.locator("#faq").innerText()), "faq");
});
t("footer/contacts/login/lang/general", async (p) => {
  await go(p, "admin/footer/");
  await p.getByLabel("ลิงก์ LINE").fill("http://x");
  ok(await p.getByRole("button", { name: "บันทึก", exact: true }).isDisabled(), "http");
  await p.getByLabel("ลิงก์ LINE").fill("https://line.me/x");
  await p.getByRole("switch", { name: "แสดง X" }).click();
  await p.getByLabel("จำนวนเมืองในแถวจุดหมาย").selectOption("4");
  await save(p);
  await go(p, "admin/login/");
  await p.getByRole("switch", { name: "เปิด Apple" }).click();
  await save(p);
  await go(p, "admin/languages/");
  await p.getByRole("switch", { name: /English/ }).click();
  await p.getByLabel("ดูข้อเสนอ ภาษาจีน").fill("查看优惠");
  await save(p);
  ok(await p.evaluate(() => JSON.parse(localStorage["gmh.office"]).words && JSON.parse(localStorage["gmh.site"]).languages), "both");
  await go(p, "");
  ok((await p.getByRole("link", { name: "LINE" }).getAttribute("href")) == "https://line.me/x", "line");
  ok(!(await p.getByRole("button", { name: "X", exact: true }).count()), "x");
  ok((await p.getByRole("navigation", { name: "จุดหมาย" }).getByRole("link").count()) == 4, "4");
  await p.getByRole("button", { name: "เปลี่ยนภาษา" }).click();
  ok((await p.locator("#language-list li").count()) == 2, "lang");
  await p.keyboard.press("Escape");
  await p.getByRole("button", { name: "เข้าสู่ระบบ" }).click();
  ok(!(await p.getByRole("button", { name: /Apple/ }).count()), "apple");
});
t("maintenance + wipe", async (p) => {
  await go(p, "admin/general/");
  await p.getByRole("switch", { name: "ปิดปรับปรุงเว็บ" }).click();
  await save(p);
  await go(p, "hotels/");
  ok(/ปิดปรับปรุงชั่วคราว/.test(await p.locator("main").innerText()), "closed");
  await go(p, "admin/general/");
  await p.getByRole("button", { name: "คืนค่าเริ่มต้นทั้งหมด" }).click();
  await p.getByRole("button", { name: "ลบค่าที่แก้ทั้งหมด" }).click();
  await go(p, "");
  ok(await p.locator("h1").count(), "open");
});
t("legal", async (p) => {
  await go(p, "admin/legal/");
  await p.getByLabel("เนื้อหาหัวข้อที่ 1").fill("ย่อหน้า\n\n- **หัว** รายละเอียด\n- สอง");
  await save(p);
  await go(p, "privacy-policy/");
  const s = await p.locator("#s1").innerText();
  ok(/หัว: รายละเอียด/.test(s) && (await p.locator("#s1 li").count()) == 2, s);
});
t("cities/countries/amenity/review", async (p) => {
  await go(p, "admin/countries/");
  await p.getByRole("button", { name: "เพิ่มประเทศ" }).click();
  const d = p.getByRole("dialog");
  await d.getByLabel(/รหัสประเทศ/).fill("QA");
  await d.getByLabel("ชื่อที่แสดง").fill("กาตาร์");
  await d.getByRole("button", { name: "เพิ่มประเทศ" }).click();
  await p.getByRole("switch", { name: "แสดง ฝรั่งเศส" }).click();
  await save(p);
  await go(p, "admin/cities/edit/?id=new");
  await p.getByLabel("ชื่อเมือง").fill("โดฮา");
  await p.getByLabel("ประเทศ").selectOption("qa");
  await p.getByLabel("กลุ่ม").selectOption("popular");
  ok(await p.getByText("อัปโหลดรูปเมืองก่อนบันทึก").isVisible(), "city photo err");
  await p.getByLabel(/^อัปโหลดรูป /).setInputFiles(F("ext.webp"));
  await p.getByLabel(/^อัปโหลดรูปใหม่/).waitFor({ state: "attached" });
  await save(p);
  await p.waitForTimeout(500);
  ok(/cities\/$/.test(p.url()), p.url());
  await go(p, "hotels/");
  const x = await p.locator("main").innerText();
  ok(/โดฮา/.test(x) && /กาตาร์/.test(x) && !/ปารีส/.test(x) && !/ฝรั่งเศส/.test(x), "places");
  await go(p, "hotels/hotel-14/");
  ok(/ไม่พบ/.test(await p.locator("main").innerText()), "paris hotel");
  await go(p, "admin/amenities/");
  await p.getByLabel("ชื่อของ pool").fill("สระน้ำ");
  await p.getByRole("switch", { name: /ฟิตเนส/ }).click();
  await save(p);
  await go(p, "hotels/?all=1");
  const y = await p.getByLabel("ตัวกรอง").first().innerText();
  ok(/สระน้ำ/.test(y) && !/ฟิตเนส/.test(y), "amen");
  await go(p, "admin/reviews/");
  await p.getByRole("switch", { name: "แสดงรีวิวนี้" }).first().click();
  await save(p);
  ok((await p.getByText("ซ่อนอยู่").count()) == 1, "still listed");
  await go(p, "hotels/hotel-1/");
  ok(!/เดินไปหาดไม่กี่ก้าว/.test(await p.locator("#reviews").innerText()), "hidden");
});
t("roles", async (p) => {
  const menu = () => p.getByRole("navigation", { name: "เมนูหลังบ้าน" }).getByRole("link").count();
  const as = async (r) => {
    await p.evaluate((r) => localStorage.setItem("gmh.role", JSON.stringify(r)), r);
    await go(p, "admin/");
  };
  await as("owner");
  ok((await menu()) == 26, "owner " + (await menu()));
  await as("admin");
  const a = await menu();
  await as("editor");
  const e = await menu();
  await as("viewer");
  const v = await menu();
  console.log("menus", a, e, v);
  await go(p, "admin/hotels/");
  ok((await p.getByRole("switch").first().isDisabled()) && (await p.getByRole("button", { name: "เพิ่มที่พัก" }).isDisabled()), "ro");
  await p.getByLabel("เมือง", { exact: true }).selectOption("phuket");
  ok((await p.locator("tbody tr").count()) == 1, "filter works");
  await go(p, "admin/general/");
  ok(/เข้าหน้านี้ไม่ได้/.test(await p.locator("main").innerText()), "deny");
  await as("owner");
  await go(p, "admin/roles/");
  await p.getByLabel("สิทธิ์และตั้งค่าระบบ ของคนดูรายงาน").selectOption("1");
  await save(p);
  await as("viewer");
  ok((await menu()) == v + 4, "granted");
});
t("leave guard + log + logout", async (p) => {
  await go(p, "admin/faq/");
  await p.getByLabel("คำถามข้อที่ 1").fill("xx");
  await p.getByRole("link", { name: "หน้าแรก" }).click();
  await p.getByRole("dialog").getByRole("button", { name: "ยกเลิก" }).click();
  ok(/faq/.test(p.url()), "stay");
  await p.getByRole("link", { name: "หน้าแรก" }).click();
  await p.getByRole("button", { name: "ออกจากหน้านี้" }).click();
  await p.waitForURL(/admin\/home/);
  await p.waitForTimeout(300);
  await p.getByLabel("หัวข้อใหญ่").fill("ก");
  await save(p);
  await p.getByRole("link", { name: "ประวัติการแก้ไข" }).click();
  await p.waitForTimeout(400);
  ok(/แก้หน้าแรก/.test(await p.locator("tbody tr").first().innerText()), "log");
  await p.getByRole("button", { name: "ออกจากระบบ" }).click();
  ok(await p.getByText("เข้าสู่ระบบหลังบ้าน").count(), "out");
  await p.getByRole("button", { name: /^ผู้ดูแล/ }).click();
  ok(await p.getByRole("navigation", { name: "เมนูหลังบ้าน" }).count(), "in");
});
t("other tab live + footer admin link + spa", async (p, c) => {
  await go(p, "");
  const q = await c.newPage();
  await go(q, "admin/home/");
  await q.getByLabel("หัวข้อใหญ่").fill("จากอีกแท็บ");
  await save(q);
  await p.waitForTimeout(300);
  ok((await p.locator("h1").innerText()) == "จากอีกแท็บ", "sync");
  await p.getByRole("link", { name: "Admin" }).click();
  await p.waitForURL(/admin/);
  await p.waitForTimeout(300);
  ok((await p.locator("h1").innerText()) == "ภาพรวม", "ov");
});
t("keyboard chart + picker", async (p) => {
  await go(p, "admin/reports/");
  await p.getByRole("slider").focus();
  await p.keyboard.press("ArrowLeft");
  ok(/547 คลิก|468|471/.test(await p.getByRole("slider").innerText()), "tip");
  await go(p, "admin/hotels/edit/?id=hotel-2");
  await p.getByLabel(/^อัปโหลดรูปใหม่/).setInputFiles(F("ext.webp"));
  await p.waitForTimeout(600);
  await save(p);
  await go(p, "hotels/?city=pattaya");
  ok(await p.locator('article img[src^="blob:"]').count(), "photo");
});
(async () => {
  const b = await chromium.launch();
  const q = Object.entries(T);
  let bad = 0;
  await Promise.all(
    Array.from({ length: 5 }, async () => {
      let j;
      while ((j = q.shift())) {
        const c = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: "Asia/Bangkok", locale: "th-TH" });
        c.setDefaultTimeout(6000);
        const p = await c.newPage();
        p.on("pageerror", (e) => {
          bad++;
          console.log(j[0], "PAGEERR", e.message.slice(0, 250));
        });
        p.on("dialog", (d) => d.accept());
        await p.goto(U + "admin/");
        await p.evaluate(() => {
          localStorage.setItem("gmh.role", '"owner"');
        });
        try {
          await j[1](p, c);
          console.log("ok", j[0]);
        } catch (e) {
          bad++;
          console.log("XX", j[0], e.message.slice(0, 500));
        }
        await c.close();
      }
    }),
  );
  await b.close();
  finish(bad);
})();

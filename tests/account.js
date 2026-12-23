// เข้าสู่ระบบ เมนูบัญชี เปลี่ยนรหัสผ่าน และรายการที่บันทึก
const { chromium, U, finish } = require("./lib");
const ok = (c, m) => {
  if (!c) throw Error("FAIL " + m);
};
(async () => {
  const b = await chromium.launch();
  let bad = 0;
  const run = async (n, w, f) => {
    const c = await b.newContext({ viewport: { width: w, height: w > 500 ? 900 : 844 } });
    await c.addInitScript(() => (localStorage["gmh.country"] ??= "{}"));
    const p = await c.newPage();
    const er = [];
    p.on("pageerror", (e) => er.push(e.message));
    p.on("console", (m) => m.type() == "error" && !/country.is|ERR_/.test(m.text()) && er.push(m.text()));
    try {
      await p.goto(U);
      await p.waitForTimeout(600);
      await f(p);
      const s = await p.evaluate(() => document.documentElement.scrollWidth);
      ok(s <= w, "overflow");
      if (er.length) throw Error("js " + er[0]);
      console.log("ok", n, w);
    } catch (e) {
      bad++;
      console.log("BAD", n, w, e.message.slice(0, 300));
    }
    await c.close();
  };
  const email = async (p, create) => {
    await p.getByRole("button", { name: "เข้าสู่ระบบ" }).click();
    await p.getByRole("button", { name: /ด้วยอีเมล/ }).click();
    if (create) await p.getByRole("button", { name: "สร้างบัญชี" }).click();
    await p.getByLabel("อีเมล", { exact: true }).fill("somchai@example.com");
    await p.getByLabel(create ? "ตั้งรหัสผ่าน" : "รหัสผ่าน", { exact: true }).fill("secret-old1");
    await p
      .locator("dialog form button")
      .filter({ hasText: create ? /^สร้างบัญชี$/ : /^เข้าสู่ระบบ$/ })
      .first()
      .click();
  };
  const prof = (p) => p.getByRole("button", { name: /^บัญชีของ/ });
  for (const w of [1440, 390])
    await Promise.all([
      run("google+pages", w, async (p) => {
        await p.getByRole("button", { name: "เข้าสู่ระบบ" }).click();
        await p.getByRole("button", { name: /Google/ }).click();
        await prof(p).click();
        for (const [l, h, n] of [
          ["ที่บันทึกไว้", "ที่พักที่บันทึก", 4],
          ["ดูล่าสุด", "ที่พักที่ดูล่าสุด", 6],
          ["ค้นหาล่าสุด", "การค้นหาล่าสุด", 4],
        ]) {
          if (!(await p.locator("#account-list").count())) await prof(p).click();
          await p.locator("#account-list").getByRole("link", { name: l }).click();
          await p.getByRole("heading", { level: 1, name: h }).waitFor();
          ok(!(await p.locator("#account-list").count()), "closed");
          ok((await p.locator("main ul>li").count()) == n, l + (await p.locator("main ul>li").count()));
          await p.waitForTimeout(500);
        }
        await p.reload();
        await prof(p).waitFor();
        await p.getByRole("button", { name: "ล้างประวัติ" }).click();
        ok(await p.getByText("ยังไม่มีประวัติการค้นหา").isVisible(), "clear");
        await prof(p).click();
        await p.getByRole("button", { name: "แก้ไขรหัสผ่าน" }).click();
        ok(!(await p.getByLabel("รหัสผ่านปัจจุบัน").count()), "no current");
        ok(await p.getByText(/เข้าสู่ระบบด้วย Google/).isVisible(), "note");
        await p.keyboard.press("Escape");
        await prof(p).click();
        await p.getByRole("button", { name: "ออกจากระบบ" }).click();
        await p.getByRole("button", { name: "เข้าสู่ระบบ" }).waitFor();
        await email(p);
        await p.waitForTimeout(200);
        ok(await p.getByText("ยังไม่มีประวัติการค้นหา").isVisible(), "no refill");
      }),
      run("email+password", w, async (p) => {
        await email(p);
        await prof(p).click();
        ok(/somchai@example.com/.test(await p.locator("#account-list").innerText()), "mail");
        await p.keyboard.press("Escape");
        ok(!(await p.locator("#account-list").count()), "esc");
        await prof(p).click();
        await p.getByRole("button", { name: "แก้ไขรหัสผ่าน" }).click();
        const d = p.getByRole("dialog", { name: "แก้ไขรหัสผ่าน" });
        const F = (l) => d.getByLabel(l, { exact: true });
        await p.waitForTimeout(300);
        await F("รหัสผ่านปัจจุบัน").fill("secret-old1");
        await F("รหัสผ่านใหม่").fill("secret-old1");
        await F("ยืนยันรหัสผ่านใหม่").fill("secret-old1");
        const sv = d.getByRole("button", { name: "บันทึกรหัสผ่านใหม่" });
        await sv.click();
        ok(await d.getByText(/ต้องไม่ซ้ำ/).isVisible(), "same");
        await F("รหัสผ่านใหม่").fill("secret-new1");
        ok(!(await d.getByText(/ต้องไม่ซ้ำ/).count()), "same gone");
        await sv.click();
        ok(await d.getByText(/ไม่ตรงกัน/).isVisible(), "mismatch");
        await F("ยืนยันรหัสผ่านใหม่").fill("secret-new1");
        await sv.click();
        ok(!(await d.isVisible()), "closed");
        ok(!/secret/.test(await p.evaluate(() => JSON.stringify(localStorage))), "leak");
        await prof(p).click();
        await p.getByRole("button", { name: "แก้ไขรหัสผ่าน" }).click();
        ok((await F("รหัสผ่านปัจจุบัน").inputValue()) == "", "cleared");
        await d.getByRole("link", { name: "ลืมรหัสผ่าน?" }).click();
        await p.waitForURL(/forgot/);
      }),
      run("create empty", w, async (p) => {
        await email(p, true);
        await prof(p).click();
        await p.locator("#account-list").getByRole("link", { name: "ที่บันทึกไว้" }).click();
        await p.getByText("ยังไม่ได้บันทึกที่พัก").waitFor({ timeout: 4000 });
      }),
      run("reset page", w, async (p) => {
        await p.goto(U + "forgot-password/?step=reset");
        await p.getByLabel("รหัสผ่านใหม่", { exact: true }).fill("abcdefgh");
        await p.getByLabel("ยืนยันรหัสผ่านใหม่").fill("x");
        await p.getByRole("button", { name: "บันทึกรหัสผ่านใหม่" }).click();
        ok(await p.getByText(/ไม่ตรงกัน/).isVisible(), "mm");
        await p.getByLabel("ยืนยันรหัสผ่านใหม่").fill("abcdefgh");
        await p.getByRole("button", { name: "บันทึกรหัสผ่านใหม่" }).click();
        await p.waitForURL(/th\/$/);
      }),
    ]);
  finish(bad);
  await b.close();
})();

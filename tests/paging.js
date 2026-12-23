// ทุกตารางต้องมีแถบแบ่งหน้า และกดเปลี่ยนหน้า ค้นหา เรียงลำดับ ได้ถูกต้อง
const { chromium, U, finish } = require("./lib");
(async () => {
  const br = await chromium.launch();
  let bad = 0;
  const S = { "gmh.role": '"owner"', "gmh.partner": '{"hotel":"hotel-7","role":"owner"}' };
  const T = async (name, w, fn, seed = {}) => {
    const c = await br.newContext({ viewport: { width: w, height: 900 } });
    c.setDefaultTimeout(6000);
    await c.addInitScript(
      (s) => {
        for (const k in s) localStorage[k] ??= s[k];
      },
      { ...S, ...seed },
    );
    const p = await c.newPage();
    const er = [];
    p.on("pageerror", (e) => er.push(e.message));
    p.on("console", (m) => m.type() == "error" && /hydrat|react|key/i.test(m.text()) && er.push(m.text().slice(0, 150)));
    try {
      await fn(p, (v, m) => {
        if (!v) throw Error(m);
      });
      if (er.length) throw Error(er[0]);
      console.log("ok", name, w);
    } catch (e) {
      bad++;
      console.log("BAD", name, w, e.message.split("\n").slice(0, 3).join(" | "));
    }
    await c.close();
  };
  const nav = (p) => p.getByRole("navigation", { name: "แบ่งหน้า" });
  const txt = (p) => nav(p).first().getByRole("status").innerText();
  const b = (p, n) => nav(p).first().getByRole("button", { name: n, exact: true });
  const pages = [
    ["admin/hotels/", 1],
    ["admin/cities/", 1],
    ["admin/countries/", 1],
    ["admin/amenities/", 1],
    ["admin/reviews/", 1],
    ["admin/providers/", 1],
    ["admin/members/", 1],
    ["admin/admins/", 1],
    ["admin/log/", 1],
    ["admin/direct/", 1],
    ["admin/bookings/", 1],
    ["admin/payouts/", 3],
    ["admin/languages/", 1],
    ["admin/media/", 1],
    ["admin/recommended/", 1],
    ["partner/rooms/", 1],
    ["partner/bookings/", 1],
    ["partner/income/", 1],
  ];
  const many = {
    "gmh.office": JSON.stringify({
      admins: Array.from({ length: 87 }, (_, i) => ({
        id: "x" + i,
        name: "คน " + (i + 1),
        email: i + "@example.com",
        role: i ? "editor" : "owner",
        status: "active",
        seen: "-",
      })),
    }),
  };
  const J = [];
  for (const w of [1440, 390])
    J.push(() =>
      T("present", w, async (p, ok) => {
        for (const [u, n] of pages) {
          await p.goto(U + u);
          await nav(p).first().waitFor();
          const k = await nav(p).count();
          ok(k === n, u + " " + k);
          ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), u + " overflow");
        }
      }),
    );
  J.push(() =>
    T("cities order", 1440, async (p, ok) => {
      await p.goto(U + "admin/cities/");
      console.log(await txt(p));
      const r = () => p.locator("tbody tr");
      const last = await r().last().locator("a").first().innerText();
      await r().last().getByRole("button", { name: /ลง$/ }).click();
      ok((await r().last().locator("a").first().innerText()) !== last, "moved");
      await b(p, "ถัดไป").click();
      ok((await r().first().innerText()).startsWith("11"), "number");
      ok((await r().first().locator("a").first().innerText()) === last, "crossed");
      ok(await b(p, "ถัดไป").isDisabled(), "end");
      await p
        .getByRole("button", { name: /^จุดหมายน่าสนใจ/ })
        .or(p.getByRole("tab", { name: /^จุดหมายน่าสนใจ/ }))
        .first()
        .click();
      ok((await txt(p)).startsWith("1–"), "tab reset");
    }),
  );
  J.push(() =>
    T("filter reset", 1440, async (p, ok) => {
      await p.goto(U + "admin/countries/");
      await b(p, "หน้า 4").click();
      ok((await txt(p)).startsWith("37–48"), "p4");
      ok((await b(p, "หน้า 4").getAttribute("aria-current")) === "page", "cur");
      const s = p.getByLabel("ค้นหาชื่อหรือรหัสประเทศ");
      await s.fill("น");
      ok((await txt(p)).startsWith("1–"), "reset");
      await s.fill("");
      await b(p, "ถัดไป").click();
      await p.getByRole("button", { name: "เพิ่มประเทศ" }).first().click();
      await p.getByLabel("รหัสประเทศ", { exact: false }).last().fill("zz");
      await p.getByLabel("ชื่อที่แสดง").last().fill("ทดสอบ");
      await p.getByRole("dialog").getByRole("button", { name: "เพิ่มประเทศ" }).click();
      ok((await txt(p)).startsWith("1–12 จาก 61"), "added first");
      ok(await p.locator('input[value="ทดสอบ"]').isVisible(), "visible");
    }),
  );
  J.push(() =>
    T(
      "many pages",
      1440,
      async (p, ok) => {
        await p.goto(U + "admin/admins/");
        const l = async () => (await nav(p).innerText()).replace(/\s+/g, " ");
        console.log(await l());
        ok((await l()).includes("1 2 3 4 … 9"), "start");
        await b(p, "ถัดไป").click();
        await b(p, "ถัดไป").click();
        await b(p, "ถัดไป").click();
        await b(p, "ถัดไป").click();
        console.log(await l());
        ok((await l()).includes("1 … 4 5 6 … 9"), "mid");
        await b(p, "หน้า 9").click();
        console.log(await l());
        ok((await txt(p)) === "81–87 จาก 87", "last");
        await p.getByRole("button", { name: /^ลบ คน 87/ }).click();
        await p.getByRole("dialog").getByRole("button", { name: "ลบผู้ดูแล" }).click();
        await p.waitForTimeout(200);
        ok((await txt(p)) === "81–86 จาก 86", "del");
      },
      many,
    ),
  );
  J.push(() =>
    T("mobile scroll", 390, async (p, ok) => {
      await p.goto(U + "admin/hotels/");
      await b(p, "ถัดไป").click();
      await p.waitForTimeout(300);
      ok((await txt(p)) === "11–15 จาก 15", "t");
      ok((await nav(p).innerText()).includes("2 / 2"), "n");
      const y = await p
        .locator("main section")
        .first()
        .evaluate((e) => e.getBoundingClientRect().top);
      ok(y >= 60 && y < 140, "top " + y);
    }),
  );
  J.push(() =>
    T("offers add", 1440, async (p, ok) => {
      await p.goto(U + "admin/hotels/edit/?id=hotel-1&tab=offers");
      ok((await nav(p).count()) === 0, "hidden");
      for (let i = 0; i < 9; i++) await p.getByRole("button", { name: "เพิ่มข้อเสนอ" }).click();
      ok((await nav(p).count()) === 1, "shown");
      const t = await txt(p);
      ok(/^11–/.test(t), t);
      const n = +t.match(/จาก (\d+)/)[1];
      ok(await p.getByLabel(`ห้องของข้อเสนอที่ ${n}`).isVisible(), "last row");
      await p.getByLabel(`ห้องของข้อเสนอที่ ${n}`).fill("แก้");
      await b(p, "ก่อนหน้า").click();
      await b(p, "ถัดไป").click();
      ok((await p.getByLabel(`ห้องของข้อเสนอที่ ${n}`).inputValue()) === "แก้", "edit");
    }),
  );
  await Promise.all(
    [0, 1, 2].map(async () => {
      while (J.length) await J.shift()();
    }),
  );
  finish(bad);
  await br.close();
})();

// ทดสอบ tracking กับแถบคุกกี้ ดัก GTM ไว้ ไม่มีข้อมูลออกไปจริง
const { chromium, U, finish } = require("./lib");
const HASID = Boolean(process.env.TEST_GTM);
(async () => {
  const br = await chromium.launch({ consent: false });
  let bad = 0;
  const T = async (name, w, fn, seed = {}) => {
    const c = await br.newContext({ viewport: { width: w, height: w < 500 ? 844 : 900 } });
    c.setDefaultTimeout(6000);
    const out = [];
    await c.route(/googletagmanager|google-analytics|facebook|tiktok|line-scdn|line\.me/, (r) => {
      out.push(r.request().url());
      r.fulfill({ contentType: "text/javascript", body: "window.__gtm=(window.__gtm||0)+1" });
    });
    await c.route(/openfreemap|www\.(agoda|trip|booking|expedia)\.com/, (r) => r.fulfill({ contentType: "text/html", body: "x" }));
    await c.addInitScript((s) => {
      for (const k in s)
        if (localStorage[k] === undefined && !sessionStorage["s" + k]) {
          localStorage[k] = s[k];
          sessionStorage["s" + k] = 1;
        }
    }, seed);
    const p = await c.newPage();
    const er = [];
    p.on("pageerror", (e) => er.push(e.message));
    p.on("console", (m) => m.type() == "error" && !/Failed to load|net::/.test(m.text()) && er.push(m.text().slice(0, 200)));
    try {
      await fn(
        p,
        (v, m) => {
          if (!v) throw Error(m);
        },
        c,
        out,
      );
      if (er.length) throw Error("console " + er[0]);
      console.log("ok", name, w);
    } catch (e) {
      bad++;
      console.log("BAD", name, w, e.message.split("\n").slice(0, 4).join(" | "));
    }
    await c.close();
  };
  const bar = (p) => p.getByRole("region", { name: "การใช้คุกกี้" });
  const btn = (p, n) => p.getByRole("button", { name: n, exact: true });
  const ev = (p, n) =>
    p.evaluate(
      (n) => (window.dataLayer || []).filter((e) => e.event && !/^gtm/.test(e.event) && (!n || e.event === n)).map((e) => JSON.parse(JSON.stringify(e))),
      n,
    );
  const names = async (p) => (await ev(p)).map((e) => e.event);
  const yes = { "gmh.consent": JSON.stringify({ analytics: true, ads: true, at: Date.now() }) };
  const consent = (p) => p.evaluate(() => window.dataLayer.filter((e) => e[0] === "consent").map((e) => [e[1], e[2]]));
  const J = [];
  for (const w of [1440, 390]) {
    J.push(() =>
      T("ยังไม่ตอบ/ปฏิเสธ", w, async (p, ok, c, out) => {
        await p.goto(U);
        await bar(p).waitFor();
        await p.waitForTimeout(700);
        ok(!out.length, "gtm loaded");
        ok(await p.evaluate(() => window.dataLayer === undefined), "dl");
        const [a, b] = await Promise.all([btn(p, "ปฏิเสธ").boundingBox(), btn(p, "ยอมรับทั้งหมด").boundingBox()]);
        ok(Math.abs(a.width - b.width) < 2 && a.height === b.height, "size");
        ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "overflow");
        await btn(p, "ปฏิเสธ").click();
        ok((await bar(p).count()) === 0, "gone");
        await p.goto(U + "hotels/hotel-1/");
        await p.waitForTimeout(700);
        ok(!out.length && (await bar(p).count()) === 0, "deny");
        ok((await c.cookies()).length === 0, "cookies");
        ok(await p.evaluate(() => window.dataLayer === undefined), "dl2");
      }),
    );
    J.push(() =>
      T("ยอมรับทั้งหมด", w, async (p, ok, c, out) => {
        await p.goto(U);
        await p.waitForTimeout(900);
        await btn(p, "ยอมรับทั้งหมด").click();
        await p.waitForTimeout(400);
        ok(HASID ? out.length === 1 && /gtm\.js\?id=GTM-/.test(out[0]) : !out.length, "load " + out);
        const k = await consent(p);
        ok(k[0][0] === "default" && Object.values(k[0][1]).every((x) => x === "denied") && Object.keys(k[0][1]).length === 4, "default");
        ok(k[1][0] === "update" && Object.values(k[1][1]).every((x) => x === "granted"), "update");
        ok(
          await p.evaluate(() => {
            const d = window.dataLayer;
            return Object.prototype.toString.call(d[0]) === "[object Arguments]" && d.findIndex((e) => e.event === "gtm.js") === 2;
          }),
          "order",
        );
        const n = await names(p);
        ok(n.filter((x) => x === "page_view").length === 1 && n.includes("view_item_list"), "held " + n);
      }),
    );
    J.push(() =>
      T("ตั้งค่าเฉพาะวิเคราะห์ แล้วถอน", w, async (p, ok, c, out) => {
        await p.goto(U);
        await btn(p, "ตั้งค่า").click();
        const d = p.getByRole("dialog", { name: "ตั้งค่าคุกกี้" });
        await d.waitFor();
        ok(await d.getByRole("switch", { name: "คุกกี้ที่จำเป็น" }).isDisabled(), "need");
        ok((await d.getByRole("switch", { name: "คุกกี้วิเคราะห์" }).getAttribute("aria-checked")) === "false", "off");
        await p.waitForTimeout(250);
        await d.getByRole("switch", { name: "คุกกี้วิเคราะห์" }).click();
        await btn(p, "บันทึกที่เลือก").click();
        await p.waitForTimeout(300);
        const k = (await consent(p))[1][1];
        ok(
          k.analytics_storage === "granted" && k.ad_storage === "denied" && k.ad_user_data === "denied" && k.ad_personalization === "denied",
          JSON.stringify(k),
        );
        await p.evaluate(() => {
          for (const n of ["_ga", "_ga_X1", "_fbp", "_ttp", "__lt__cid", "keep"]) document.cookie = n + "=1;path=/";
        });
        await p.evaluate(() => (window.__same = 1));
        await btn(p, "ตั้งค่าคุกกี้").click();
        ok((await d.getByRole("switch", { name: "คุกกี้วิเคราะห์" }).getAttribute("aria-checked")) === "true", "kept");
        await d.getByRole("switch", { name: "คุกกี้วิเคราะห์" }).click();
        const n = out.length;
        await Promise.all([p.waitForEvent("load"), btn(p, "บันทึกที่เลือก").click()]);
        await p.waitForTimeout(700);
        ok(await p.evaluate(() => !window.__same && window.dataLayer === undefined), "reload");
        ok(out.length === n, "no gtm");
        ok((await c.cookies()).map((x) => x.name).join() === "keep", "cookies " + (await c.cookies()).map((x) => x.name));
      }),
    );
    J.push(() =>
      T("ท้ายหน้าไม่โดนบัง", w, async (p, ok) => {
        await p.goto(U + "privacy-policy/");
        await bar(p).waitFor();
        await p.evaluate(() => scrollTo(0, 1e6));
        await p.waitForTimeout(300);
        await btn(p, "ตั้งค่าคุกกี้").click({ trial: true });
        await p.getByRole("link", { name: "สำหรับโรงแรม" }).click({ trial: true });
        ok((await p.getByText("คุกกี้โฆษณา").count()) > 0, "policy");
      }),
    );
  }
  J.push(() =>
    T("หมดอายุ และหลายแท็บ", 1440, async (p, ok, c, out) => {
      await p.goto(U);
      await bar(p).waitFor();
      const q = await c.newPage();
      await q.goto(U + "saved/");
      await bar(q).waitFor();
      await btn(p, "ยอมรับทั้งหมด").click();
      await q.waitForTimeout(400);
      ok((await bar(q).count()) === 0, "tab");
      ok((await names(q)).includes("page_view"), "tab start");
      await p.evaluate(() => (localStorage["gmh.consent"] = JSON.stringify({ analytics: true, ads: true, at: Date.now() - 366 * 864e5 })));
      const n = out.length;
      await p.reload();
      await bar(p).waitFor();
      await p.waitForTimeout(500);
      ok(out.length === n, "expired");
    }),
  );
  J.push(() =>
    T(
      "ค้นหา รายการ ที่พัก เว็บจอง",
      1440,
      async (p, ok, c) => {
        await p.goto(U);
        await p.waitForTimeout(700);
        await p
          .locator("article")
          .first()
          .getByRole("link", { name: /ดูราคา/ })
          .click();
        await p.waitForURL(/hotels\/hotel/);
        await p.waitForTimeout(900);
        let n = await names(p);
        console.log(n.join());
        ok(
          n.filter((x) => x === "select_item").length === 1 &&
            n.filter((x) => x === "view_item").length === 1 &&
            n.filter((x) => x === "page_view").length === 2,
          "home",
        );
        const v = (await ev(p, "view_item"))[0];
        console.log(JSON.stringify(v));
        ok(v.ecommerce.currency === "THB" && v.ecommerce.value > 0 && v.ecommerce.items[0].item_name, "vi");
        const pv = (await ev(p, "page_view"))[1].params;
        ok(/hotel/.test(pv.page_location) && !/เทียบราคาที่พัก/.test(pv.page_title), JSON.stringify(pv));
        await p.goto(U + "hotels/hotel-1/");
        await p.waitForTimeout(600);
        await btn(p, "รูปถัดไป").click();
        await btn(p, "รูปถัดไป").click();
        ok((await ev(p, "view_gallery")).length === 1, "gal");
        await p
          .getByRole("button", { name: /^บันทึก / })
          .first()
          .click();
        await p
          .getByRole("button", { name: /^เลิกบันทึก / })
          .first()
          .click();
        n = await names(p);
        ok(n.includes("add_to_wishlist") && n.includes("remove_from_wishlist"), "wish");
        await btn(p, "แชร์").scrollIntoViewIfNeeded();
        const l = p.getByRole("link", { name: /^ดูข้อเสนอ .*เปิดแท็บใหม่/ }).first();
        const [q] = await Promise.all([c.waitForEvent("page"), l.click()]);
        const a = await ev(p, "affiliate_click");
        ok(a.length === 1 && a[0].params.provider && a[0].ecommerce.value > 0, "aff");
        console.log(JSON.stringify(a[0]));
        await q.waitForLoadState();
        await q.evaluate(() => {
          addEventListener("pagehide", () => (localStorage.__out = JSON.stringify(window.dataLayer.filter((e) => e.event).map((e) => e.event))));
        });
        await q.waitForURL((u) => !String(u).startsWith(U), { timeout: 8000 });
        await p.waitForTimeout(200);
        const o = JSON.parse(await p.evaluate(() => localStorage.__out));
        ok(o.filter((x) => x === "affiliate_redirect").length === 1 && o.filter((x) => x === "page_view").length === 1, "redir " + o);
      },
      yes,
    ),
  );
  J.push(() =>
    T(
      "ค้นหาและตัวกรอง",
      1440,
      async (p, ok) => {
        await p.goto(U + "hotels/?city=pattaya");
        await p.waitForTimeout(800);
        await p.getByRole("button", { name: "ค้นหา", exact: true }).click();
        let s = await ev(p, "search");
        ok(s.length === 1 && s[0].params.city === "pattaya" && s[0].params.from === "results" && s[0].params.nights > 0, JSON.stringify(s));
        ok((await ev(p, "filter_results")).length === 0, "none");
        await p
          .getByRole("checkbox", { name: /สระว่ายน้ำ/ })
          .first()
          .check();
        await p.getByRole("textbox", { name: "ราคาสูงสุด" }).pressSequentially("5000");
        await p.waitForTimeout(1100);
        const f = await ev(p, "filter_results");
        ok(f.length === 1 && f[0].params.filters === "pool" && f[0].params.price_max === 5000 && f[0].params.results >= 0, JSON.stringify(f));
        console.log(JSON.stringify(f[0]));
        ok((await ev(p, "page_view")).length === 1, "pv");
        const li = await ev(p, "view_item_list");
        ok(li[0].ecommerce.items.length > 1 && li[0].ecommerce.item_list_name, "li");
        await p.getByRole("article").first().locator("h3 a").click();
        await p.waitForTimeout(300);
        ok((await ev(p, "select_item")).length === 1, "sel");
        await p.goto(U + "hotels/hotel-1/");
        await p.locator("#prices").scrollIntoViewIfNeeded();
        await p.waitForTimeout(900);
        await btn(p, "อัปเดตราคา").click();
        ok((await ev(p, "search"))[0].params.from === "hotel", "hs");
      },
      yes,
    ),
  );
  J.push(() =>
    T(
      "บัญชี ภาษา ติดต่อ",
      1440,
      async (p, ok) => {
        await p.goto(U);
        await btn(p, "เข้าสู่ระบบ").click();
        await p.getByRole("button", { name: /ด้วย LINE/ }).click();
        ok((await ev(p, "login"))[0].params.method === "line", "login");
        await btn(p, "เปลี่ยนภาษา").click();
        await p.getByRole("button", { name: "English" }).click();
        ok((await ev(p, "change_language"))[0].params.language === "en", "lang");
        const s = JSON.stringify(await ev(p));
        ok(!/mintra|มินตรา/.test(s), "pii");
      },
      yes,
    ),
  );
  J.push(() =>
    T(
      "สมัครด้วยอีเมล",
      1440,
      async (p, ok) => {
        await p.goto(U);
        await btn(p, "เข้าสู่ระบบ").click();
        await p.getByRole("button", { name: /ด้วยอีเมล/ }).click();
        await p.getByRole("button", { name: "สร้างบัญชี" }).click();
        await p.getByRole("textbox", { name: "อีเมล" }).fill("secret@x.com");
        await p.getByRole("textbox", { name: "ตั้งรหัสผ่าน" }).fill("secret1234");
        await p.getByRole("dialog").getByRole("button", { name: "สร้างบัญชี", exact: true }).click();
        const e = await ev(p, "sign_up");
        ok(e.length === 1 && e[0].params.method === "email", "x");
        ok(!/secret/.test(JSON.stringify(await ev(p))), "pii");
        await p
          .getByRole("region", { name: "ช่องทางการติดต่อ" })
          .or(p.locator("section[aria-labelledby=contact]"))
          .first()
          .getByRole("button")
          .or(p.locator("section[aria-labelledby=contact] a"))
          .first()
          .click();
        ok((await ev(p, "contact_click"))[0].params.channel === "facebook", "ct");
      },
      yes,
    ),
  );
  J.push(() =>
    T(
      "จองและยกเลิก",
      1440,
      async (p, ok) => {
        await p.goto(U + "hotels/hotel-7/");
        await p.getByRole("link", { name: /^จอง / }).first().click();
        await p.waitForURL(/book/);
        await p.waitForTimeout(600);
        const bc = await ev(p, "begin_checkout");
        ok(bc.length === 1 && bc[0].ecommerce.value > 0, "bc");
        await p.getByLabel("ชื่อและนามสกุล").fill("ลับ มากมาย");
        await p.getByLabel("อีเมล").fill("secret@x.com");
        await p.getByRole("button", { name: /ส่งคำขอจอง/ }).click();
        ok((await ev(p, "add_payment_info")).length === 0, "invalid");
        await p.getByLabel("เบอร์โทร").fill("0812345678");
        await p.getByLabel(/คำขอถึงโรงแรม/).fill("ความลับ");
        await p.getByRole("button", { name: /ส่งคำขอจอง/ }).click();
        await p.waitForURL(/bookings\/view/);
        await p.waitForTimeout(500);
        const pu = await ev(p, "purchase");
        console.log(JSON.stringify(pu[0]));
        ok(pu.length === 1 && /^GMH-/.test(pu[0].ecommerce.transaction_id) && pu[0].ecommerce.payment_type === "card", "pu");
        ok((await ev(p, "begin_checkout")).length === 1 && (await ev(p, "add_payment_info")).length === 1, "once");
        const i = pu[0].ecommerce.items[0];
        ok(Math.abs(i.price * i.quantity - pu[0].ecommerce.value) < 0.01, "sum");
        await btn(p, "ยกเลิกการจอง").click();
        await p.getByRole("dialog").getByRole("button", { name: "ยกเลิกการจอง" }).click();
        const r = await ev(p, "refund");
        ok(r.length === 1 && r[0].ecommerce.value === pu[0].ecommerce.value && r[0].ecommerce.transaction_id === pu[0].ecommerce.transaction_id, "rf");
        ok(!/ลับ|secret|0812345678/.test(JSON.stringify(await ev(p))), "pii");
      },
      yes,
    ),
  );
  J.push(() =>
    T(
      "หลังบ้านไม่ถูกนับ",
      1440,
      async (p, ok, c, out) => {
        await p.goto(U + "admin/");
        await p.waitForTimeout(500);
        ok(!out.length && (await bar(p).count()) === 0, "admin");
        await p.goto(U);
        await p.waitForTimeout(500);
        await p.getByRole("link", { name: "สำหรับโรงแรม" }).click();
        await p.waitForURL(/partner/);
        await p.waitForTimeout(500);
        ok(await p.evaluate(() => window.dataLayer === undefined && !window.__gtm), "partner");
      },
      yes,
    ),
  );
  J.push(() =>
    T(
      "Library",
      390,
      async (p, ok) => {
        await p.goto(U + "saved/");
        await p.waitForTimeout(800);
        ok((await ev(p, "view_item_list")).length === 1, "l");
        await p.getByRole("listitem").locator("h2 a").first().click();
        await p.waitForTimeout(400);
        ok((await ev(p, "select_item")).length === 1, "s");
        await p.goto(U + "searches/");
        await p
          .getByRole("link", { name: /ภูเก็ต/ })
          .first()
          .click();
        ok((await ev(p, "search"))[0].params.from === "history", "h");
      },
      {
        ...yes,
        "gmh.saved": '["hotel-1","hotel-7"]',
        "gmh.searches": JSON.stringify([{ city: "phuket", checkIn: "2027-03-01", checkOut: "2027-03-03", guests: 2, rooms: 1 }]),
      },
    ),
  );
  await Promise.all(
    [0, 1, 2, 3].map(async () => {
      while (J.length) await J.shift()();
    }),
  );
  finish(bad);
  await br.close();
})();

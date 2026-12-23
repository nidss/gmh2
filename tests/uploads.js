// อัปโหลดรูปทุกจุด เก็บใน IndexedDB และใช้กับหน้าเว็บ
const { chromium, U, F, finish } = require("./lib");
const fs = require("fs");
const ROOM = { name: "ห้อง 1.jpg", mimeType: "image/jpeg", buffer: fs.readFileSync(F("room.jpg")) };
const T = {};
const t = (n, f) => (T[n] = f);
const ok = (c, m) => {
  if (!c) throw new Error("FAIL " + m);
};
const go = (p, u) => p.goto(U + u).then(() => p.waitForTimeout(800));
const save = async (p) => {
  await p.getByRole("button", { name: "บันทึก", exact: true }).click();
  await p.waitForTimeout(200);
};
const store = (p, k) => p.evaluate((k) => JSON.parse(localStorage[k] || "null"), k);
const imgs = (p, s) => p.locator(s).evaluateAll((l) => l.map((i) => [i.currentSrc || i.src, i.naturalWidth]));
const sec = (p, n) => p.getByRole("list", { name: "รูปหมวด" + n });
t("thai name", async (p) => {
  await go(p, "admin/hotels/edit/?id=hotel-2");
  await p.getByLabel(/^อัปโหลดรูปใหม่/).setInputFiles(ROOM);
  await p.locator('[role=group] img[src^="blob:"]').waitFor();
  ok((await imgs(p, "[role=group] img"))[0][0].startsWith("blob:"), "thai");
});
t("sections upload/move/remove/persist/web", async (p) => {
  await go(p, "admin/hotels/edit/?id=hotel-1&tab=photos");
  ok((await p.locator('main ul[aria-label^="รูปหมวด"]').count()) == 8, "8");
  ok(!(await p.locator("main select").count()), "no select");
  await p.getByLabel("อัปโหลดรูป ตัวอย่างห้องพัก", { exact: true }).setInputFiles([F("room.jpg"), F("bath.png")]);
  await sec(p, "ตัวอย่างห้องพัก").locator("img").nth(2).waitFor();
  await p.getByLabel("อัปโหลดรูป ภายนอกที่พัก", { exact: true }).setInputFiles(F("ext.webp"));
  await sec(p, "ภายนอกที่พัก").locator("img").nth(1).waitFor();
  await p.getByRole("button", { name: "เลื่อน ภายนอกที่พัก รูปที่ 2 ไปก่อนหน้า" }).click();
  ok(
    (await sec(p, "ภายนอกที่พัก").locator("li").nth(1).getByText("รูปใหญ่").count()) == 1 && (await p.getByText("รูปใหญ่", { exact: true }).count()) == 1,
    "badge",
  );
  await p.getByLabel("คำบรรยายตัวอย่างห้องพัก รูปที่ 2").fill("ห้องใหม่ของเรา");
  await p.getByRole("button", { name: "ลบ ห้องน้ำ รูปที่ 1" }).click();
  await save(p);
  const g = (await store(p, "gmh.site")).hotels[0]?.id && (await store(p, "gmh.site")).hotels.find((h) => h.id == "hotel-1").gallery;
  ok(
    g.length == 10 &&
      /^up-/.test(g[0].photo) &&
      g[2].category == "ตัวอย่างห้องพัก" &&
      g[3].alt == "ห้องใหม่ของเรา" &&
      /^up-/.test(g[4].photo) &&
      g[5].category == "ล็อบบี้",
    JSON.stringify(g.map((x) => x.category)),
  );
  await p.reload();
  await p.waitForTimeout(600);
  const a = await imgs(p, 'ul[aria-label="รูปหมวดตัวอย่างห้องพัก"] img');
  ok(a.length == 3 && a[1][0].startsWith("blob:") && a[1][1] == 1600, JSON.stringify(a));
  await go(p, "hotels/hotel-1/");
  const s = p.getByRole("region", { name: "รูปที่พัก" });
  await p.waitForTimeout(300);
  ok(await s.getByRole("button", { name: "ตัวอย่างห้องพัก 3" }).count(), "cat 3");
  ok(!(await s.getByRole("button", { name: /^ห้องน้ำ/ }).count()), "cat removed");
  const m = await imgs(p, 'section[aria-label="รูปที่พัก"] img');
  ok(m[0][0].startsWith("blob:") && m.every((x) => x[1] > 1), JSON.stringify(m));
  await s.getByRole("button", { name: "ตัวอย่างห้องพัก 3" }).click();
  await s.getByRole("button", { name: "รูปถัดไป" }).click();
  ok(await s.locator('img[alt="ห้องใหม่ของเรา"]').count(), "alt");
});
t("drop + cancel + errors + two at once", async (p) => {
  await go(p, "admin/hotels/edit/?id=hotel-2&tab=photos");
  const dt = await p.evaluateHandle(
    (b) => {
      const d = new DataTransfer();
      d.items.add(new File([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))], "d.png", { type: "image/png" }));
      return d;
    },
    fs.readFileSync(F("bath.png")).toString("base64"),
  );
  const z = sec(p, "ล็อบบี้");
  await z.dispatchEvent("dragover", { dataTransfer: dt });
  await z.dispatchEvent("drop", { dataTransfer: dt });
  await z.locator("img").first().waitFor();
  await Promise.all([
    p.getByLabel("อัปโหลดรูป ห้องน้ำ", { exact: true }).setInputFiles([F("bath.png"), F("room.jpg")]),
    p.getByLabel("อัปโหลดรูป สระว่ายน้ำ", { exact: true }).setInputFiles(F("ext.webp")),
    p.getByLabel("คำบรรยายภายนอกที่พัก รูปที่ 1").fill("พิมพ์ระหว่างอัป"),
  ]);
  await sec(p, "ห้องน้ำ").locator("img").nth(1).waitFor();
  await sec(p, "สระว่ายน้ำ").locator("img").first().waitFor();
  ok((await sec(p, "ล็อบบี้").locator("img").count()) == 1, "kept");
  ok((await p.getByLabel("คำบรรยายภายนอกที่พัก รูปที่ 1").inputValue()) == "พิมพ์ระหว่างอัป", "typed kept");
  await p.getByRole("button", { name: "ยกเลิก", exact: true }).click();
  ok(!(await sec(p, "ล็อบบี้").locator("img").count()) && (await p.getByRole("button", { name: "ลบ ภายนอกที่พัก รูปที่ 1" }).isDisabled()), "cancel/last");
  await p.getByLabel("อัปโหลดรูป ห้องน้ำ", { exact: true }).setInputFiles([F("bad.jpg"), F("note.pdf"), F("big.jpg"), F("bath.png")]);
  await p.getByRole("alert").first().waitFor();
  const e = await p.locator("main [role=alert]").innerText();
  ok(/bad\.jpg/.test(e) && /note\.pdf/.test(e) && /big\.jpg ใหญ่เกิน/.test(e) && (await sec(p, "ห้องน้ำ").locator("img").count()) == 1, e);
});
t("every single photo", async (p) => {
  const up = async (l, f) => {
    await p.getByLabel(new RegExp("^อัปโหลดรูป(ใหม่)? " + l + "$")).setInputFiles(F(f));
    await p.getByRole("group", { name: l, exact: true }).locator('img[src^="blob:"]').waitFor();
  };
  await go(p, "admin/hotels/edit/?id=hotel-2");
  await up("ใช้ในผลการค้นหาและหน้าแรก", "ext.webp");
  await save(p);
  await go(p, "admin/cities/edit/?id=phuket");
  await up("ใช้ในการ์ดจุดหมาย", "ext.webp");
  await save(p);
  await go(p, "admin/home/");
  await up("รูปพื้นหลัง", "room.jpg");
  await up("รับสัตว์เลี้ยง", "bath.png");
  await save(p);
  await go(p, "admin/general/");
  await up("ใช้ทุกหน้าและในหลังบ้าน", "logo.png");
  await save(p);
  await p.waitForTimeout(200);
  ok((await p.locator("aside img").first().getAttribute("src")).startsWith("blob:"), "aside logo");
  await go(p, "");
  await p.locator('main img[src^="blob:"]').nth(3).waitFor({ state: "attached" });
  const h = await p.locator("header img").first();
  ok((await h.getAttribute("src")).startsWith("blob:"), "logo");
  const b = await h.boundingBox();
  ok(b.height <= 50 && b.width <= 181, JSON.stringify(b));
  const n = await p.locator('main img[src^="blob:"]').count();
  ok(n >= 4, "home blobs " + n);
  await go(p, "hotels/?city=pattaya");
  ok(await p.locator('article img[src^="blob:"]').count(), "result");
  await go(p, "admin/media/");
  await p.getByRole("button", { name: "อัปโหลด", exact: true }).click();
  ok((await p.locator("main li").count()) == 5, "media");
  for (const s of await p.locator("main li").allInnerTexts()) ok(/ใช้อยู่ 1/.test(s), s);
  await go(p, "admin/general/");
  await p.getByRole("button", { name: "กลับไปใช้โลโก้เดิม" }).click();
  await save(p);
  ok(!(await p.locator("aside img").first().getAttribute("src")).startsWith("blob:") && !(await store(p, "gmh.site")).general, "logo back");
});
t("partner room + hotel photos + new room", async (p) => {
  await p.evaluate(() => localStorage.setItem("gmh.partner", JSON.stringify({ hotel: "hotel-7", role: "owner" })));
  await go(p, "partner/hotel/");
  if (!(await p.getByRole("button", { name: "รูป", exact: true }).count())) console.log("partner login?", await p.locator("main").innerText());
  await p.getByRole("button", { name: "รูป", exact: true }).click();
  await p.getByLabel("อัปโหลดรูป ล็อบบี้", { exact: true }).setInputFiles(F("bath.png"));
  await sec(p, "ล็อบบี้").locator("img").waitFor();
  await save(p);
  await go(p, "partner/rooms/edit/?id=new");
  await p.getByLabel("ชื่อห้อง").fill("ห้องลอง");
  await p.getByLabel(/วันอาทิตย์/).fill("1000");
  await p.getByLabel(/วันศุกร์/).fill("1200");
  await p.getByText("อัปโหลดรูปห้องก่อนบันทึก").waitFor();
  ok(await p.getByRole("button", { name: "บันทึก", exact: true }).isDisabled(), "need photo");
  await p.getByLabel("อัปโหลดรูป ใช้ในหน้าจอง").setInputFiles(ROOM);
  await p.getByLabel("อัปโหลดรูปใหม่ ใช้ในหน้าจอง").waitFor({ state: "attached" });
  await save(p);
  await p.waitForURL(/rooms\/$/);
  await p.waitForTimeout(300);
  ok((await p.locator('tbody img[src^="blob:"]').count()) == 1, "row");
});
t("other tab + viewer", async (p, c) => {
  const q = await c.newPage();
  await go(q, "hotels/hotel-3/");
  await go(p, "admin/hotels/edit/?id=hotel-3&tab=photos");
  await p.getByLabel("อัปโหลดรูป ห้องน้ำ", { exact: true }).setInputFiles(F("bath.png"));
  await sec(p, "ห้องน้ำ").locator("img").waitFor();
  await save(p);
  await q.waitForTimeout(700);
  ok(await q.locator('section[aria-label="รูปที่พัก"] img[src^="blob:"]').count(), "live");
  ok((await q.locator('section[aria-label="รูปที่พัก"]').getByRole("button", { name: /ดูรูป/ }).count()) == (q.viewportSize().width > 1000 ? 3 : 2), "side");
  await p.evaluate(() => localStorage.setItem("gmh.role", '"viewer"'));
  await go(p, "admin/hotels/edit/?id=hotel-3&tab=photos");
  ok(await p.getByLabel("อัปโหลดรูป ห้องน้ำ", { exact: true }).isDisabled(), "viewer");
});
t("prune", async (p) => {
  await go(p, "admin/hotels/edit/?id=hotel-2&tab=photos");
  await p.getByLabel("อัปโหลดรูป ห้องน้ำ", { exact: true }).setInputFiles([F("bath.png"), F("ext.webp")]);
  await sec(p, "ห้องน้ำ").locator("img").nth(1).waitFor();
  await p.getByRole("button", { name: "ลบ ห้องน้ำ รูปที่ 2" }).click();
  await save(p);
  const n = () =>
    p.evaluate(
      () =>
        new Promise((r) => {
          const q = indexedDB.open("gmh", 1);
          q.onsuccess = () => {
            const s = q.result.transaction("photos").objectStore("photos").getAll();
            s.onsuccess = () => {
              q.result.close();
              r(s.result.length);
            };
          };
        }),
    );
  ok((await n()) == 2, "2");
  await p.evaluate(
    () =>
      new Promise((r) => {
        const q = indexedDB.open("gmh", 1);
        q.onsuccess = () => {
          const t = q.result.transaction("photos", "readwrite"),
            s = t.objectStore("photos");
          s.getAll().onsuccess = (e) => e.target.result.forEach((x) => s.put({ ...x, at: x.at - 2 * 864e5 }));
          t.oncomplete = () => {
            q.result.close();
            r();
          };
        };
      }),
  );
  await p.reload();
  await p.waitForTimeout(700);
  ok((await n()) == 1, "pruned " + (await n()));
  ok((await imgs(p, 'ul[aria-label="รูปหมวดห้องน้ำ"] img'))[0][1] > 1, "used kept");
});
(async () => {
  const b = await chromium.launch();
  const q = [1440, 390].flatMap((w) => Object.entries(T).map(([n, f]) => [n, f, w]));
  let bad = 0;
  await Promise.all(
    Array.from({ length: 5 }, async () => {
      let j;
      while ((j = q.shift())) {
        const c = await b.newContext({ viewport: { width: j[2], height: 900 }, timezoneId: "Asia/Bangkok", locale: "th-TH" });
        c.setDefaultTimeout(7000);
        const p = await c.newPage();
        p.on("pageerror", (e) => {
          bad++;
          console.log(j[0], "PAGEERR", e.message.slice(0, 250));
        });
        p.on("console", (m) => {
          if (m.type() == "error" && !/ERR_FAILED|Failed to load/.test(m.text())) console.log(j[0], m.text().slice(0, 200));
        });
        p.on("dialog", (d) => d.accept());
        await p.goto(U + "admin/");
        await p.evaluate(() => {
          localStorage.setItem("gmh.role", '"owner"');
        });
        try {
          await j[1](p, c);
          const w = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
          if (w > 0) throw Error("ล้นจอ " + w);
          console.log("ok", j[2], j[0]);
        } catch (e) {
          bad++;
          console.log("XX", j[2], j[0], e.message.slice(0, 500));
        }
        await c.close();
      }
    }),
  );
  await b.close();
  finish(bad);
})();

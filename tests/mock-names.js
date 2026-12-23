// เบราว์เซอร์ใหม่ต้องไม่เหลือชื่อเรียงเลข และข้อมูลเก่าที่บันทึกไว้ต้องเปลี่ยนชื่อเอง
const { chromium, U, finish } = require("./lib");
const re = /(ผู้เข้าพัก|สมาชิก|ผู้ดูแล|ทีมเนื้อหา|เจ้าของโรงแรม|พนักงานต้อนรับ|บริษัท โรงแรม) \d(?! ?คน)|(guest|member|hotel|front|content)\d+@/;
(async () => {
  const b = await chromium.launch();
  let bad = 0;
  const S = { "gmh.role": '"owner"', "gmh.partner": '{"hotel":"hotel-7","role":"owner"}' };
  const P = [
    "admin/",
    "admin/members/",
    "admin/admins/",
    "admin/log/",
    "admin/direct/",
    "admin/direct/edit/?id=hotel-4",
    "admin/direct/edit/?id=hotel-6",
    "admin/bookings/",
    "admin/bookings/view/?id=GMH-1042",
    "admin/payouts/",
    "partner/",
    "partner/bookings/",
    "partner/calendar/",
    "partner/income/",
    "partner/settings/",
    "bookings/view/?id=GMH-1046",
  ];
  const run = async (w, seed, tag) => {
    const c = await b.newContext({ viewport: { width: w, height: 900 } });
    await c.addInitScript((s) => {
      for (const k in s) localStorage[k] ??= s[k];
    }, seed);
    await Promise.all(
      P.map(async (u) => {
        const p = await c.newPage();
        await p.goto(U + u);
        await p.waitForTimeout(700);
        const t = await p.evaluate(() => document.body.innerText + [...document.querySelectorAll("input")].map((i) => "\n" + i.value).join(""));
        const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        const m = t.match(re);
        if (m || o > 0 || /ไม่พบ/.test(t)) {
          bad++;
          console.log("BAD", tag, w, u, m && m[0], o);
        }
      }),
    );
    await c.close();
  };
  await Promise.all([run(1440, S, "new"), run(390, S, "new")]);
  const old = {
    ...S,
    "gmh.log": '[{"at":"x","who":"ผู้ดูแล 1","what":"y","area":"hotels"}]',
    "gmh.office": JSON.stringify({ members: [{ id: "m1", name: "สมาชิก 1", email: "member1@example.com", via: "Google", joined: "x", saved: 1, on: true }] }),
  };
  await run(390, old, "old");
  const c = await b.newContext();
  await c.addInitScript((s) => {
    for (const k in s) localStorage[k] ??= s[k];
  }, old);
  const p = await c.newPage();
  await p.goto(U + "admin/members/");
  await p
    .getByText("มินตรา กาญจนา")
    .waitFor({ timeout: 5000 })
    .catch(() => {
      bad++;
      console.log("BAD migrate");
    });
  finish(bad);
  await b.close();
})();

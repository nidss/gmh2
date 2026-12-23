// ตรวจหน้าทีมงานและโรงแรม: ไม่มีอะไรล้นจอ และตารางไม่ต้องเลื่อนข้างบนมือถือ
const { chromium, U, finish } = require("./lib");
const admin = ["", "hotels/", "hotels/edit/?id=hotel-1", "hotels/edit/?id=hotel-1&tab=photos", "hotels/edit/?id=hotel-2&tab=offers", "hotels/edit/?id=hotel-1&tab=place", "hotels/new/", "cities/", "countries/", "cities/edit/?id=pattaya", "amenities/", "reviews/", "providers/", "providers/edit/?id=agoda", "fetch/", "reports/", "home/", "recommended/", "faq/", "footer/", "legal/", "seo/", "languages/", "media/", "members/", "admins/", "admins/invite/", "roles/", "general/", "login/", "log/", "direct/", "direct/new/?hotel=hotel-3", "direct/edit/?id=hotel-4", "direct/edit/?id=hotel-6", "bookings/", "bookings/view/?id=GMH-1042", "payouts/"];
const L = [...admin.map((x) => "admin/" + x), "partner/rooms/", "partner/income/"];
(async () => {
  const b = await chromium.launch();
  const q = [320, 390, 768, 1440].flatMap((w) => L.map((u) => [w, u]));
  let bad = 0;
  await Promise.all(
    [0, 1, 2, 3].map(async () => {
      const c = await b.newContext({ locale: "th-TH", timezoneId: "Asia/Bangkok" });
      await c.addInitScript(() => {
        localStorage["gmh.role"] = '"owner"';
        localStorage["gmh.partner"] = '{"hotel":"hotel-7","role":"owner"}';
      });
      const p = await c.newPage();
      while (q.length) {
        const [w, u] = q.shift();
        await p.setViewportSize({ width: w, height: 844 });
        await p.goto(U + u);
        await p.waitForTimeout(250);
        const r = await p.evaluate(() => [
          document.documentElement.scrollWidth - innerWidth,
          ...[...document.querySelectorAll("div:has(>table)")].filter((e) => e.offsetParent).map((e) => e.scrollWidth - e.clientWidth),
        ]);
        if (r[0] > 0 || (w < 768 && r.some((x) => x > 0))) {
          bad++;
          console.log(w, u, r.join());
        }
      }
    }),
  );
  finish(bad);
  await b.close();
})();

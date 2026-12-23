// จำลอง GTM: อ่าน docs/gtm-container.json แล้วรัน trigger กับ tag แบบ HTML จริงในเบราว์เซอร์
const { chromium, U, finish } = require("./lib");
const j = JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "..", "docs", "gtm-container.json"))).containerVersion;
const ids = {
  "ID - GA4": "G-ABC123",
  "ID - Google Ads": "123456789",
  "ID - Google Ads label affiliate_click": "aB_c-1",
  "ID - Google Ads label purchase": "xYz",
  "ID - Meta Pixel": "1234567890",
  "ID - TikTok Pixel": "C4ABCDEF0123",
  "ID - LINE Tag": "0a1b2c3d-1111-2222-3333-444455556666",
};
const eco = { currency: "THB", value: 3990, transaction_id: "GMH-1", items: [{ item_id: "hotel-7", item_name: "x", price: 3990, quantity: 1 }] };
const evs = [
  ["page_view", { page_title: "t" }],
  ["search", { search_term: "ภูเก็ต" }],
  ["view_item", {}, eco],
  ["filter_results", { sort: "low" }],
  ["affiliate_click", { provider: "agoda" }, eco],
  ["add_to_wishlist", {}, { ...eco, value: undefined }],
  ["sign_up", { method: "email" }],
  ["begin_checkout", {}, eco],
  ["add_payment_info", {}, eco],
  ["purchase", {}, eco],
  ["refund", {}, eco],
];
const every = evs.map(([name]) => name).join();
const ads = "page_view,search,view_item,affiliate_click,add_to_wishlist,sign_up,begin_checkout,add_payment_info,purchase";
/** tag แต่ละตัวต้องทำงานกับ event ไหนบ้าง */
const expected = {
  "GA4 - Google tag": every,
  "GA4 - ส่ง event": every,
  "Google Ads - Conversion Linker": "page_view",
  "Google Ads - Remarketing": "page_view",
  "Google Ads - Conversion affiliate_click": "affiliate_click",
  "Google Ads - Conversion purchase": "purchase",
  "Meta Pixel": ads,
  "TikTok Pixel": ads,
  "LINE Tag": "page_view,affiliate_click,purchase",
};
let bad = 0;
const check = (name, got, want) => {
  if (JSON.stringify(got) === JSON.stringify(want)) return console.log("ok", name);
  bad++;
  console.log("BAD", name, "ได้", JSON.stringify(got), "ต้องเป็น", JSON.stringify(want));
};
(async () => {
  const b = await chromium.launch();
  for (const filled of [true, false]) {
    const p = await b.newPage();
    await p.route(/facebook|tiktok|line-scdn/, (r) => r.fulfill({ contentType: "text/javascript", body: "" }));
    await p.goto(U + "privacy-policy/");
    const er = [];
    p.on("pageerror", (e) => er.push(e.message));
    const res = {};
    for (const [event, params, ecommerce] of evs) {
      const model = { params, ecommerce };
      const val = (n) => {
        if (n === "Event" || n === "_event") return event;
        const v = j.variable.find((x) => x.name === n);
        const g = (k) => v.parameter.find((x) => x.key === k).value;
        return v.type === "c"
          ? filled
            ? ids[n]
            : g("value")
          : g("name")
              .split(".")
              .reduce((o, k) => o?.[k], model);
      };
      const sub = (s) => s.replace(/\{\{([^}]+)\}\}/g, (_, n) => String(val(n)));
      const hit = j.trigger
        .filter((t) =>
          [...t.customEventFilter, ...t.filter].every((c) => {
            const [a, x] = c.parameter.map((y) => sub(y.value));
            return c.type === "EQUALS" ? a === x : new RegExp(x).test(a);
          }),
        )
        .map((t) => t.triggerId);
      for (const t of j.tag.filter((t) => t.firingTriggerId.some((i) => hit.includes(i)))) {
        (res[t.name] ??= []).push(event);
        if (t.type === "html")
          await p.evaluate(
            (h) => {
              const s = document.createElement("script");
              s.text = h.replace(/^<script>|<\/script>$/g, "");
              document.body.append(s);
            },
            t.parameter.find((x) => x.key === "html").value.replace(/\{\{([^}]+)\}\}/g, (_, n) => JSON.stringify(val(n)) ?? "undefined"),
          );
      }
    }
    if (!filled) {
      check("ไม่ใส่ ID แล้วไม่มี tag ทำงาน", Object.keys(res).length, 0);
      continue;
    }
    for (const [name, events] of Object.entries(expected)) check(name, res[name]?.join(), events);
    check("จำนวน tag", Object.keys(res).length, Object.keys(expected).length);
    // เว็บปิดเครือข่ายไว้ คำสั่งจึงค้างในคิวของแต่ละเจ้าให้ตรวจได้
    const sent = await p.evaluate(() => ({ meta: fbq.queue.map((a) => [...a]), tiktok: [...ttq].map((a) => [...a]), line: _ltq.map((a) => [...a]) }));
    check("Meta", sent.meta.map((a) => a[1]).join(), `${ids["ID - Meta Pixel"]},PageView,Search,ViewContent,Lead,AddToWishlist,CompleteRegistration,InitiateCheckout,AddPaymentInfo,Purchase`);
    check("TikTok", sent.tiktok.map((a) => a[1] ?? a[0]).join(), "page,Search,ViewContent,InitiateCheckout,AddToWishlist,CompleteRegistration,InitiateCheckout,AddPaymentInfo,Purchase");
    check("LINE", sent.line.map((a) => a[2]?.type ?? a[1]).map((x) => x?.customerType ?? x).join(), "lap,pv,Conversion,Purchase");
    const order = { value: eco.value, currency: "THB" };
    const pick = ({ value, currency }) => ({ value, currency });
    check("ยอดของ Meta", pick(sent.meta.at(-1)[2]), order);
    check("รหัสจองของ Meta", sent.meta.at(-1)[3], { eventID: "GMH-1" });
    check("ยอดของ TikTok", pick(sent.tiktok.at(-1)[2]), order);
    check("รหัสจองของ TikTok", sent.tiktok.at(-1)[3], { event_id: "GMH-1" });
    check("ยอดของ LINE", pick(sent.line.at(-1)[2]), order);
    check("ไม่มี error", er, []);
  }
  finish(bad);
  await b.close();
})();

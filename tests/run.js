// รันชุดเทสต์กับเว็บที่ build แล้วใน out/
//   npm test                          ทุกชุด
//   npm test -- tracking uploads      เฉพาะบางชุด
//   TEST_URL=https://…/th/ npm test   ยิงใส่เว็บที่ deploy แล้ว
const { spawn } = require("child_process");
const fs = require("fs");
const http = require("http");
const path = require("path");
const playwright = require("playwright");

const out = path.join(__dirname, "..", "out");
const tmp = path.join(__dirname, ".tmp");
/** ชุดที่ใช้เวลานานอยู่ก่อน จะได้ไม่เหลือค้างท้ายสุด */
const all = ["backend", "direct-booking", "uploads", "tracking", "overflow", "paging", "account", "mock-names", "gtm-tags"];
const TOGETHER = 2;
const LIMIT = 5 * 60_000;

const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2", ".txt": "text/plain" };

/** เสิร์ฟ out/ แบบเดียวกับ GitHub Pages คือโฟลเดอร์เปิด index.html */
function serve(base) {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = path.join(out, url.startsWith(base) ? url.slice(base.length) : "/404.html");
    if (!file.startsWith(out)) file = path.join(out, "404.html");
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    const found = fs.existsSync(file);
    if (!found) file = path.join(out, "404.html");
    res.writeHead(found ? 200 : 404, { "content-type": types[path.extname(file)] ?? "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((done) => server.listen(0, "127.0.0.1", () => done(server)));
}

/** สร้างรูปทดสอบด้วยเบราว์เซอร์ ไม่ต้องเก็บไฟล์รูปไว้ใน repo */
async function makeFiles() {
  fs.mkdirSync(tmp, { recursive: true });
  const b = await playwright.chromium.launch();
  const p = await b.newPage();
  for (const [name, type, w, h] of [["room.jpg", "image/jpeg", 2400, 1600], ["bath.png", "image/png", 440, 320], ["ext.webp", "image/webp", 440, 320], ["logo.png", "image/png", 400, 400]]) {
    const data = await p.evaluate(([type, w, h]) => {
      const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
      const g = c.getContext("2d");
      const fill = g.createLinearGradient(0, 0, w, h);
      fill.addColorStop(0, "#1175b8");
      fill.addColorStop(1, "#f7a928");
      g.fillStyle = fill;
      g.fillRect(0, 0, w, h);
      return c.toDataURL(type).split(",")[1];
    }, [type, w, h]);
    fs.writeFileSync(path.join(tmp, name), Buffer.from(data, "base64"));
  }
  await b.close();
  fs.writeFileSync(path.join(tmp, "bad.jpg"), "text");
  fs.writeFileSync(path.join(tmp, "note.pdf"), "text");
  fs.writeFileSync(path.join(tmp, "big.jpg"), Buffer.alloc(16 * 1024 * 1024));
}

const run = (name, env) => new Promise((done) => {
  const started = Date.now();
  let text = "";
  const child = spawn(process.execPath, [path.join(__dirname, `${name}.js`)], { env });
  const timer = setTimeout(() => child.kill(), LIMIT);
  child.stdout.on("data", (d) => (text += d));
  child.stderr.on("data", (d) => (text += d));
  child.on("close", (code) => {
    clearTimeout(timer);
    console.log(`\n${code === 0 ? "ผ่าน" : "ไม่ผ่าน"}  ${name}  ${Math.round((Date.now() - started) / 1000)} วินาที`);
    // ผ่านแล้วไม่ต้องไล่อ่าน แสดงรายละเอียดเฉพาะชุดที่ไม่ผ่าน
    if (code !== 0) console.log(text.split("\n").filter((l) => !/^ok /.test(l)).join("\n"));
    done(code === 0);
  });
});

(async () => {
  const names = process.argv.slice(2);
  const unknown = names.filter((n) => !all.includes(n));
  if (unknown.length) throw Error(`ไม่มีชุด ${unknown.join(", ")} มีแต่ ${all.join(", ")}`);
  const env = { ...process.env };
  let server;
  if (!env.TEST_URL) {
    const home = path.join(out, "th", "index.html");
    if (!fs.existsSync(home)) throw Error("ยังไม่มี out/ รัน npm run build ก่อน");
    // อ่าน base path กับ GTM ID จากไฟล์ที่ build แล้ว ใช้ได้ทั้ง build ปกติและแบบ GitHub Pages
    const base = fs.readFileSync(home, "utf8").match(/"([^"]*)\/_next\/static\//)[1];
    const chunks = fs.readdirSync(path.join(out, "_next", "static"), { recursive: true }).filter((f) => f.endsWith(".js"));
    env.TEST_GTM ??= chunks.some((f) => /"GTM-[A-Z0-9]+"/.test(fs.readFileSync(path.join(out, "_next", "static", f), "utf8"))) ? "1" : "";
    server = await serve(base);
    env.TEST_URL = `http://localhost:${server.address().port}${base}/th/`;
  }
  console.log(`ทดสอบ ${env.TEST_URL} ${env.TEST_GTM ? "มี" : "ไม่มี"} GTM ID`);
  await makeFiles();
  const queue = names.length ? [...names] : [...all];
  let failed = 0;
  await Promise.all(Array.from({ length: TOGETHER }, async () => {
    while (queue.length) if (!(await run(queue.shift(), env))) failed++;
  }));
  server?.close();
  console.log(failed ? `\nไม่ผ่าน ${failed} ชุด` : "\nผ่านทุกชุด");
  process.exitCode = failed ? 1 : 0;
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});

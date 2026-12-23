// เดินโฟลว์โรงแรมที่ดีลตรง รันแต่ละข้อขนานกันใน context แยก
const { chromium, U, F, finish } = require("./lib");
(async () => {
  const br = await chromium.launch();
  let bad = 0;
  const T = async (name, fn, init = {}) => {
    const c = await br.newContext({ viewport: { width: 1440, height: 1000 } });
    c.setDefaultTimeout(9000);
    await c.addInitScript((i) => {
      if (!sessionStorage.x) {
        sessionStorage.x = 1;
        for (const k in i) if (!localStorage[k]) localStorage[k] = i[k];
      }
    }, init);
    const p = await c.newPage();
    const errs = [];
    p.on("pageerror", (e) => errs.push(e.message));
    p.on("console", (m) => m.type() == "error" && /hydrat|react/i.test(m.text()) && errs.push(m.text().slice(0, 200)));
    const ok = (v, m) => {
      if (!v) throw Error(m);
    };
    try {
      await fn(p, c, ok);
      if (errs.length) throw Error("js " + errs[0]);
      console.log("ok", name);
    } catch (e) {
      bad++;
      console.log("BAD", name, e.message.split("\n").slice(0, 3).join(" | "));
    }
    await c.close();
  };
  const btn = (p, n) => p.getByRole("button", { name: n, exact: true });
  const ls = (p, k) => p.evaluate((k) => JSON.parse(localStorage[k] || "null"), k);
  const reserve = async (p, room = "sea") => {
    await p.goto(U + "book/?hotel=hotel-7&room=" + room);
    await p.getByLabel("ชื่อและนามสกุล").fill("ทดสอบ หนึ่ง");
    await p.getByLabel("อีเมล").fill("t@example.com");
    await p.getByLabel("เบอร์โทร").fill("0800000000");
    await p.getByRole("button", { name: /ส่งคำขอจอง/ }).click();
    await p.waitForURL(/bookings\/view/);
    await p.getByRole("heading", { name: "ส่งคำขอจองแล้ว" }).waitFor();
    return new URL(p.url()).searchParams.get("id");
  };
  const owner = { "gmh.partner": '{"hotel":"hotel-7","role":"owner"}', "gmh.role": '"owner"' };
  await Promise.all([
    T(
      "book-accept-stay-pay",
      async (p, c, ok) => {
        await p.goto(U + "hotels/hotel-7/");
        await p
          .getByRole("link", { name: /จอง ห้องดีลักซ์/ })
          .first()
          .click();
        await p.waitForURL(/book/);
        await p.getByRole("button", { name: /ส่งคำขอจอง/ }).click();
        ok(await p.getByText("ใส่ชื่อผู้เข้าพัก").isVisible(), "errors");
        const id = await reserve(p);
        ok((await p.locator("main").innerText()).includes("ยังไม่ตัดเงิน"), "hold");
        const h = await c.newPage();
        await h.goto(U + "partner/bookings/view/?id=" + id);
        await h.getByText("เห็นเบอร์โทรและอีเมลหลังกดรับการจอง").waitFor();
        ok(!(await h.content()).includes("t@example.com"), "mail hidden");
        await btn(h, "รับการจอง").click();
        await h.getByText("t@example.com").waitFor();
        await p.getByRole("heading", { name: "การจองยืนยันแล้ว" }).waitFor();
        ok(await p.getByRole("link", { name: "080-000-0101" }).isVisible(), "phone");
        // เลื่อนวันเข้าพักมาเป็นวันนี้เพื่อเช็กอิน
        await h.evaluate((id) => {
          const l = JSON.parse(localStorage["gmh.bookings"]);
          const b = l.find((x) => x.id == id);
          const d = new Date();
          const f = (n) => {
            const x = new Date(d);
            x.setDate(x.getDate() + n);
            return x.toLocaleDateString("sv");
          };
          b.checkIn = f(0);
          b.checkOut = f(1);
          localStorage["gmh.bookings"] = JSON.stringify(l);
        }, id);
        await h.reload();
        await btn(h, "เช็กอิน").click();
        await btn(h, "เช็กเอาต์").click();
        await h.getByText("รอโอนในรอบถัดไป").waitFor();
        const a = await c.newPage();
        await a.goto(U + "admin/payouts/");
        const card = a.locator("section").filter({ hasText: "อันดามัน บรีซ รีสอร์ท" }).first();
        ok((await card.innerText()).includes(id), "in payout");
        await card.getByRole("button", { name: "บันทึกว่าโอนแล้ว" }).click();
        await a.getByRole("dialog").getByRole("button", { name: "บันทึกว่าโอนแล้ว" }).click();
        await a.getByText("บันทึกการโอนแล้ว").waitFor();
        await h.getByText("โอนให้โรงแรมแล้ว", { exact: true }).waitFor();
        ok(
          (await ls(a, "gmh.bookings")).filter((b) => b.hotel == "hotel-7" && b.status == "done").every((b) => b.paid),
          "all paid",
        );
      },
      owner,
    ),
    T(
      "decline-closes-days",
      async (p, c, ok) => {
        const id = await reserve(p);
        const h = await c.newPage();
        await h.goto(U + "partner/bookings/view/?id=" + id);
        await btn(h, "ไม่รับ").click();
        await h.getByRole("dialog").getByRole("button", { name: "ไม่รับการจอง" }).click();
        await p.getByRole("heading", { name: "โรงแรมรับการจองนี้ไม่ได้" }).waitFor();
        ok((await p.locator("main").innerText()).includes("ปล่อยวงเงินคืนแล้ว"), "released");
        await p.goto(U + "book/?hotel=hotel-7&room=sea");
        await p.getByText("ห้องเต็มในวันที่เลือก").waitFor();
      },
      owner,
    ),
    T(
      "inventory",
      async (p, c, ok) => {
        for (let i = 0; i < 2; i++) await reserve(p, "family");
        await p.goto(U + "book/?hotel=hotel-7&room=family");
        await p.getByText("ห้องเต็มในวันที่เลือก").waitFor();
        await p.goto(U + "hotels/hotel-7/");
        await p.waitForTimeout(500);
        ok(!(await p.locator("#prices").innerText()).includes("ห้องครอบครัว"), "gone");
      },
      owner,
    ),
    T("guest-cancel", async (p, c, ok) => {
      const id = await reserve(p);
      await btn(p, "ยกเลิกการจอง").click();
      ok(await p.getByRole("dialog").getByText("คืนเต็มจำนวน").isVisible(), "refund");
      await p.getByRole("dialog").getByRole("button", { name: "ยกเลิกการจอง" }).click();
      await p.getByRole("heading", { name: "การจองถูกยกเลิกแล้ว" }).waitFor();
      await p.goto(U + "bookings/");
      ok(await p.getByText(id).isVisible(), "listed");
    }),
    T(
      "late-cancel-no-refund",
      async (p, c, ok) => {
        const id = await reserve(p);
        await p.evaluate((id) => {
          const l = JSON.parse(localStorage["gmh.bookings"]);
          const b = l.find((x) => x.id == id);
          b.status = "confirmed";
          b.freeUntil = "2026-01-01";
          localStorage["gmh.bookings"] = JSON.stringify(l);
        }, id);
        await p.reload();
        await btn(p, "ยกเลิกการจอง").click();
        ok(await p.getByRole("dialog").getByText("จะไม่ได้เงินคืน").isVisible(), "warn");
        await p.getByRole("dialog").getByRole("button", { name: "ยกเลิกการจอง" }).click();
        await p.getByText("จึงไม่มีเงินคืน").waitFor();
        await p.goto(U + "admin/payouts/");
        ok(await p.getByText(id).isVisible(), "hotel paid for late cancel");
      },
      owner,
    ),
    T(
      "expire",
      async (p, c, ok) => {
        const id = await reserve(p);
        await p.evaluate((id) => {
          const l = JSON.parse(localStorage["gmh.bookings"]);
          l.find((x) => x.id == id).answerBy = Date.now() - 1000;
          localStorage["gmh.bookings"] = JSON.stringify(l);
        }, id);
        await p.reload();
        await p.getByRole("heading", { name: "โรงแรมไม่ได้ตอบภายในเวลา" }).waitFor();
        await p.goto(U + "partner/bookings/view/?id=" + id);
        ok(!(await btn(p, "รับการจอง").count()), "no accept");
      },
      owner,
    ),
    T("lookup", async (p, c, ok) => {
      await p.goto(U + "bookings/");
      await p.getByLabel("เลขที่จอง").fill("gmh-1044");
      await p.getByLabel("อีเมลที่ใช้จอง").fill("x@example.com");
      await btn(p, "ค้นหาการจอง").click();
      await p.getByText("ไม่พบการจองนี้").waitFor();
      await p.getByLabel("อีเมลที่ใช้จอง").fill("anucha.k@example.com");
      await btn(p, "ค้นหาการจอง").click();
      await p.waitForURL(/GMH-1044/);
      await p.getByRole("heading", { name: "การจองยืนยันแล้ว" }).waitFor();
    }),
    T(
      "calendar",
      async (p, c, ok) => {
        await p.goto(U + "partner/calendar/");
        await btn(p, "เดือนถัดไป").click();
        await btn(p, "เดือนถัดไป").click();
        await p.getByRole("button", { name: /^28 ก.พ. 2027/ }).click();
        await p.getByLabel("ราคาต่อคืน (บาท)").fill("3000");
        await btn(p, "ใช้กับวันนี้").click();
        await btn(p, "บันทึก").click();
        await p.goto(U + "hotels/hotel-7/");
        await p.locator("#prices").getByText("฿3,000.00").waitFor();
        await p.goto(U + "partner/calendar/");
        await btn(p, "เดือนถัดไป").click();
        await btn(p, "เดือนถัดไป").click();
        await p.getByRole("button", { name: /^26 ก.พ. 2027/ }).click();
        await p.getByRole("button", { name: /^28 ก.พ. 2027/ }).click();
        await p.getByLabel("ปิดขายวันนี้").check();
        await btn(p, "ใช้กับช่วงนี้").click();
        await btn(p, "บันทึก").click();
        ok(Object.values((await ls(p, "gmh.direct")).deals.find((d) => d.id == "hotel-7").days.deluxe).filter((d) => d.closed).length == 3, "3 closed");
      },
      owner,
    ),
    T(
      "rooms+settings",
      async (p, c, ok) => {
        await p.goto(U + "partner/rooms/");
        await btn(p, "เพิ่มห้อง").click();
        await p.waitForURL(/id=new/);
        await p.getByLabel("ชื่อห้อง").fill("ห้องใหม่");
        await p.getByLabel("วันอาทิตย์ถึงพฤหัสบดี (บาท)").fill("2000");
        await p.getByLabel("วันศุกร์และเสาร์ (บาท)").fill("2200");
        await p.getByLabel("อัปโหลดรูป ใช้ในหน้าจอง").setInputFiles(F("ext.webp"));
        await p.getByLabel("อัปโหลดรูปใหม่ ใช้ในหน้าจอง").waitFor({ state: "attached" });
        await btn(p, "บันทึก").click();
        await p.waitForURL(/rooms\/$/);
        ok(await p.getByRole("link", { name: "ห้องใหม่" }).isVisible(), "listed");
        await btn(p, "ลบ ห้องวิวทะเล").click();
        await p.getByText("ห้องนี้ยังมีการจองอยู่").waitFor();
        await p.goto(U + "partner/settings/");
        await p.getByRole("switch", { name: "เปิดรับจอง" }).click();
        await btn(p, "บันทึก").click();
        await p.goto(U + "hotels/hotel-7/");
        await p.waitForTimeout(500);
        ok(!(await p.locator("#prices").innerText()).includes("จองเลย"), "closed");
      },
      owner,
    ),
    T(
      "front desk",
      async (p, c, ok) => {
        await p.goto(U + "partner/");
        ok(!(await p.locator("nav").innerText()).includes("รายรับ"), "menu");
        ok(!(await p.locator("main").innerText()).includes("รอโอน"), "no money");
        await p.goto(U + "partner/income/");
        await p.getByText("เฉพาะเจ้าของโรงแรม").waitFor();
      },
      { "gmh.partner": '{"hotel":"hotel-7","role":"front"}' },
    ),
    T(
      "deal-onboard",
      async (p, c, ok) => {
        await p.goto(U + "admin/direct/new/");
        await btn(p, "เพิ่มสัญญา").click();
        ok(await p.getByText("เลือกที่พัก", { exact: true }).last().isVisible(), "err");
        await p.getByLabel("ที่พัก", { exact: false }).first().selectOption("hotel-3");
        await p.getByLabel(/^ชื่อ/).fill("เจ้าของ");
        await p.getByLabel("อีเมล").fill("o@example.com");
        await btn(p, "เพิ่มสัญญา").click();
        await p.waitForURL(/direct\/edit/);
        const link = await p.getByLabel("ลิงก์คำเชิญ").inputValue();
        await p.goto(link.replace(/^https?:\/\/[^/]+/, new URL(U).origin));
        await p.getByLabel("เบอร์โทร").fill("0811111111");
        await btn(p, "รับคำเชิญและเริ่มตั้งค่า").click();
        await p.getByText("ต้องยอมรับข้อตกลงก่อน").waitFor();
        await p.getByLabel(/ฉันมีสิทธิ์ลงนาม/).check();
        await btn(p, "รับคำเชิญและเริ่มตั้งค่า").click();
        await p.getByText("ตั้งค่าให้ครบก่อนเปิดขาย").waitFor();
        ok(await btn(p, "ส่งให้ทีมงานตรวจ").isDisabled(), "locked");
        await p.goto(U + "partner/rooms/edit/?id=new");
        await p.getByLabel("ชื่อห้อง").fill("ห้องแรก");
        await p.getByLabel("วันอาทิตย์ถึงพฤหัสบดี (บาท)").fill("900");
        await p.getByLabel("วันศุกร์และเสาร์ (บาท)").fill("1000");
        await p.getByLabel("อัปโหลดรูป ใช้ในหน้าจอง").setInputFiles(F("ext.webp"));
        await p.getByLabel("อัปโหลดรูปใหม่ ใช้ในหน้าจอง").waitFor({ state: "attached" });
        await btn(p, "บันทึก").click();
        await p.waitForURL(/rooms\/$/);
        await p.goto(U + "partner/settings/");
        await p.getByLabel("ธนาคาร").selectOption("กรุงเทพ");
        await p.getByLabel("ชื่อบัญชี").fill("ก");
        await p.getByLabel("เลขที่บัญชี").fill("1");
        await btn(p, "บันทึก").click();
        await p.goto(U + "partner/");
        await btn(p, "ส่งให้ทีมงานตรวจ").click();
        await p.getByText("ทีมงานกำลังตรวจข้อมูล").waitFor();
        await p.goto(U + "hotels/hotel-3/");
        await p.waitForTimeout(500);
        ok(!(await p.locator("#prices").innerText()).includes("ห้องแรก"), "not yet");
        await p.goto(U + "admin/direct/edit/?id=hotel-3");
        await btn(p, "ขอให้แก้ไข").click();
        await p.getByLabel("สิ่งที่ต้องแก้").fill("เพิ่มรูป");
        await p.getByRole("dialog").getByRole("button", { name: "ส่งกลับให้แก้ไข" }).click();
        await p.goto(U + "partner/");
        await p.getByText("เพิ่มรูป").waitFor();
        await btn(p, "ส่งให้ทีมงานตรวจ").click();
        await p.goto(U + "admin/direct/edit/?id=hotel-3");
        await btn(p, "อนุมัติและเปิดขาย").click();
        await p.goto(U + "hotels/hotel-3/");
        await p.locator("#prices").getByText("ห้องแรก").waitFor();
        await p.goto(U + "admin/direct/edit/?id=hotel-3");
        await btn(p, "พักการขาย").click();
        await p.getByRole("dialog").getByRole("button", { name: "พักการขาย" }).click();
        await p.goto(U + "hotels/hotel-3/");
        await p.waitForTimeout(500);
        ok(!(await p.locator("#prices").innerText()).includes("ห้องแรก"), "paused");
      },
      { "gmh.role": '"owner"' },
    ),
    T(
      "direct-only hotel",
      async (p, c, ok) => {
        await p.goto(U + "admin/hotels/edit/?id=hotel-7&tab=offers");
        for (let i = 0; i < 4; i++) await p.getByRole("button", { name: "ลบ ข้อเสนอที่ 1" }).click();
        await btn(p, "บันทึก").click();
        await p.goto(U + "hotels/hotel-7/");
        await p.waitForTimeout(500);
        ok((await p.locator("#prices").innerText()).includes("ราคาจาก 1 เว็บ"), "one");
        await p.evaluate(() => {
          const s = JSON.parse(localStorage["gmh.search"] || "null") || { city: null, guests: 2, rooms: 1 };
          localStorage["gmh.search"] = JSON.stringify({ ...s, checkIn: "2027-02-28", checkOut: "2027-03-01", guests: 9, rooms: 1, city: null });
        });
        await p.reload();
        await p.getByText("ไม่มีห้องว่างในวันที่เลือก").waitFor();
        await p.goto(U + "hotels/?city=phuket");
        await p.waitForTimeout(400);
        await p.goto(U);
        await p.waitForTimeout(400);
      },
      owner,
    ),
    T(
      "team accept/cancel",
      async (p, c, ok) => {
        await p.goto(U + "admin/bookings/");
        await p.getByRole("link", { name: "อรทัย สุขเกษม" }).first().click();
        await btn(p, "รับแทนโรงแรม").click();
        await p.getByRole("dialog").getByRole("button", { name: "รับแทนโรงแรม" }).click();
        await p.getByText("รับการจองแทนโรงแรม", { exact: true }).first().waitFor();
        await btn(p, "ยกเลิกและคืนเงิน").click();
        await p.getByRole("dialog").getByRole("button", { name: "ยกเลิกและคืนเงิน" }).click();
        await p.getByText("คืนเงินเต็มจำนวน", { exact: true }).waitFor();
      },
      owner,
    ),
    T(
      "old access + editor",
      async (p, c, ok) => {
        await p.goto(U + "admin/direct/");
        ok(await p.getByRole("link", { name: "บ้านไม้เวียงพิงค์" }).isVisible(), "owner ok");
        await p.evaluate(() => (localStorage["gmh.role"] = '"editor"'));
        await p.reload();
        await p.getByText("บทบาทของคุณเข้าหน้านี้ไม่ได้").waitFor();
      },
      { "gmh.role": '"owner"', "gmh.office": '{"access":{"owner":{"hotels":2},"admin":{},"editor":{"hotels":2},"viewer":{}}}' },
    ),
  ]);
  finish(bad);
  await br.close();
})();

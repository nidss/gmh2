// รายชื่อสมมติของเดโม่ อีเมลใช้ example.com ซึ่งไม่มีใครรับจริง มี server แล้วลบไฟล์นี้ได้

type Person = { name: string; email: string };
const list = (rows: string): Person[] => rows.trim().split("\n").map((r) => {
  const [name, user] = r.trim().split(", ");
  return { name, email: `${user}@example.com` };
});

export const guests = list(`
  ธนกร ศรีสุข, thanakorn.s
  พิมพ์ชนก วงศ์ทอง, pimchanok.w
  อนุชา แก้วมณี, anucha.k
  Emma Clarke, emma.clarke
  ณัฐธิดา บุญเรือง, natthida.b
  กิตติพงษ์ สายทอง, kittipong.s
  สุภาวดี จันทร์เพ็ญ, supawadee.j
  James Walker, james.walker
  วรัญญา ใจงาม, waranya.j
  ปกรณ์ รุ่งเรือง, pakorn.r
  เบญจมาศ ทองดี, benjamas.t
  ชัยวัฒน์ พรหมมา, chaiwat.p
  Sofia Martins, sofia.martins
  อรทัย สุขเกษม, orathai.s
  ศุภชัย มั่นคง, supachai.m
  รัตนา ชูศรี, rattana.c
  Daniel Novak, daniel.novak
  กมลชนก ภักดี, kamonchanok.p
`);
export const members = list(`
  มินตรา กาญจนา, mintra
  ภูวดล แสงทอง, phuwadon.s
  ศิริพร อินทร์แก้ว, siriporn.i
  Oliver Bennett, oliver.bennett
  จิราพร พูลสวัสดิ์, jiraporn.p
  วีรภัทร นาคทอง, weerapat.n
  ปาริชาติ สมบูรณ์, parichat.s
  ธีรดา คงเจริญ, theerada.k
`);
/** ผู้ดูแลหลังบ้าน เรียงตาม a1 ถึง a5 */
export const team = list(`
  ธีรวัฒน์ ศิริชัย, teerawat
  ปวีณา ทองสุข, paweena
  ณัฐวุฒิ พงษ์ดี, nattawut
  ชลธิชา มีสุข, chonthicha
  วิภาดา เจริญผล, wipada
`);
/** เจ้าของโรงแรมที่ดีลตรง เรียงตามลำดับสัญญา */
export const hoteliers = list(`
  สุรเชษฐ์ วัฒนกุล, surachet
  บุญเลิศ ขันแก้ว, boonlert
  ปิยะนุช ธนากุล, piyanuch
  อรวรรณ ชลธาร, orawan
`);
export const frontDesk = list("กัญญา ศรีวิไล, kanya")[0];
export const companies = ["บริษัท อันดามัน บรีซ จำกัด", "บริษัท เวียงพิงค์ เฮอริเทจ จำกัด", "บริษัท สุขุมวิท เรสซิเดนซ์ จำกัด"];

// เบราว์เซอร์ที่เคยบันทึกข้อมูลชุดก่อนยังมีชื่อแบบเรียงเลขค้างอยู่ เปลี่ยนให้ตอนอ่าน
const old = new Map<string, string>(companies.map((c, i) => [`บริษัท โรงแรม ${i + 1} จำกัด`, c]));
const swap = (people: Person[], name: (n: number) => string, user: (n: number) => string) =>
  people.forEach((p, i) => old.set(name(i + 1), p.name).set(`${user(i + 1)}@example.com`, p.email));
swap(guests, (n) => `ผู้เข้าพัก ${n}`, (n) => `guest${n}`);
swap(members, (n) => `สมาชิก ${n}`, (n) => `member${n}`);
swap(hoteliers, (n) => `เจ้าของโรงแรม ${n}`, (n) => `hotel${n}`);
swap([frontDesk], () => "พนักงานต้อนรับ 1", () => "front1");
swap(team, (n) => ["เจ้าของเว็บ", "ผู้ดูแล 1", "ทีมเนื้อหา 1", "ทีมเนื้อหา 2", "ฝ่ายบัญชี"][n - 1], (n) => ["owner", "admin", "content1", "content2", "finance"][n - 1]);
export const renew = <T,>(saved: T): T => (saved ? JSON.parse(JSON.stringify(saved), (_, v) => (typeof v === "string" ? (old.get(v) ?? v) : v)) : saved);

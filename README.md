# Go More Hub

เว็บเทียบราคาที่พัก สร้างจาก Figma (section "GMH - Home") ด้วย Next.js, TypeScript และ Tailwind CSS
export เป็นไฟล์ static ทั้งหมด ข้อมูลทั้งหมดเป็นข้อมูลตัวอย่าง: ที่พักและราคาอยู่ใน `src/lib/data.ts` เมืองและประเทศอยู่ใน `src/lib/places.ts` รีวิวอยู่ใน `src/lib/reviews.ts` ราคาย้อนหลังอยู่ใน `src/lib/priceTrend.ts`

## เริ่มใช้งาน

```bash
npm install
npm run dev
```

เปิด http://localhost:3000/th

## หน้าในระบบ

| Route | หน้า |
| --- | --- |
| `/th` | หน้าแรก |
| `/th/hotels` | จุดหมายยอดนิยม จุดหมายน่าสนใจ และประเทศ |
| `/th/hotels?country=it` | เมืองในประเทศนั้น |
| `/th/hotels?all=1` | ที่พักทุกประเทศ ประเทศของผู้ใช้ขึ้นก่อน |
| `/th/hotels?city=pattaya` | ผลการค้นหา |
| `/th/hotels/[id]` | รายละเอียดที่พัก (`hotel-1` ถึง `hotel-15`) |
| `/th/hotels/view?id=…` | รายละเอียดที่พักที่เพิ่มจากหลังบ้าน |
| `/th/redirect?hotel=…&offer=…` | กำลังพาไปเว็บจอง |
| `/th/saved`, `/th/recent`, `/th/searches` | ที่บันทึก และประวัติ (เก็บใน localStorage) |
| `/th/forgot-password`, `?step=reset` | ลืมรหัสผ่าน และตั้งรหัสผ่านใหม่ |
| `/th/privacy-policy`, `/th/terms-of-service` | นโยบาย และข้อตกลง |
| `/th/sitemap` | รวมลิงก์ทุกหน้า |
| `/th/admin` | หลังบ้าน (ดูหัวข้อถัดไป) |

## หลังบ้าน

ออกแบบใน Figma section "GMH - Backend" เมนูทั้งหมดและสิทธิ์ของแต่ละเมนูอยู่ใน `src/components/admin/menu.ts`

| กลุ่ม | Route ใต้ `/th/admin` |
| --- | --- |
| ที่พักและจุดหมาย | `hotels`, `cities`, `countries`, `amenities`, `reviews` |
| เว็บจองและ affiliate | `providers`, `fetch`, `reports` |
| หน้าเว็บและเนื้อหา | `home`, `recommended`, `faq`, `footer`, `legal`, `seo`, `languages`, `media` |
| ผู้ใช้และระบบ | `members`, `admins`, `roles`, `general`, `login`, `log` |

ค่าเริ่มต้นอยู่ในโค้ด (`src/lib/data.ts`, `places.ts`, `reviews.ts`, `links.ts`, `legal.ts`, `content.ts`) ส่วนที่แก้จากหลังบ้านเก็บใน localStorage โดย `src/lib/settings.ts` แล้ว `src/components/SiteProvider.tsx` นำไปใช้กับหน้าเว็บ ข้อมูลที่มีเฉพาะหลังบ้านอยู่ใน `src/lib/office.ts`

ข้อจำกัดของเวอร์ชันทดลอง

- ค่าที่บันทึกมีผลเฉพาะเบราว์เซอร์ที่แก้ คนอื่นยังเห็นค่าเริ่มต้น
- หน้าเข้าสู่ระบบเป็นแค่ปุ่มเลือกบทบาท ไม่ได้ป้องกันการเข้าถึง อย่าใส่ API key หรือข้อมูลจริง
- การดึงราคา รายงานคลิก สมาชิก อีเมล คำเชิญ คำแปล และ SEO เป็นข้อมูลตัวอย่างหรือยังไม่มีผลกับหน้าเว็บ ต้องมี server ก่อน

## แถบค้นหาในหน้าที่พัก

แถบค้นหาอยู่บนสุดและ sticky เมื่อเลื่อนถึง section ราคาจะแปลงร่างเป็นช่องค้นหาในกล่องสีฟ้า และย้อนกลับเมื่อเลื่อนขึ้น
ดู `src/components/SearchMorph.tsx` (จุดเริ่มเล่นคือ `TRIGGER` ความเร็วคือ `DURATION`)

## Deploy

push เข้า `main` แล้ว workflow `.github/workflows/pages.yml` จะ build และขึ้น GitHub Pages

## ประเทศของผู้ใช้

`src/lib/visitor.ts` ส่งคำขอไป api.country.is เพื่อแปลง IP เป็นประเทศ แล้วจำไว้ 1 วันใน localStorage ถ้าถามไม่ได้จะเดาจากเขตเวลา
ใช้เรียงที่พักแนะนำในหน้าแรกและหน้าที่พักทั้งหมด ผู้ใช้เปลี่ยนประเทศเองได้ในหน้าที่พักทั้งหมด

## รูปภาพ

รูปใน `src/assets/photos/cities` และ `src/assets/photos/hotels` มาจาก Unsplash (Unsplash License ใช้เชิงพาณิชย์ได้ ไม่บังคับให้เครดิต)

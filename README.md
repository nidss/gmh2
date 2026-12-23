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
| `/th/redirect?hotel=…&offer=…` | กำลังพาไปเว็บจอง |
| `/th/saved`, `/th/recent`, `/th/searches` | ที่บันทึก และประวัติ (เก็บใน localStorage) |
| `/th/forgot-password`, `?step=reset` | ลืมรหัสผ่าน และตั้งรหัสผ่านใหม่ |
| `/th/privacy-policy`, `/th/terms-of-service` | นโยบาย และข้อตกลง |
| `/th/sitemap` | รวมลิงก์ทุกหน้า |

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

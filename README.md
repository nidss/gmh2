# Go More Hub

เว็บเทียบราคาที่พัก สร้างจาก Figma (section "GMH - Home") ด้วย Next.js, TypeScript และ Tailwind CSS
export เป็นไฟล์ static ทั้งหมด ราคา รีวิว และที่พักเป็นข้อมูลตัวอย่างใน `src/lib/data.ts`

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
| `/th/hotels?city=pattaya` | ผลการค้นหา |
| `/th/hotels/[id]` | รายละเอียดที่พัก (`hotel-1` ถึง `hotel-5`) |
| `/th/redirect?hotel=…&offer=…` | กำลังพาไปเว็บจอง |
| `/th/saved`, `/th/recent`, `/th/searches` | ที่บันทึก และประวัติ (เก็บใน localStorage) |
| `/th/forgot-password`, `?step=reset` | ลืมรหัสผ่าน และตั้งรหัสผ่านใหม่ |
| `/th/privacy-policy`, `/th/terms-of-service` | นโยบาย และข้อตกลง |

## แถบค้นหาในหน้าที่พัก

แถบค้นหาอยู่บนสุดและ sticky เมื่อเลื่อนถึง section ราคาจะแปลงร่างเป็นช่องค้นหาในกล่องสีฟ้า และย้อนกลับเมื่อเลื่อนขึ้น
ดู `src/components/SearchMorph.tsx` (จุดเริ่มเล่นคือ `TRIGGER` ความเร็วคือ `DURATION`)

## Deploy

push เข้า `main` แล้ว workflow `.github/workflows/pages.yml` จะ build และขึ้น GitHub Pages

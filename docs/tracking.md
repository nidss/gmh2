# ติด GTM และ tracking

เว็บส่ง event ครบแล้วทุกจุด เหลือสร้างบัญชี GTM นำเข้าไฟล์ `docs/gtm-container.json` แล้วใส่ ID

```
หน้าเว็บ ──> dataLayer ──> GTM ──> GA4, Google Ads, Meta Pixel, TikTok Pixel, LINE Tag
              (หลังผู้ใช้ยอมรับคุกกี้)
```

## 1. สร้าง GTM

1. เข้า https://tagmanager.google.com กด **Create Account**
2. Container name ใส่ชื่อเว็บ, Target platform เลือก **Web**
3. จดรหัส `GTM-XXXXXXX` ที่มุมบน ไม่ต้องวางโค้ดที่ GTM ให้มา เว็บมีให้แล้ว

## 2. นำเข้าไฟล์ที่เตรียมไว้

1. ดาวน์โหลด [`docs/gtm-container.json`](gtm-container.json)
2. ใน GTM ไปที่ **Admin > Import Container**
3. เลือกไฟล์, เลือก workspace **Existing > Default Workspace**, เลือก **Overwrite** (container ใหม่ยังไม่มีอะไรให้ทับ ถ้าเคยตั้ง tag ไว้แล้วให้เลือก **Merge > Rename conflicting tags**)
4. กด **Confirm** จะได้ 9 tag, 7 trigger และ 33 variable

นำเข้าไม่ผ่าน ดูหัวข้อ [สร้าง tag เอง](#สร้าง-tag-เอง)

## 3. ใส่ ID

ไปที่ **Variables** แล้วแก้ค่าของตัวแปรที่ขึ้นต้นด้วย `ID -` เจ้าไหนยังไม่มี ปล่อยคำว่า `ยังไม่ใส่` ไว้ tag ของเจ้านั้นจะไม่ทำงาน

| Variable | หาได้จาก | หน้าตา |
| --- | --- | --- |
| `ID - GA4` | [analytics.google.com](https://analytics.google.com) > Admin > Data streams > เว็บ > Measurement ID | `G-ABC1234567` |
| `ID - Google Ads` | Google Ads > Goals > Conversions > เปิด conversion > Tag setup > Use Google Tag Manager > Conversion ID | `123456789` ไม่ใส่ `AW-` |
| `ID - Google Ads label affiliate_click` | หน้าเดียวกัน ช่อง Conversion label ของ conversion "คลิกไปเว็บจอง" | `AbC-D_efG` |
| `ID - Google Ads label purchase` | หน้าเดียวกัน ของ conversion "จองห้อง" | `AbC-D_efG` |
| `ID - Meta Pixel` | Meta Events Manager > Data sources | ตัวเลข |
| `ID - TikTok Pixel` | TikTok Ads Manager > Tools > Events | ตัวพิมพ์ใหญ่และตัวเลข |
| `ID - LINE Tag` | LINE Ads Manager > Tracking > LINE Tag | `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx` |

ID เหล่านี้ไม่ใช่ความลับ ใครเปิดเว็บก็เห็นได้

## 4. ใส่ GTM ID ให้เว็บ

1. ใน GitHub ไปที่ **Settings > Secrets and variables > Actions > แท็บ Variables**
2. กด **New repository variable** ชื่อ `GTM_ID` ค่า `GTM-XXXXXXX`
3. ไปที่ **Actions > workflow ล่าสุดของ `main` > Re-run all jobs** รอประมาณ 1-2 นาที

รันในเครื่อง ใส่ `NEXT_PUBLIC_GTM_ID=GTM-XXXXXXX` ใน `.env.local`
ไม่ใส่ หรือใส่ผิดรูปแบบ เว็บทำงานปกติแต่ไม่โหลด GTM

## 5. ตั้ง GA4

1. **ปิดการนับหน้าซ้ำ:** Admin > Data streams > เว็บ > Enhanced measurement (รูปเฟือง) > Page views > Show advanced settings > เอาเครื่องหมาย **Page changes based on browser history events** ออก เพราะเว็บส่ง `page_view` เองทุกครั้งที่เปลี่ยนหน้า
2. **ตั้ง key event:** Admin > Events ติดดาวที่ `affiliate_click` และ `purchase` (ชื่อขึ้นหลังมี event เข้ามาแล้ว บางครั้งใช้เวลาถึง 24 ชั่วโมง)
3. **ดูค่าในรายงาน:** Admin > Custom definitions > Create custom dimension แบบ Event scope ของค่าที่อยากดู เช่น `provider`, `city`, `check_in`, `nights`, `guests`, `filters`, `method`, `channel`

## 6. ทดสอบแล้วเปิดใช้

1. ใน GTM กด **Preview** ใส่ URL ของเว็บ
2. ในเว็บกด **ยอมรับทั้งหมด** ที่แถบคุกกี้ ไม่กด GTM จะไม่โหลด
3. ลองค้นหา เปิดที่พัก และกดไปเว็บจอง แล้วดูใน Preview ว่า tag ทำงาน
4. ดูฝั่งปลายทาง: GA4 > Admin > DebugView, Meta Events Manager > Test events, TikTok Events > Test events
5. กด **Submit > Publish** ก่อนกดปุ่มนี้คนทั่วไปจะยังไม่ถูกนับ

## Event ทั้งหมด

ตัวหนาคือ conversion หลัก ทุก event ที่เกี่ยวกับที่พักมี `ecommerce.items` ตามรูปแบบ GA4 (รหัส ชื่อ เว็บจอง เมือง ดาว ห้อง ราคาต่อคืน จำนวนคืนคูณห้อง)

| Event | เมื่อไร | ข้อมูลเพิ่ม |
| --- | --- | --- |
| `page_view` | เปิดหรือเปลี่ยนหน้า | `page_title`, `page_location` |
| `search` | กดค้นหา อัปเดตราคา หรือค้นหาซ้ำจากประวัติ | `search_term`, `city`, `country`, `from`, การเข้าพัก |
| `view_item_list` | รายการที่พักขึ้น หรือเปลี่ยน (20 แห่งแรก) | `list` |
| `select_item` | กดที่พักในรายการ | `list` |
| `filter_results` | เปลี่ยนตัวกรองหรือการเรียง หยุดเลือก 0.8 วินาทีแล้วส่งครั้งเดียว | `filters`, `price_min`, `price_max`, `stars`, `sort`, `results` |
| `view_item` | เปิดหน้าที่พัก | ราคาต่ำสุด, การเข้าพัก |
| **`affiliate_click`** | กดไปเว็บจอง | `provider`, ราคารวม, การเข้าพัก |
| `affiliate_redirect` | ออกจากหน้า "กำลังพาไป" จริง | เหมือน `affiliate_click` |
| `add_to_wishlist`, `remove_from_wishlist` | กดหัวใจ | |
| `login`, `sign_up` | เข้าสู่ระบบ, สร้างบัญชี | `method` |
| `begin_checkout` | เปิดหน้าจองของโรงแรมที่ดีลตรง | ราคารวม, การเข้าพัก |
| `add_payment_info` | กรอกครบแล้วกดส่งคำขอ | `payment_type` |
| **`purchase`** | ส่งคำขอจองสำเร็จ | `transaction_id`, ราคารวม |
| `refund` | ลูกค้ายกเลิกแล้วได้เงินคืน | `transaction_id`, ยอดคืน |
| `contact_click` | กดช่องทางติดต่อ | `channel` |
| `view_gallery` | เลื่อนดูรูปครั้งแรกในหน้าที่พัก | |
| `change_language` | เลือกภาษาอื่น | `language` |

การเข้าพัก คือ `check_in`, `check_out`, `nights`, `guests`, `rooms`

### ชื่อที่ส่งไปช่องทางโฆษณา

| Event | Meta | TikTok | LINE | Google Ads |
| --- | --- | --- | --- | --- |
| `page_view` | PageView | page | pv | Remarketing |
| `search` | Search | Search | | |
| `view_item` | ViewContent | ViewContent | | |
| `affiliate_click` | Lead | InitiateCheckout | Conversion | Conversion |
| `add_to_wishlist` | AddToWishlist | AddToWishlist | | |
| `sign_up` | CompleteRegistration | CompleteRegistration | | |
| `begin_checkout` | InitiateCheckout | InitiateCheckout | | |
| `add_payment_info` | AddPaymentInfo | AddPaymentInfo | | |
| `purchase` | Purchase | Purchase | Purchase | Conversion |

TikTok ไม่มี event มาตรฐานสำหรับการคลิกออกไปเว็บอื่น จึงใช้ InitiateCheckout ร่วมกับ `begin_checkout`

## คุกกี้และความเป็นส่วนตัว

- ยังไม่ตอบหรือปฏิเสธ: ไม่โหลด GTM ไม่มีข้อมูลออกจากเบราว์เซอร์
- ยอมรับวิเคราะห์: ทำงานเฉพาะ GA4 ยอมรับโฆษณา: ทำงานเฉพาะช่องทางโฆษณา
- ค่าที่ส่งให้ Google เป็น Consent Mode v2 (`analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`)
- จำคำตอบ 12 เดือน เปลี่ยนใจได้ที่ "ตั้งค่าคุกกี้" ท้ายเว็บ ถอนแล้วลบคุกกี้ที่เว็บลบได้
- ไม่ส่งชื่อ อีเมล เบอร์โทร หรือคำขอถึงโรงแรม ถ้าเพิ่ม event ใหม่ให้ถือกติกาเดียวกัน
- เพิ่ม tag ของเจ้าใหม่ ต้องตั้ง Consent Settings ของ tag และเพิ่มชื่อผู้รับข้อมูลในนโยบาย (`src/lib/legal.ts`)
- หลังบ้านและหน้าสำหรับโรงแรมไม่ถูกนับ

## ข้อควรรู้

- ตัวเลขน้อยกว่าคนเข้าจริง เพราะคนที่ปฏิเสธคุกกี้หรือใช้ตัวบล็อกโฆษณาไม่ถูกนับ
- `affiliate_click` บอกแค่ว่ากดไปเว็บจอง จองสำเร็จไหมต้องดูรายงาน affiliate ของแต่ละเจ้า ราคาที่ส่งคือราคาห้อง ไม่ใช่ค่าคอมมิชชัน
- `purchase` นับตอนส่งคำขอ ถ้าโรงแรมไม่รับ เบราว์เซอร์ของลูกค้าไม่รู้ ต้องให้ server ส่ง `refund` เองเมื่อมี server
- เว็บเดโม่ยังไม่รับเงินจริง `purchase` จากเดโม่จึงไม่ใช่รายได้ ก่อนเปิดจริงควรใช้ GA4 property แยก

## เพิ่ม event

เรียก `track("ชื่อ_event", { ค่า })` จาก `src/lib/tracking.ts` แล้วเพิ่มชื่อใน trigger `GA4 - ทุก event` ถ้ามีค่าใหม่ เพิ่ม variable แบบ Data Layer ชื่อ `params.ชื่อค่า` และเพิ่มใน Event Parameters ของ tag `GA4 - ส่ง event`

## สร้าง tag เอง

ใช้เมื่อนำเข้าไฟล์ไม่ได้

1. **Variables > Configure** เปิด **Event**
2. **Variables > New > Data Layer Variable** สร้างของค่าที่ต้องใช้ เช่น ชื่อ `DL - provider` ช่อง Data Layer Variable Name ใส่ `params.provider`
3. **Triggers > New > Custom Event** เปิด regex matching ใส่ `^(page_view|search|view_item|affiliate_click|purchase)$` หรือชื่อ event อื่นในตาราง
4. **Tags > New > Google Tag** ใส่ Measurement ID ตั้ง `send_page_view` เป็น `false` ใช้ trigger ข้อ 3 และใน Advanced Settings ตั้ง firing priority เป็น 100 กับ Once per page
5. **Tags > New > Google Analytics: GA4 Event** ชื่อ event ใส่ `{{Event}}` เปิด **Send Ecommerce data** จาก Data Layer ใส่ parameter จากข้อ 2 และใช้ trigger ข้อ 3
6. ช่องทางโฆษณา: tag สำเร็จรูปของ Google Ads หรือ **Custom HTML** โดยคัดลอกโค้ดจาก tag `Meta Pixel`, `TikTok Pixel`, `LINE Tag` ในไฟล์ `gtm-container.json`
7. ทุก tag: **Advanced Settings > Consent Settings > Require additional consent** ใส่ `analytics_storage` สำหรับ GA4 หรือ `ad_storage` สำหรับโฆษณา

# งบลงทุนประจำปีงบประมาณ 2570 (PWA)

หน้าเว็บอยู่ใน `public/` ส่วน `src/worker.js` เก็บสีธีมกลางที่ใช้ร่วมกันทุกเครื่อง (`/api/theme`)

- ทดสอบในเครื่อง: `npx wrangler dev --var THEME_ADMIN_PIN:รหัสทดสอบ`
- Cloudflare: Workers & Pages → Create → เชื่อมต่อ Git repository นี้ โดยเว้น Build command ว่าง และใช้ Deploy command `npx wrangler deploy`
- ข้อมูลที่ผู้ใช้บันทึกอยู่ใน localStorage ของเบราว์เซอร์แต่ละเครื่อง ไม่ซิงก์ข้ามเครื่อง ให้สำรองด้วยการส่งออก JSON
- ปุ่ม "ส่งใช้สีนี้กับทุกคน" ต้องตั้งรหัสผู้ดูแลก่อน: Cloudflare → Worker → Settings → Variables and Secrets → เพิ่ม Secret ชื่อ `THEME_ADMIN_PIN` (อย่าใส่รหัสในไฟล์ใด ๆ ของ repository นี้)

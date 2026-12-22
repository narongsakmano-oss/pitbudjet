# งบลงทุนประจำปีงบประมาณ 2570 (PWA)

เว็บแอปแบบ static ไฟล์ที่ให้บริการทั้งหมดอยู่ใน `public/`

- ทดสอบในเครื่อง: `python -m http.server 8788 -d public` แล้วเปิด http://localhost:8788
- Cloudflare: Workers & Pages → Create → เชื่อมต่อ Git repository นี้ โดยเว้น Build command ว่าง และใช้ Deploy command `npx wrangler deploy`
- ข้อมูลที่ผู้ใช้บันทึกอยู่ใน localStorage ของเบราว์เซอร์แต่ละเครื่อง ไม่ซิงก์ข้ามเครื่อง ให้สำรองด้วยการส่งออก JSON

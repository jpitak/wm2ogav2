================================================================================
  WM2 OGA International — Warehouse Management System
  Version: 2.2 FIXED
  OGA International Co., Ltd. | Business Solution Department
================================================================================

📦 เนื้อหาใน ZIP นี้
────────────────────────────────────────────────────────────────────────────────
WM2-OGA-v2.2.html          ← ไฟล์หลัก — เปิดใน Browser หรือ deploy บน Server
windows/
  START_WM2.bat             ← ดับเบิลคลิกเพื่อเริ่ม Windows LAN Server
  server.js                 ← Node.js server (ต้องการ Node.js 18+)
  package.json
android/
  manifest.json             ← PWA manifest สำหรับ Android
  sw.js                     ← Service Worker (Offline support)
  ANDROID_INSTALL.html      ← คู่มือติดตั้งบน Android
backend/
  Code.gs                   ← Google Apps Script backend (วาง + Deploy)
  index.html                ← HTML สำหรับ serve ผ่าน Apps Script URL
database/
  WM2_schema.sql            ← SQL schema MySQL/PostgreSQL (สำหรับอนาคต)
  Inventory_template.csv    ← Template import ข้อมูล Inventory
  Transactions_template.csv ← Template import ข้อมูล Transactions
  Users_template.csv        ← Template import ข้อมูล Users
docs/
  WM2_Manual.pdf            ← คู่มือการใช้งานฉบับสมบูรณ์ (13 บท)

================================================================================
🚀 เริ่มต้นใช้งานด่วน (3 วิธี)
================================================================================

วิธีที่ 1 — เปิดไฟล์โดยตรง (ง่ายสุด)
  1. ดับเบิลคลิก WM2-OGA-v2.2.html
  2. เปิดใน Chrome/Edge
  3. ระบบมีข้อมูลตัวอย่างพร้อมใช้งานทันที
  4. ตั้งค่า Google Sheets ใน เมนู DB Connection

วิธีที่ 2 — Windows LAN Server (แชร์ให้ Android/PDA)
  1. ติดตั้ง Node.js จาก https://nodejs.org
  2. ดับเบิลคลิก windows\START_WM2.bat
  3. จด URL ที่แสดง เช่น http://192.168.1.100:3388
  4. เปิด URL นั้นในทุกเครื่องบน WiFi เดียวกัน

วิธีที่ 3 — Google Apps Script (ไม่ต้องการ Server)
  1. สร้าง Google Sheet ใหม่
  2. Extensions → Apps Script → วาง Code.gs จาก backend/
  3. แก้ SHEET_ID ให้ตรงกับ Sheet ของคุณ
  4. Deploy → Web app → Execute: Me, Access: Anyone
  5. Copy URL → เปิดใน Browser ทันที (ใช้ได้ทุกที่ทุก Device)

================================================================================
📱 ติดตั้ง Android PWA
================================================================================
  1. เปิด URL ของระบบใน Chrome บน Android
  2. กด Menu (3 จุด) → "Add to Home screen"
  3. WM2 icon จะปรากฏบน Home Screen
  4. เปิด App → ใช้งานได้แบบ Fullscreen

================================================================================
🔌 ตั้งค่า Google Sheets Sync
================================================================================
  1. Share Sheet: Anyone with link = Editor
  2. Deploy Apps Script: Execute as Me, Who: Anyone
  3. เปิด WM2 → DB Connection
  4. วาง Apps Script URL → กด บันทึก
  5. กด Test Connection → ควรขึ้น "เชื่อมต่อสำเร็จ"
  6. กด Sync ที่ TopBar เพื่อดึงข้อมูลล่าสุด

================================================================================
⚠️ แก้ปัญหาที่พบบ่อย
================================================================================
  • Sync ไม่ได้     → ตรวจ URL ใน DB Connection, re-deploy Apps Script
  • CORS Error     → Deploy ใหม่: Execute as Me + Who: Anyone
  • Sheet not found → Tab ต้องชื่อ: Inventory, Transactions, Users
  • Android ไม่ได้  → ต้องอยู่ WiFi เดียวกับ Windows Server
  • CSV ภาษาไทยแตก → เปิดใน Excel: Data > From Text > UTF-8

================================================================================
📞 ติดต่อ
================================================================================
  OGA International Co., Ltd.
  Business Solution Department
  WM2 v2.2 FIXED
================================================================================

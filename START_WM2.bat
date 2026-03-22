@echo off
chcp 65001 >nul
title WM2 OGA International — Windows Installer
color 0B

echo.
echo  ██╗    ██╗███╗   ███╗██████╗      ██████╗  ██████╗  █████╗
echo  ██║    ██║████╗ ████║╚════██╗    ██╔═══██╗██╔════╝ ██╔══██╗
echo  ██║ █╗ ██║██╔████╔██║ █████╔╝    ██║   ██║██║  ███╗███████║
echo  ██║███╗██║██║╚██╔╝██║██╔═══╝     ██║   ██║██║   ██║██╔══██║
echo  ╚███╔███╔╝██║ ╚═╝ ██║███████╗    ╚██████╔╝╚██████╔╝██║  ██║
echo   ╚══╝╚══╝ ╚═╝     ╚═╝╚══════╝     ╚═════╝  ╚═════╝ ╚═╝  ╚═╝
echo.
echo          Warehouse Management System v2.2 FIXED
echo          OGA International Co., Ltd.
echo.
echo ============================================================

REM ── Check Node.js ──────────────────────────────────────────
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo  [!] Node.js ไม่พบในระบบ
    echo  [i] กำลังเปิดหน้าดาวน์โหลด Node.js...
    start https://nodejs.org/en/download
    echo  [i] หลังติดตั้ง Node.js แล้ว รันไฟล์นี้ใหม่
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
echo  [✓] Node.js %NODE_VER% พบแล้ว

REM ── Install dependencies ───────────────────────────────────
echo.
echo  [i] ติดตั้ง dependencies...
cd /d "%~dp0"

if not exist node_modules (
    call npm install --silent 2>nul
    if %errorlevel% neq 0 (
        echo  [!] npm install ล้มเหลว — ใช้โหมด standalone แทน
        goto :standalone
    )
    echo  [✓] ติดตั้งสำเร็จ
) else (
    echo  [✓] dependencies มีอยู่แล้ว
)

REM ── Start server ───────────────────────────────────────────
goto :start_server

:standalone
echo.
echo  ============================================================
echo   MODE: Standalone (เปิด HTML โดยตรง)
echo  ============================================================
echo.
echo  [i] กำลังเปิด WM2 ในเบราว์เซอร์...
start "" "%~dp0WM2-OGA-v2.2.html"
echo.
echo  [✓] เปิดสำเร็จ! หากไม่เปิดอัตโนมัติ ให้ดับเบิลคลิก WM2-OGA-v2.2.html
pause
exit /b 0

:start_server
echo.
echo  ============================================================
echo   WM2 Server กำลังเริ่มต้น...
echo  ============================================================
echo.
echo  [✓] URL: http://localhost:3388
echo  [i] เปิดเบราว์เซอร์อัตโนมัติใน 3 วินาที...
echo  [i] กด Ctrl+C เพื่อหยุด server
echo.

REM Auto-open browser after 3 seconds
start /b cmd /c "timeout /t 3 >nul && start http://localhost:3388"

REM Start Node server
node server.js
pause

@echo off
cd /d "%~dp0"
if not exist node_modules call npm install
echo.
echo Frontend: http://localhost:5173/
echo Admin panel: http://localhost:5173/admin.html
echo If Vite prints another port below, use that port in both links.
echo.
call npm run dev

@echo off
echo ===============================================
echo 🌳 DOUBTTREE AI - ALTERNATIVE PORT LAUNCHER 🌳
echo ===============================================
echo.
echo If port 4000 is also busy, choose an alternative:
echo.
echo 1) Port 3001 - npm run dev -- -p 3001
echo 2) Port 3002 - npm run dev -- -p 3002  
echo 3) Port 5000 - npm run dev -- -p 5000
echo 4) Port 8080 - npm run dev -- -p 8080
echo 5) Port 9000 - npm run dev -- -p 9000
echo 6) Custom port - Enter your own
echo.
set /p choice="Enter your choice (1-6): "

cd /d "c:\Users\maddili ramana\Desktop\classroom helper CSI\doubttree-web"

if "%choice%"=="1" (
    echo 🚀 Starting on port 3001...
    npm run dev -- -p 3001
) else if "%choice%"=="2" (
    echo 🚀 Starting on port 3002...
    npm run dev -- -p 3002
) else if "%choice%"=="3" (
    echo 🚀 Starting on port 5000...
    npm run dev -- -p 5000
) else if "%choice%"=="4" (
    echo 🚀 Starting on port 8080...
    npm run dev -- -p 8080
) else if "%choice%"=="5" (
    echo 🚀 Starting on port 9000...
    npm run dev -- -p 9000
) else if "%choice%"=="6" (
    set /p port="Enter port number: "
    echo 🚀 Starting on port %port%...
    npm run dev -- -p %port%
) else (
    echo ❌ Invalid choice!
    pause
)
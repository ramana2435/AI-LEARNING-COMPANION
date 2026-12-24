@echo off
setlocal enabledelayedexpansion
title DoubtTree Setup and Startup
color 0A

:menu
cls
echo.
echo ================================================================
echo   DOUBTTREE WEB APP - SETUP AND LAUNCH
echo ================================================================
echo.
echo   Current Status:
echo   - Frontend: Next.js React App
echo   - Backend: Next.js API Routes (same server)
echo   - URL: http://localhost:3000
echo.
echo ================================================================
echo.
echo   Choose an option:
echo.
echo   1. START DoubtTree (Quick Start)
echo   2. INSTALL Dependencies (First Time)
echo   3. TEST Connection
echo   4. OPEN Dashboard
echo   5. KILL Port 3000 (if stuck)
echo   6. EXIT
echo.
echo ================================================================
echo.
set /p choice="Enter choice (1-6): "

if "%choice%"=="1" goto start_server
if "%choice%"=="2" goto install_deps
if "%choice%"=="3" goto test_connection
if "%choice%"=="4" goto open_dashboard
if "%choice%"=="5" goto kill_port
if "%choice%"=="6" exit

echo Invalid choice!
timeout /t 2 >nul
goto menu

:start_server
cls
echo.
echo ================================================================
echo   STARTING DOUBTTREE WEB APP
echo ================================================================
echo.

cd /d "c:\Users\maddili ramana\Desktop\classroom helper CSI\doubttree-web"

:: Check Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found!
    echo Install from: https://nodejs.org/
    pause
    goto menu
)

:: Check dependencies
if not exist "node_modules" (
    echo Dependencies not installed!
    choice /C YN /M "Install now"
    if errorlevel 2 goto menu
    if errorlevel 1 call npm install
)

:: Kill port 3000 if in use
echo Checking port 3000...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":3000" ^| find "LISTENING"') do (
    echo Killing process on port 3000...
    taskkill /F /PID %%a >nul 2>&1
    timeout /t 2 >nul
)

echo.
echo ================================================================
echo   SERVER STARTING
echo ================================================================
echo.
echo Starting on http://localhost:3000
echo.
echo KEEP THIS WINDOW OPEN!
echo.
echo Once you see "Ready on http://localhost:3000":
echo - Click "Open DoubtTree App" button in extension
echo - Or visit http://localhost:3000 in browser
echo.
echo Press Ctrl+C to stop server
echo.
echo ================================================================
echo.

start "" "DOUBTTREE_DASHBOARD.html"

call npm run dev

pause
goto menu

:install_deps
cls
echo.
echo ================================================================
echo   INSTALLING DEPENDENCIES
echo ================================================================
echo.

cd /d "c:\Users\maddili ramana\Desktop\classroom helper CSI\doubttree-web"

echo This will install all required packages.
echo This may take 2-5 minutes.
echo.
pause

call npm install

if errorlevel 1 (
    echo.
    echo ERROR: Installation failed!
    echo.
    echo Try:
    echo 1. Check internet connection
    echo 2. Run as Administrator
    echo 3. Delete node_modules folder and try again
    echo.
) else (
    echo.
    echo SUCCESS: Dependencies installed!
    echo.
    echo You can now start the server (Option 1)
    echo.
)

pause
goto menu

:test_connection
cls
echo.
echo ================================================================
echo   TESTING CONNECTION
echo ================================================================
echo.

echo Opening connection dashboard...
start "" "DOUBTTREE_DASHBOARD.html"

echo.
echo Dashboard opened in browser!
echo Check the status there.
echo.
pause
goto menu

:open_dashboard
cls
echo.
echo ================================================================
echo   OPENING DASHBOARD
echo ================================================================
echo.

start "" "DOUBTTREE_DASHBOARD.html"

echo Dashboard opened!
pause
goto menu

:kill_port
cls
echo.
echo ================================================================
echo   KILLING PROCESS ON PORT 3000
echo ================================================================
echo.

for /f "tokens=5" %%a in ('netstat -aon ^| find ":3000" ^| find "LISTENING"') do (
    echo Found process: %%a
    taskkill /F /PID %%a
    echo Process killed!
)

echo.
echo Port 3000 is now free.
echo.
pause
goto menu

@echo off
title Starting DoubtTree Web App
color 0A

echo.
echo ================================================================
echo   DOUBTTREE WEB APP - COMPLETE STARTUP
echo ================================================================
echo.
echo This script will:
echo   1. Check if Node.js is installed
echo   2. Check if dependencies are installed
echo   3. Kill any process using port 3000
echo   4. Start the Next.js server (frontend + backend)
echo.
echo ================================================================
echo.

:: Step 1: Check Node.js
echo [1/5] Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo ERROR: Node.js is not installed!
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo Download the LTS version.
    echo.
    pause
    exit /b 1
)
node --version
echo     OK - Node.js is installed
echo.

:: Step 2: Navigate to project directory
echo [2/5] Navigating to doubttree-web folder...
cd /d "c:\Users\maddili ramana\Desktop\classroom helper CSI\doubttree-web"
if errorlevel 1 (
    echo ERROR: Could not find doubttree-web folder!
    pause
    exit /b 1
)
echo     OK - In doubttree-web folder
echo.

:: Step 3: Check dependencies
echo [3/5] Checking dependencies...
if not exist "node_modules" (
    echo     Installing dependencies (this takes 2-3 minutes)...
    call npm install
    if errorlevel 1 (
        echo ERROR: Failed to install dependencies!
        pause
        exit /b 1
    )
) else (
    echo     OK - Dependencies already installed
)
echo.

:: Step 4: Kill any process using port 3000
echo [4/5] Checking port 3000...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":3000" ^| find "LISTENING"') do (
    echo     Port 3000 is in use by PID %%a
    echo     Killing process...
    taskkill /F /PID %%a >nul 2>&1
    timeout /t 1 >nul
)
echo     OK - Port 3000 is available
echo.

:: Step 5: Start the server
echo [5/5] Starting DoubtTree Web App...
echo.
echo ================================================================
echo   SERVER STARTING
echo ================================================================
echo.
echo The server will run on: http://localhost:3000
echo.
echo IMPORTANT:
echo   - KEEP THIS WINDOW OPEN while using DoubtTree
echo   - Wait for "Ready on http://localhost:3000" message
echo   - Then you can click the button in your extension
echo.
echo To stop the server: Press Ctrl+C
echo.
echo ================================================================
echo.

:: Start Next.js dev server
call npm run dev

:: If server stops
echo.
echo ================================================================
echo   SERVER STOPPED
echo ================================================================
echo.
pause

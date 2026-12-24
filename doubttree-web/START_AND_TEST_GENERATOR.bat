@echo off
echo ========================================
echo   Educational Generator - Quick Start
echo ========================================
echo.
echo This will:
echo 1. Start the DoubtTree web application
echo 2. Open testing guide
echo 3. Open the generator in your browser
echo.
pause

echo.
echo Starting development server...
echo.

cd /d "%~dp0"

echo Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo.
echo Opening test guide...
start TEST_EDUCATIONAL_GENERATOR.md

echo.
echo Starting Next.js development server...
echo Press Ctrl+C to stop the server
echo.

timeout /t 3 >nul

start /B npm run dev

echo.
echo Waiting for server to start...
timeout /t 10 >nul

echo.
echo Opening browser...
start http://localhost:3000

echo.
echo ========================================
echo Server is running!
echo ========================================
echo.
echo Navigate to: Multilingual Education → Content Generator
echo.
echo Press Ctrl+C to stop the server
echo.

:: Keep window open to show server logs
cmd /k

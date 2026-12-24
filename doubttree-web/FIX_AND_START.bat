@echo off
cls
echo ========================================
echo  DOUBTTREE AI - FIX AND START
echo ========================================
echo.
echo Checking and fixing common issues...
echo.

cd /d "%~dp0"

REM Kill any existing dev servers
echo Stopping any running servers...
taskkill /F /IM node.exe >nul 2>&1

REM Clear Next.js cache
echo Clearing cache...
if exist .next\cache rmdir /s /q .next\cache >nul 2>&1

echo.
echo Starting DoubtTree AI...
echo.

REM Start the server
start "DoubtTree Dev Server" cmd /k "npm run dev"

echo.
echo Waiting for server to start (15 seconds)...
timeout /t 15 /nobreak >nul

echo.
echo Opening DoubtTree AI in browser...
start http://localhost:3000

echo.
echo ========================================
echo  DOUBTTREE AI LAUNCHED!
echo ========================================
echo.
echo 🌐 URL: http://localhost:3000
echo.
echo If you see errors:
echo   1. Check the dev server window
echo   2. Look for syntax errors
echo   3. Wait for compilation to finish
echo.
echo Server is running in a separate window.
echo You can close this window safely.
echo.
pause

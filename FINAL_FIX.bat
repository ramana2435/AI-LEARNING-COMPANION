@echo off
cls
echo ==========================================
echo   FINAL FIX - Starting DoubtTree
echo ==========================================
echo.

echo Killing ALL Node and Next.js processes...
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM next.exe >nul 2>&1
timeout /t 5 /nobreak >nul

echo Clearing ports 3000, 3001, 3002...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000') do taskkill /F /PID %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3001') do taskkill /F /PID %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3002') do taskkill /F /PID %%a >nul 2>&1
timeout /t 3 /nobreak >nul

echo Clearing build cache...
cd doubttree-web
if exist ".next" (
    echo Removing .next folder...
    rmdir /s /q ".next"
)

echo.
echo ==========================================
echo Starting fresh server on port 3000...
echo ==========================================
echo.
echo This will take 60-90 seconds.
echo.
echo What you'll see:
echo   1. "Starting..."
echo   2. "Compiling /..." (lots of these)
echo   3. "Ready in X seconds" <- DONE!
echo.
echo Then open: http://localhost:3000
echo ==========================================
echo.

npm run dev

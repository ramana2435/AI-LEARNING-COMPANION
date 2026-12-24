@echo off
cls
echo ========================================
echo   Starting DoubtTree (Clean Start)
echo ========================================
echo.
echo This will:
echo 1. Kill any process on port 3000 and 3001
echo 2. Clear Next.js build cache
echo 3. Start the server fresh
echo.
echo Press any key to continue...
pause > nul

echo.
echo Step 1: Killing processes on ports 3000 and 3001...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000') do taskkill /F /PID %%a 2>nul
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3001') do taskkill /F /PID %%a 2>nul
echo Done!

echo.
echo Step 2: Navigating to doubttree-web folder...
cd doubttree-web
echo Done!

echo.
echo Step 3: Starting Next.js server...
echo This will take 30-60 seconds for first compile...
echo.
echo ========================================
echo  SERVER STARTING - PLEASE WAIT
echo ========================================
echo.
echo You will see:
echo  - Compiling messages (normal)
echo  - "Ready in X seconds" (server is ready!)
echo.
echo Then open: http://localhost:3001
echo ========================================
echo.

npm run dev

pause

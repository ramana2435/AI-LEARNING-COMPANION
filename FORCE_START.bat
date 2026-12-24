@echo off
cls
echo ==========================================
echo   FIXING AND STARTING DOUBTTREE
echo ==========================================
echo.
echo Step 1: Killing all Node processes...
taskkill /F /IM node.exe 2>nul
timeout /t 3 /nobreak >nul
echo Done!

echo.
echo Step 2: Clearing corrupted build cache...
cd doubttree-web
if exist ".next" rmdir /s /q ".next" 2>nul
echo Done!

echo.
echo Step 3: Starting server (this will take 60-90 seconds)...
echo ==========================================
echo.
echo The server will compile everything fresh.
echo You will see lots of "Compiling..." messages.
echo.
echo When you see: "Ready in X seconds"
echo Then open: http://localhost:3000
echo ==========================================
echo.

npm run dev

pause

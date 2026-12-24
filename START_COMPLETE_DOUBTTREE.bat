@echo off
cls
echo ========================================
echo   DoubtTree Complete System Startup
echo ========================================
echo.
echo Starting BOTH Frontend AND Backend...
echo (Next.js runs them together)
echo.
echo ----------------------------------------

cd "doubttree-web"

echo Checking dependencies...
if not exist "node_modules" (
    echo Installing dependencies for the first time...
    call npm install
)

echo.
echo ========================================
echo   Starting DoubtTree on Port 3000
echo ========================================
echo.
echo Frontend: http://localhost:3000
echo Backend API: http://localhost:3000/api
echo Chat API: http://localhost:3000/api/chat
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

call npm run dev

pause

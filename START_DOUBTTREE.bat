@echo off
title DoubtTree Web App Server
color 0A

echo.
echo ================================================================
echo   DOUBTTREE WEB APP
echo ================================================================
echo.
echo Starting server on http://localhost:3000
echo.
echo KEEP THIS WINDOW OPEN while using the app!
echo Press Ctrl+C to stop the server.
echo.
echo ================================================================
echo.

cd "c:\Users\maddili ramana\Desktop\classroom helper CSI\doubttree-web"
call npm run dev

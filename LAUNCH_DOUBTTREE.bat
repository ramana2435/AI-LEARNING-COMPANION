@echo off
title DoubtTree Launcher
color 0B

:menu
cls
echo.
echo ================================================================
echo   DOUBTTREE WEB APP LAUNCHER
echo ================================================================
echo.
echo   What would you like to do?
echo.
echo   1. Start DoubtTree Web App
echo   2. Test Connection (Opens test page)
echo   3. Open DoubtTree in Browser
echo   4. View Setup Guide
echo   5. Exit
echo.
echo ================================================================
echo.
set /p choice="Enter your choice (1-5): "

if "%choice%"=="1" goto start_server
if "%choice%"=="2" goto test_connection
if "%choice%"=="3" goto open_browser
if "%choice%"=="4" goto view_guide
if "%choice%"=="5" goto end

echo Invalid choice! Please try again.
timeout /t 2 >nul
goto menu

:start_server
cls
echo.
echo ================================================================
echo   STARTING DOUBTTREE WEB APP
echo ================================================================
echo.
echo The web app will start on http://localhost:3000
echo.
echo KEEP THIS WINDOW OPEN while using DoubtTree!
echo.
echo When you see "Ready on http://localhost:3000", it's running!
echo Then you can click the button in the extension.
echo.
echo Press Ctrl+C to stop the server.
echo.
echo ================================================================
echo.
cd "c:\Users\maddili ramana\Desktop\classroom helper CSI\doubttree-web"
call npm run dev
pause
goto menu

:test_connection
cls
echo.
echo ================================================================
echo   OPENING CONNECTION TEST PAGE
echo ================================================================
echo.
echo This will open a test page in your default browser.
echo.
echo The page will automatically test the connection to DoubtTree
echo and show you if it's running correctly.
echo.
start "" "c:\Users\maddili ramana\Desktop\classroom helper CSI\TEST_DOUBTTREE_BUTTON.html"
echo.
echo Test page opened in your browser!
echo.
pause
goto menu

:open_browser
cls
echo.
echo ================================================================
echo   OPENING DOUBTTREE IN BROWSER
echo ================================================================
echo.
echo Make sure you started the web app first (Option 1)!
echo.
echo Opening http://localhost:3000 in your browser...
echo.
start "" "http://localhost:3000"
timeout /t 2 >nul
goto menu

:view_guide
cls
echo.
echo ================================================================
echo   SETUP GUIDE
echo ================================================================
echo.
type "c:\Users\maddili ramana\Desktop\classroom helper CSI\DOUBTTREE_SETUP_GUIDE.md"
echo.
echo.
pause
goto menu

:end
cls
echo.
echo ================================================================
echo   Thank you for using DoubtTree!
echo ================================================================
echo.
echo If the web app is still running, press Ctrl+C to stop it.
echo.
timeout /t 3 >nul
exit

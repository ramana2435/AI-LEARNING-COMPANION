@echo off
color 0A
echo ============================================
echo   🔍 DOUBTTREE INTEGRATION VERIFICATION
echo ============================================
echo.

echo 🔍 Checking Web App Status...
curl -s http://localhost:3000 >nul 2>&1
if %errorlevel%==0 (
    echo ✅ Web App: RUNNING at localhost:3000
) else (
    echo ❌ Web App: NOT RUNNING
    echo    Starting web app...
    cd /d "%~dp0doubttree-web"
    start /min cmd /c "npm run dev"
    echo    ⏳ Please wait 30 seconds for startup...
    timeout /t 5 /nobreak >nul
    echo ✅ Web App: STARTING (will be ready shortly)
)

echo.
echo 🔍 Checking Extension Files...
if exist "content.js" (
    echo ✅ Extension: content.js found
) else (
    echo ❌ Extension: content.js missing
)

if exist "sidebar.js" (
    echo ✅ Extension: sidebar.js found  
) else (
    echo ❌ Extension: sidebar.js missing
)

if exist "manifest.json" (
    echo ✅ Extension: manifest.json found
) else (
    echo ❌ Extension: manifest.json missing
)

echo.
echo 🔍 Checking Test Files...
if exist "FINAL_INTEGRATION_TEST.html" (
    echo ✅ Test File: FINAL_INTEGRATION_TEST.html found
) else (
    echo ❌ Test File: Missing test file
)

echo.
echo ============================================
echo   📋 VERIFICATION COMPLETE
echo ============================================
echo.
echo ✅ READY TO TEST:
echo.
echo 1️⃣ Reload Extension:
echo    👉 Open: chrome://extensions/
echo    👉 Find: ClassRoom Helper  
echo    👉 Click: RELOAD button
echo.
echo 2️⃣ Test Integration:
echo    👉 Open: FINAL_INTEGRATION_TEST.html
echo    👉 Action: Highlight any colored text
echo    👉 Expect: DoubtTree popup in sidebar
echo.
echo 3️⃣ Verify Web App:
echo    👉 Click: "🚀 Open in DoubtTree"
echo    👉 Expect: localhost:3000 opens
echo    👉 Check: Topic hierarchy created
echo.
echo 🎊 SUCCESS CRITERIA:
echo    ✅ Text selection → Popup appears
echo    ✅ Popup → Web app opens
echo    ✅ Topics → Independent AI workspaces
echo.
echo Press any key to start verification testing...
pause >nul
echo.
echo 🌐 Opening Chrome Extensions...
start chrome://extensions/
echo ✅ Extensions page opened
echo.
echo 📊 Opening Integration Test...
timeout /t 2 /nobreak >nul
start "" "%~dp0FINAL_INTEGRATION_TEST.html"
echo ✅ Test page opened
echo.
echo ============================================
echo   🎯 FOLLOW THE TEST INSTRUCTIONS
echo ============================================
echo.
echo 📋 STEP-BY-STEP:
echo    1. In Extensions tab: Find ClassRoom Helper → RELOAD
echo    2. In Test tab: Look for violet button (bottom-right)
echo    3. Highlight any colored text on test page
echo    4. DoubtTree popup should appear in sidebar
echo    5. Fill topic name → Click "Open in DoubtTree"
echo    6. Web app should open with structured topics
echo.
echo 🌳 If all steps work: INTEGRATION SUCCESSFUL!
echo.
pause
@echo off
color 0A
title DoubtTree Popup Debug
echo ============================================
echo   🔍 DOUBTTREE POPUP DEBUG MODE
echo ============================================
echo.
echo This will help us fix the popup issue step by step.
echo.
echo 📋 DEBUG STEPS:
echo   1. Start web app
echo   2. Open debug test page  
echo   3. Reload extension
echo   4. Test text selection with detailed logging
echo.
pause

echo 🌐 Starting web app (if not already running)...
cd /d "%~dp0doubttree-web" 2>nul
if not exist "package.json" (
    echo ❌ DoubtTree web app folder not found
    cd /d "%~dp0"
) else (
    start /min cmd /c "npm run dev"
    echo ✅ Web app starting...
)

echo.
echo 🔧 Opening extension management...
start chrome://extensions/
echo ✅ Chrome extensions opened

echo.
echo 📊 Opening debug test page...
start "" "%~dp0debug-simple-test.html"
echo ✅ Debug test page opened

echo.
echo ============================================
echo   📋 FOLLOW THESE STEPS EXACTLY:
echo ============================================
echo.
echo 1️⃣ IN CHROME EXTENSIONS TAB:
echo    • Find "ClassRoom Helper" extension
echo    • Click "RELOAD" button (🔄)
echo    • Wait for reload to complete
echo.
echo 2️⃣ IN DEBUG TEST TAB:
echo    • Press F12 to open Console
echo    • Look for violet button (bottom-right)
echo    • If no button: Extension not loaded
echo.
echo 3️⃣ TEST TEXT SELECTION:
echo    • Highlight text: "machine learning algorithms"
echo    • Watch console for detailed logs
echo    • Look for messages starting with "ClassRoom Helper:"
echo.
echo 4️⃣ EXPECTED CONSOLE OUTPUT:
echo    • ClassRoom Helper: handlePageTextSelection called
echo    • ClassRoom Helper: Selected text: machine learning algorithms
echo    • ClassRoom Helper: ✅ Selection meets criteria
echo    • ClassRoom Helper: Calling showDoubtTreePopupFromPage
echo    • ClassRoom Helper: ✅ Message sent successfully to sidebar iframe
echo.
echo 5️⃣ CHECK SIDEBAR:
echo    • Extension sidebar should open automatically
echo    • Look for DoubtTree popup inside sidebar
echo    • Should show selected text and topic fields
echo.
echo ❗ IMPORTANT DEBUG INFO:
echo    • If NO console messages: Extension not working
echo    • If messages stop at "Calling showDoubtTreePopup": Communication issue  
echo    • If all messages appear but no popup: Sidebar issue
echo.
echo 🔍 COMMON ISSUES & SOLUTIONS:
echo    • No violet button → Reload extension
echo    • No console messages → Extension not loaded properly
echo    • Messages stop early → iframe communication failed
echo    • Sidebar opens but no popup → Check sidebar console (harder to access)
echo.
pause
echo.
echo 💡 If popup still doesn't appear, we'll create a manual trigger next!
pause
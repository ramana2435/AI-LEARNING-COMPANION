@echo off
color 0E
title Fix DoubtTree Popup Issue
echo ============================================
echo   🔧 FIXING DOUBTTREE POPUP ISSUE
echo ============================================
echo.
echo ❌ CURRENT ISSUE: DoubtTree popup not appearing when highlighting text
echo.
echo 🔍 DIAGNOSIS STEPS:
echo   1. Test text selection functionality
echo   2. Check extension communication
echo   3. Verify popup elements exist
echo   4. Test manual triggers
echo.
echo Press any key to start comprehensive fix...
pause >nul

echo.
echo 🔄 Step 1: Opening Chrome Extensions for reload...
start chrome://extensions/
echo ✅ Extensions page opened

echo.
echo 📊 Step 2: Opening text selection test page...
start "" "%~dp0test-text-selection.html"
echo ✅ Test page opened

echo.
echo ⏳ Waiting for pages to load...
timeout /t 3 /nobreak >nul

echo.
echo ============================================
echo   📋 CRITICAL DEBUGGING STEPS:
echo ============================================
echo.
echo 1️⃣ RELOAD EXTENSION (ESSENTIAL):
echo    👉 In Chrome Extensions tab
echo    👉 Find "ClassRoom Helper"
echo    👉 Click "RELOAD" button (🔄)
echo    👉 This loads the syntax-fixed code
echo.
echo 2️⃣ TEST WITH DEBUGGING PAGE:
echo    👉 Go to the test page that opened
echo    👉 Press F12 to open Console
echo    👉 Look for green "Extension detected" message
echo.
echo 3️⃣ TEST TEXT SELECTION:
echo    👉 Highlight any yellow text on test page
echo    👉 Watch debug log in real-time
echo    👉 Should see: "Selection meets all criteria"
echo.
echo 4️⃣ CHECK EXPECTED FLOW:
echo    👉 Text selected → Console logs appear
echo    👉 Sidebar opens automatically  
echo    👉 DoubtTree popup appears in sidebar
echo.
echo ============================================
echo   🎯 WHAT TO LOOK FOR:
echo ============================================
echo.
echo ✅ GOOD SIGNS:
echo    • "Extension detected - button and iframe found"
echo    • "Text selected: [your text] (X chars)"
echo    • "Selection meets all criteria"
echo    • "SUCCESS: Sidebar opened automatically!"
echo.
echo ❌ BAD SIGNS:
echo    • "Extension NOT detected"
echo    • "Text too short" or "Single word"
echo    • "Sidebar did not open"
echo    • Any red JavaScript errors in console
echo.
echo 💡 COMMON ISSUES & SOLUTIONS:
echo    • Extension not detected → Reload extension
echo    • No console logs → Extension not working
echo    • Logs stop at "Selection meets criteria" → Communication issue
echo    • Sidebar opens but no popup → Popup element issue
echo.
pause
echo.
echo 🔍 If popup still doesn't appear, check these additional items:
echo.
echo 📋 ADVANCED DEBUGGING:
echo    1. In Console, type: document.getElementById('doubttree-popup')
echo       Should return: div element (not null)
echo.
echo    2. In Console, type: window.classroomHelperDebug.getState()
echo       Should show: extension state information
echo.
echo    3. Try manual trigger in Console:
echo       document.getElementById('classroom-helper-sidebar-iframe').contentWindow.postMessage({action:'showDoubtTreePopup',selectedText:'test',source:'manual'}, '*')
echo.
echo 🎊 SUCCESS CRITERIA:
echo    • Extension loads without errors
echo    • Text selection triggers console logs  
echo    • Sidebar opens when text is selected
echo    • DoubtTree popup appears in sidebar with selected text
echo.
pause
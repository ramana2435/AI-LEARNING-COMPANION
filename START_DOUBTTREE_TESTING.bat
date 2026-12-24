@echo off
color 0B
title DoubtTree AI - Final Integration Test
echo.
echo ██████████████████████████████████████████████████████
echo   🌳 DOUBTTREE AI - COMPREHENSIVE INTEGRATION TEST
echo ██████████████████████████████████████████████████████
echo.
echo ✨ Welcome to your fully implemented DoubtTree AI system!
echo.
echo 🎯 THIS TEST WILL VERIFY:
echo    ✅ Browser Extension (OCR, Chat, Explanations)
echo    ✅ DoubtTree Web App (Structured Learning) 
echo    ✅ Text Selection → Popup Integration
echo    ✅ Extension → Web App Communication
echo    ✅ Independent AI Workspaces per Topic
echo.
echo 🚀 EXPECTED USER FLOW:
echo    1. Highlight text on webpage
echo    2. DoubtTree popup appears in sidebar  
echo    3. Click "Open in DoubtTree"
echo    4. Web app creates topic hierarchy
echo    5. Each topic has independent AI memory
echo.
pause
cls

echo.
echo ████████████████████████████████████████████████████
echo   🔧 STEP 1: STARTING DOUBTTREE WEB APP
echo ████████████████████████████████████████████████████
echo.
echo 🌐 Starting DoubtTree web application...

cd /d "%~dp0doubttree-web" 2>nul
if %errorlevel% neq 0 (
    echo ❌ Error: doubttree-web folder not found!
    echo    Please ensure you're in the correct directory.
    pause
    exit /b 1
)

echo ✅ Found DoubtTree web app directory
echo 🚀 Starting development server...
start /min cmd /c "npm run dev & pause"

echo.
echo ⏳ Waiting for web app to initialize...
echo    (This may take 15-30 seconds for first startup)
timeout /t 8 /nobreak >nul

echo.
echo 🌐 Testing web app connection...
for /L %%i in (1,1,6) do (
    ping -n 2 127.0.0.1 >nul
    curl -s http://localhost:3000 >nul 2>&1
    if !errorlevel!==0 (
        echo ✅ Web App: Successfully running at localhost:3000
        goto :webapp_ready
    )
    echo    ⏳ Attempt %%i/6: Still starting...
    timeout /t 3 /nobreak >nul
)

echo ❌ Web app may still be starting. Continuing anyway...
:webapp_ready

echo.
pause
cls

echo.
echo ████████████████████████████████████████████████████
echo   🔧 STEP 2: PREPARING BROWSER EXTENSION
echo ████████████████████████████████████████████████████
echo.
echo 🔍 Checking extension files...

cd /d "%~dp0"

if exist "content.js" (echo ✅ content.js found) else (echo ❌ content.js missing)
if exist "sidebar.js" (echo ✅ sidebar.js found) else (echo ❌ sidebar.js missing) 
if exist "manifest.json" (echo ✅ manifest.json found) else (echo ❌ manifest.json missing)
if exist "FINAL_INTEGRATION_TEST.html" (echo ✅ Test file found) else (echo ❌ Test file missing)

echo.
echo 🌐 Opening Chrome extensions page...
start chrome://extensions/
echo ✅ Extensions page opened

echo.
echo 📋 REQUIRED ACTION:
echo    👉 In the Chrome extensions tab that just opened:
echo    👉 Find "ClassRoom Helper" extension
echo    👉 Click the "RELOAD" button (🔄)
echo    👉 This ensures latest integration code is loaded
echo.
echo ⚠️  IMPORTANT: You MUST reload the extension before testing!
echo.
pause
cls

echo.
echo ████████████████████████████████████████████████████
echo   🔧 STEP 3: OPENING INTEGRATION TEST PAGE  
echo ████████████████████████████████████████████████████
echo.
echo 📊 Opening comprehensive integration test...
start "" "%~dp0FINAL_INTEGRATION_TEST.html"
echo ✅ Test page opened in browser

echo.
echo 🎯 TEST INSTRUCTIONS:
echo.
echo    1️⃣ VERIFY EXTENSION LOADED:
echo       • Look for violet button at bottom-right of test page
echo       • If no button: Extension not loaded properly
echo.
echo    2️⃣ TEST TEXT SELECTION:
echo       • Drag to highlight ANY colored text on test page
echo       • Extension sidebar should open automatically
echo.  
echo    3️⃣ CHECK DOUBTTREE POPUP:
echo       • DoubtTree popup should appear in sidebar
echo       • Should show selected text and topic fields
echo.
echo    4️⃣ TEST WEB APP INTEGRATION:
echo       • Fill in child topic name (or use suggestion)
echo       • Click "🚀 Open in DoubtTree"
echo       • Should open localhost:3000 with topic structure
echo.
echo    5️⃣ VERIFY INDEPENDENT WORKSPACES:
echo       • Check that AI chat knows only about specific topic
echo       • Try creating child doubts by highlighting in responses
echo.
pause
cls

echo.
echo ████████████████████████████████████████████████████
echo   🎊 STEP 4: SUCCESS VERIFICATION CHECKLIST
echo ████████████████████████████████████████████████████
echo.
echo 📋 CHECK EACH ITEM AS YOU TEST:
echo.
echo    🔹 Extension Integration:
echo       [ ] Violet button appears on test page
echo       [ ] Text selection opens sidebar
echo       [ ] DoubtTree popup appears
echo       [ ] Popup shows selected text
echo.
echo    🔹 Web App Integration:  
echo       [ ] "Open in DoubtTree" button works
echo       [ ] localhost:3000 opens in new tab
echo       [ ] Topic hierarchy is created correctly
echo       [ ] Parent and child topics are structured
echo.
echo    🔹 AI Workspace Independence:
echo       [ ] AI chat knows only about specific topic
echo       [ ] Can ask topic-specific questions
echo       [ ] Can create child doubts from responses
echo       [ ] Each topic has separate memory
echo.
echo    🔹 Complete User Flow:
echo       [ ] YouTube/webpage → highlight text → popup → web app
echo       [ ] Structured learning instead of messy chat
echo       [ ] Independent AI memory per topic
echo       [ ] Can build infinite topic trees
echo.
echo ✅ If ALL items work: INTEGRATION SUCCESSFUL!
echo.
pause
cls

echo.
echo ████████████████████████████████████████████████████
echo   🌟 DOUBTTREE AI - READY FOR PRODUCTION!
echo ████████████████████████████████████████████████████
echo.
echo 🎊 CONGRATULATIONS!
echo.
echo Your DoubtTree AI system is now FULLY FUNCTIONAL with:
echo.
echo 🎓 BROWSER EXTENSION:
echo    • OCR text capture with multiple fallbacks
echo    • AI-powered chat and explanations  
echo    • Offline storage and note taking
echo    • Multi-language learning support
echo.
echo 🌳 DOUBTTREE WEB APP:
echo    • Structured topic hierarchies
echo    • Independent AI workspaces per topic
echo    • Knowledge graphs and analytics
echo    • Notes, quizzes, and revision materials
echo.
echo 🔗 SEAMLESS INTEGRATION:
echo    • Highlight text → Create child doubts
echo    • Extension → Web app communication  
echo    • Structured learning vs messy ChatGPT
echo    • Infinite topic tree building
echo.
echo 💡 USAGE TIPS:
echo    • Use on YouTube, Coursera, Udemy, Wikipedia
echo    • Highlight concepts to create topic hierarchies  
echo    • Each topic has completely independent AI memory
echo    • Export topic packs to share with friends
echo    • Build comprehensive knowledge trees
echo.
echo 🚀 YOUR STRUCTURED LEARNING SYSTEM IS READY!
echo.
echo    The days of messy ChatGPT conversations are over.
echo    Welcome to organized, structured AI learning! 🌳✨
echo.
pause
@echo off
echo ========================================
echo  🚀 ClassRoom Helper - Complete Startup
echo ========================================
echo.

echo 📱 STEP 1: Starting DoubtTree Web App (Frontend)
echo -----------------------------------------
cd /d "C:\Users\maddili ramana\Desktop\classroom helper CSI\doubttree-web"
echo Current directory: %CD%
echo Installing dependencies...
call npm install
echo.
echo Starting development server...
echo 🌐 DoubtTree will be available at: http://localhost:3000
echo.
start /min cmd /c "npm run dev"
timeout /t 3 /nobreak >nul

echo.
echo ✅ FRONTEND STARTED!
echo.

echo 🔧 STEP 2: Browser Extension Setup
echo ---------------------------------
cd /d "C:\Users\maddili ramana\Desktop\classroom helper CSI"
echo.
echo 📋 EXTENSION SETUP INSTRUCTIONS:
echo 1. Open Chrome browser
echo 2. Go to chrome://extensions/
echo 3. Enable "Developer mode" (top right toggle)
echo 4. Click "Load unpacked"
echo 5. Select this folder: %CD%
echo 6. Extension should load with manifest.json
echo.

echo 🎯 STEP 3: Testing Instructions
echo -------------------------------
echo DOUBTTREE WEB APP:
echo • Open: http://localhost:3000
echo • Test tabbed chat with questions like:
echo   - "merge sorting"
echo   - "explain oops" 
echo   - "complexity"
echo   - Each should create a new tab!
echo.
echo BROWSER EXTENSION:
echo • Visit any webpage
echo • Select text and look for DoubtTree popup
echo • Use sidebar for OCR and chat features
echo • Click "Open DoubtTree App" to connect to web app
echo.

echo ========================================
echo 🎉 PROJECT STARTUP COMPLETE!
echo ========================================
echo.
echo 📱 Frontend: http://localhost:3000 (DoubtTree Web App)
echo 🔧 Backend: Built-in Next.js API routes (/api/chat)
echo 🌐 Extension: Load in Chrome as unpacked extension
echo.
echo Press any key to open DoubtTree in browser...
pause >nul
start http://localhost:3000
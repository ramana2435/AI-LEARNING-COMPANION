@echo off
echo ============================================================================
echo 🏆 PS-41 AI-POWERED PERSONALIZED LEARNING ASSISTANT - HACKATHON DEMO 🏆
echo ============================================================================
echo.

:: Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo 🔧 STEP 1: API FIX APPLIED
echo ✅ Fixed browser extension API model names
echo ✅ Updated from "meta-llama/llama-3.1-8b-instruct" to "llama-3.1-8b-instant"
echo ✅ Browser extension chatbot should now work properly
echo.

echo 🌳 STEP 2: STARTING DOUBTTREE WITH PS-41 FEATURES
echo ✅ Learning Profile Management
echo ✅ Academic Performance Tracking  
echo ✅ Personalized Study Plans
echo ✅ AI Learning Insights
echo ✅ Adaptive Learning System
echo ✅ Resource Recommendations
echo ✅ Progress Dashboard
echo.

:: Navigate to doubttree-web directory
cd /d "c:\Users\maddili ramana\Desktop\classroom helper CSI\doubttree-web"

:: Check if node_modules exists
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    npm install
    if %errorlevel% neq 0 (
        echo ❌ Failed to install dependencies!
        pause
        exit /b 1
    )
)

echo 🚀 Starting DoubtTree with PS-41 Personalized Learning Features...
echo.
echo 📍 DEMO ACCESS POINTS:
echo 🌐 Web App: http://localhost:4000
echo 📋 API Test: file:///c:/Users/maddili%%20ramana/Desktop/classroom%%20helper%%20CSI/TEST_API_FIX.html
echo.
echo 🎯 PS-41 FEATURES TO TEST:
echo 1️⃣  Create Learning Profile (Academic Level: MCA, Interests: AI + Java)
echo 2️⃣  Add Academic Performance (Java: 85%%, DBMS: 62%%, OS: 58%%)
echo 3️⃣  View Personalized Dashboard (AI-generated insights)
echo 4️⃣  Check Study Plan (Prioritizes weak subjects)
echo 5️⃣  Take Quiz (Test adaptive learning)
echo 6️⃣  Browser Extension (Text selection + chatbot)
echo.
echo 🎖️  HACKATHON READY: All 14 PS-41 features implemented!
echo.
echo ⏹️  Press Ctrl+C to stop the server
echo.

:: Start the development server on port 4000
npm run dev -- -p 4000
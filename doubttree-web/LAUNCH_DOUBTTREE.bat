@echo off
cls
echo ========================================
echo  LAUNCHING DOUBTTREE AI APPLICATION
echo ========================================
echo.
echo Starting DoubtTree AI...
echo.

cd /d "%~dp0"

REM Check if server is already running
curl -s http://localhost:3000 >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✅ Server is already running!
    echo.
    echo Opening DoubtTree AI in your browser...
    timeout /t 2 /nobreak >nul
    start http://localhost:3000
    echo.
    echo ========================================
    echo  DOUBTTREE AI IS READY!
    echo ========================================
    echo.
    echo 🌐 Application URL: http://localhost:3000
    echo.
    echo Available Features:
    echo   • Board ^& Chat - Organize learning topics
    echo   • Notes ^& Flashcards - Study materials
    echo   • Quizzes - Test your knowledge
    echo   • Knowledge Graph - Visual connections
    echo   • Content Generator - AI educational content
    echo   • Curriculum Manager - Learning paths
    echo   • Quality Evaluation - Content assessment
    echo.
    echo Press Ctrl+C in the server window to stop
    echo.
    pause
    exit
)

echo Server not running. Starting now...
echo.

REM Start the dev server
start "DoubtTree Dev Server" cmd /k "npm run dev"

echo Waiting for server to start...
timeout /t 10 /nobreak >nul

echo.
echo Checking server status...
timeout /t 5 /nobreak >nul

REM Try to open browser
start http://localhost:3000

echo.
echo ========================================
echo  DOUBTTREE AI LAUNCHED!
echo ========================================
echo.
echo 🌐 Application URL: http://localhost:3000
echo.
echo If browser didn't open, manually visit:
echo http://localhost:3000
echo.
echo Available Features:
echo.
echo 📚 CORE LEARNING:
echo   • Board ^& Chat - Organize learning topics
echo   • Notes ^& Flashcards - Study materials  
echo   • Quizzes - Test your knowledge
echo   • Knowledge Graph - Visual connections
echo   • Analytics - Track progress
echo.
echo 🌍 MULTILINGUAL EDUCATION (NEW):
echo   • Content Generator - AI educational content
echo     * 6 languages supported
echo     * 3 learner levels
echo     * 5 content formats
echo     * Technical term preservation
echo.
echo   • Curriculum Manager - Learning paths
echo     * Subject → Unit → Topic hierarchy
echo     * Learning objectives
echo     * Multilingual glossary
echo.
echo   • Quality Evaluation - Content assessment
echo     * 6 evaluation checks
echo     * Transparent scoring
echo     * Actionable recommendations
echo.
echo ========================================
echo  QUICK START GUIDE
echo ========================================
echo.
echo 1. TRY CONTENT GENERATOR:
echo    - Click "Content Generator" in sidebar
echo    - Paste educational content
echo    - Select language ^& level
echo    - Click "Generate Educational Content"
echo    - Click "Evaluate Content" to assess quality
echo.
echo 2. BROWSE CURRICULUM:
echo    - Click "Curriculum Manager" in sidebar
echo    - Click "Seed Demo CS Curriculum"
echo    - Explore 8 CS topics
echo    - View multilingual glossary
echo.
echo 3. CREATE STUDY MATERIALS:
echo    - Create a new topic
echo    - Add notes and flashcards
echo    - Take quizzes
echo    - Track your progress
echo.
echo ========================================
echo.
echo Server is running in separate window.
echo Press Ctrl+C in that window to stop the server.
echo.
echo This window can be closed safely.
echo.
pause

@echo off
cls
echo ========================================
echo  CURRICULUM MANAGER QUICK TEST
echo  Priority 2: PS-040 Implementation
echo ========================================
echo.
echo This script will:
echo 1. Check if dev server is running
echo 2. Open browser to Curriculum Manager
echo 3. Guide you through testing
echo.
pause

echo.
echo [Step 1] Starting dev server...
echo.

cd /d "%~dp0"

REM Check if already running
curl -s http://localhost:3000 >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✅ Server already running on http://localhost:3000
    goto :open_browser
)

echo Starting npm run dev...
start /B npm run dev

echo Waiting for server to start (30 seconds)...
timeout /t 30 /nobreak >nul

:open_browser
echo.
echo [Step 2] Opening Curriculum Manager...
echo.
start http://localhost:3000

timeout /t 2 /nobreak >nul

cls
echo ========================================
echo  CURRICULUM MANAGER TESTING GUIDE
echo ========================================
echo.
echo ✅ BROWSER SHOULD NOW BE OPEN
echo.
echo 📝 TESTING STEPS:
echo.
echo [1] SEED DEMO DATA
echo     - Click sidebar "Curriculum Manager"
echo     - Look for "Seed Demo CS Curriculum" button
echo     - Click it and wait for success message
echo     - Should show: "Demo CS curriculum seeded successfully"
echo.
echo [2] CHECK HIERARCHY VIEW
echo     - Sidebar should show "Computer Science (CS)"
echo     - Should show 3 units, 8 topics count
echo     - Click "Data Structures" to expand
echo     - Should see "Arrays and Linked Lists" topic
echo     - Should see 3 learning objectives with levels
echo     - Should show estimated hours and tags
echo.
echo [3] CHECK GLOSSARY VIEW
echo     - Click "Glossary" tab (should show count)
echo     - Search for "array"
echo     - Should show term with 5 translations
echo     - Should show preservation note
echo     - Should show code examples
echo.
echo [4] VERIFY DEMO WARNING
echo     - Yellow warning banner should be visible
echo     - Should say "This is DEMO data"
echo     - Should clarify "NOT an official curriculum"
echo.
echo [5] CHECK EXISTING FEATURES
echo     - Go to "Content Generator" in sidebar
echo     - Should still work (Priority 1)
echo     - All other features should be intact
echo.
echo ========================================
echo  EXPECTED DEMO DATA
echo ========================================
echo.
echo Subject: Computer Science (CS)
echo.
echo Unit 1: Data Structures
echo   ├─ Arrays and Linked Lists (4h, 3 obj)
echo   ├─ Stacks and Queues (3h, 3 obj)
echo   └─ Binary Search Trees (5h, 3 obj)
echo.
echo Unit 2: Algorithms  
echo   ├─ Binary Search (3h, 3 obj)
echo   ├─ Sorting Algorithms (6h, 3 obj)
echo   └─ Dynamic Programming (8h, 3 obj)
echo.
echo Unit 3: Operating Systems
echo   ├─ Process Management (7h, 3 obj)
echo   └─ Memory Management (6h, 3 obj)
echo.
echo Glossary: 8 terms x 5 languages = 40 translations
echo.
echo ========================================
echo  TROUBLESHOOTING
echo ========================================
echo.
echo ❌ "Seed button not visible"
echo    - Refresh page (F5)
echo    - Check browser console for errors
echo    - Verify IndexedDB is enabled
echo.
echo ❌ "Error seeding data"
echo    - Open browser DevTools (F12)
echo    - Check Console tab for errors
echo    - Check Application -^> IndexedDB
echo    - Clear IndexedDB and retry
echo.
echo ❌ "Curriculum Manager not in sidebar"
echo    - Verify MainLayout.tsx includes route
echo    - Verify Sidebar.tsx includes nav item
echo    - Check browser console
echo.
echo ❌ "Demo data already exists"
echo    - This is normal if already seeded
echo    - You can browse existing data
echo    - To reset: Clear IndexedDB in DevTools
echo.
echo ========================================
echo.
echo 🔍 CHECK BROWSER CONSOLE
echo    - Press F12 to open DevTools
echo    - Look for console messages:
echo      ✅ "Seeding demo CS curriculum..."
echo      ✅ "Created CS subject: subject_..."
echo      ✅ "Created N units"
echo      ✅ "Created N topics"
echo      ✅ "Created N glossary terms"
echo.
echo ========================================
echo.
echo Press any key when testing is complete...
pause >nul

echo.
echo Testing complete! Check results above.
echo.
echo Next steps:
echo 1. Review PRIORITY_2_CURRICULUM_COMPLETE.md
echo 2. Test integration with Educational Generator
echo 3. Verify all existing features still work
echo.
pause

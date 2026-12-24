@echo off
echo ========================================
echo Setup Verification Script
echo ========================================
echo.

set ISSUES=0

echo [1/7] Checking extension files...
if exist "extension-storage.js" (
    echo [OK] extension-storage.js found
) else (
    echo [ERROR] extension-storage.js NOT found!
    set /a ISSUES+=1
)

if exist "extension-sync-manager.js" (
    echo [OK] extension-sync-manager.js found
) else (
    echo [ERROR] extension-sync-manager.js NOT found!
    set /a ISSUES+=1
)
echo.

echo [2/7] Checking modified files...
if exist "background.js" (
    echo [OK] background.js found
) else (
    echo [ERROR] background.js NOT found!
    set /a ISSUES+=1
)

if exist "manifest.json" (
    echo [OK] manifest.json found
) else (
    echo [ERROR] manifest.json NOT found!
    set /a ISSUES+=1
)

if exist "sidebar.html" (
    echo [OK] sidebar.html found
) else (
    echo [ERROR] sidebar.html NOT found!
    set /a ISSUES+=1
)

if exist "sidebar.css" (
    echo [OK] sidebar.css found
) else (
    echo [ERROR] sidebar.css NOT found!
    set /a ISSUES+=1
)

if exist "sidebar.js" (
    echo [OK] sidebar.js found
) else (
    echo [ERROR] sidebar.js NOT found!
    set /a ISSUES+=1
)
echo.

echo [3/7] Checking backend files...
if exist "doubttree-web\src\app\api\sync\topics\route.ts" (
    echo [OK] Backend API route found
) else (
    echo [ERROR] Backend API route NOT found!
    set /a ISSUES+=1
)

if exist "doubttree-web\src\app\api\sync\health\route.ts" (
    echo [OK] Health check route found
) else (
    echo [ERROR] Health check route NOT found!
    set /a ISSUES+=1
)

if exist "doubttree-web\src\lib\extension-sync.ts" (
    echo [OK] Extension sync handler found
) else (
    echo [ERROR] Extension sync handler NOT found!
    set /a ISSUES+=1
)
echo.

echo [4/7] Checking documentation files...
if exist "SYNC_IMPLEMENTATION_REPORT.md" (
    echo [OK] Implementation report found
) else (
    echo [WARNING] Implementation report NOT found
)

if exist "TEST_EXISTING_FUNCTIONALITY.md" (
    echo [OK] Existing functionality tests found
) else (
    echo [WARNING] Test plan NOT found
)

if exist "TEST_SYNC_FUNCTIONALITY.md" (
    echo [OK] Sync functionality tests found
) else (
    echo [WARNING] Test plan NOT found
)

if exist "QUICK_START_TESTING.md" (
    echo [OK] Quick start guide found
) else (
    echo [WARNING] Quick start guide NOT found
)
echo.

echo [5/7] Checking backend dependencies...
if exist "doubttree-web\node_modules" (
    echo [OK] Node modules installed
) else (
    echo [ERROR] Node modules NOT installed! Run: npm install
    set /a ISSUES+=1
)
echo.

echo [6/7] Checking if backend is running...
curl -s http://localhost:3000/api/sync/health >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Backend is running at http://localhost:3000
    echo Testing health endpoint...
    curl -s http://localhost:3000/api/sync/health
    echo.
) else (
    echo [INFO] Backend not running (this is OK)
    echo To start: cd doubttree-web ^&^& npm run dev
)
echo.

echo [7/7] Checking npm...
npm --version >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] npm is installed
) else (
    echo [ERROR] npm NOT installed!
    set /a ISSUES+=1
)
echo.

echo ========================================
echo Verification Complete
echo ========================================
if %ISSUES% equ 0 (
    echo [SUCCESS] All checks passed! Ready to test.
    echo.
    echo Next steps:
    echo 1. Run START_TEST_ENVIRONMENT.bat
    echo 2. Follow the testing instructions
) else (
    echo [WARNING] Found %ISSUES% issue(s)
    echo Please fix the issues above before testing.
)
echo.
pause

@echo off
title Testing DoubtTree Connection
color 0B

echo.
echo ================================================================
echo   DOUBTTREE CONNECTION TEST
echo ================================================================
echo.

:: Test if server is running
echo Testing connection to http://localhost:3000...
echo.

curl -s -o nul -w "%%{http_code}" http://localhost:3000 >temp_response.txt 2>nul
set /p RESPONSE=<temp_response.txt
del temp_response.txt 2>nul

if "%RESPONSE%"=="000" (
    echo [X] FAILED - DoubtTree is NOT running
    echo.
    echo The server is not responding on port 3000.
    echo.
    echo TO FIX:
    echo 1. Run START_DOUBTTREE_COMPLETE.bat
    echo 2. Wait for "Ready on http://localhost:3000"
    echo 3. Then try clicking the extension button
    echo.
) else (
    echo [OK] SUCCESS - DoubtTree is running!
    echo.
    echo HTTP Response Code: %RESPONSE%
    echo Server URL: http://localhost:3000
    echo.
    echo You can now click the "Open DoubtTree App" button in your extension.
    echo.
    
    :: Try to open browser
    choice /C YN /M "Do you want to open DoubtTree in browser now"
    if errorlevel 2 goto end
    if errorlevel 1 start http://localhost:3000
)

:end
echo.
pause

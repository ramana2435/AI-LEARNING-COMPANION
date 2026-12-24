@echo off
cls
echo ========================================
echo  FIX BOARD CONTENT NOT APPEARING
echo ========================================
echo.
echo This will fix the issue where OCR extracts
echo text but it doesn't appear in DoubtTree.
echo.
pause

powershell -ExecutionPolicy Bypass -File "%~dp0FIX_BOARD_CONTENT.ps1"

echo.
echo ========================================
echo  DONE!
echo ========================================
echo.
echo Now:
echo 1. Go to chrome://extensions/
echo 2. Click RELOAD on ClassRoom Helper
echo 3. Try OCR capture again
echo.
pause

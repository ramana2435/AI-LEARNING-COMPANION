@echo off
cls
echo ========================================
echo  QUICK BOARD CONTENT TEST
echo ========================================
echo.
echo This will test if board content works
echo WITHOUT needing OCR (bypasses rate limit)
echo.
echo Opening test page...
echo.
start chrome-extension://YOUR_EXTENSION_ID/TEST_BOARD_DIRECT.html
start TEST_BOARD_DIRECT.html
echo.
echo OR manually open: TEST_BOARD_DIRECT.html
echo.
echo In the test page:
echo  1. Click "Save Sample Text"
echo  2. Open extension sidebar
echo  3. Check if text appears in Board tab
echo.
pause

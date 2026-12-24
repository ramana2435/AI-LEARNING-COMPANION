@echo off
echo ================================================
echo  OCR SYSTEM INFORMATION
echo ================================================
echo.
echo Your extension uses TWO OCR systems:
echo.
echo ================================================
echo  1. OCR.SPACE API (Primary)
echo ================================================
echo.
echo Type: Cloud-based OCR service
echo Website: https://ocr.space
echo.
echo FREE TIER:
echo   - API Key: helloworld (shared)
echo   - Limit: 30 requests per hour
echo   - Speed: 1-5 seconds
echo   - Accuracy: 85-90%%
echo   - Internet: Required
echo.
echo CUSTOM TIER (Recommended):
echo   - API Key: Your personal key
echo   - Limit: 500 requests per day
echo   - Speed: 1-3 seconds (faster)
echo   - Accuracy: 85-90%%
echo   - Cost: FREE after registration
echo.
echo Get your key: https://ocr.space/ocrapi
echo.
echo ================================================
echo  2. TESSERACT.JS (Backup)
echo ================================================
echo.
echo Type: Local browser-based OCR
echo Source: Open-source Tesseract OCR
echo.
echo FEATURES:
echo   - Limit: UNLIMITED
echo   - Speed: 5-15 seconds (slower)
echo   - Accuracy: 70-80%%
echo   - Internet: NOT required
echo   - Privacy: All processing local
echo   - Cost: Completely FREE
echo.
echo ================================================
echo  HOW IT WORKS
echo ================================================
echo.
echo Capture Screenshot
echo        ↓
echo Try OCR.space API (Priority 1)
echo        ↓ (if rate limited or fails)
echo Try Tesseract.js (Priority 2)
echo        ↓ (if both fail)
echo Manual Text Selection (Fallback)
echo.
echo ================================================
echo  RATE LIMIT HANDLING
echo ================================================
echo.
echo OCR.space Free Tier: 30 per hour
echo   - If exceeded: Wait 1 hour
echo   - Automatic: Switches to Tesseract.js
echo   - No interruption to user
echo.
echo OCR.space Custom: 500 per day
echo   - Much higher limit
echo   - Recommended for heavy use
echo.
echo ================================================
echo  CHECK YOUR CURRENT STATUS
echo ================================================
echo.
echo Opening OCR status checker...
start "" "check-ocr-key.html"
timeout /t 2 >nul
echo.
echo This will show:
echo   ✓ OCR.space API key status
echo   ✓ Current tier (free or custom)
echo   ✓ Request limits
echo   ✓ Tesseract.js availability
echo.
echo ================================================
echo  LANGUAGE SUPPORT
echo ================================================
echo.
echo OCR.space: 24+ languages
echo   • English, Spanish, French, German
echo   • Chinese, Japanese, Korean
echo   • Arabic, Hindi, Portuguese, Russian
echo   • And more...
echo.
echo Tesseract.js: 100+ languages
echo   • All OCR.space languages
echo   • Plus: Telugu, Tamil, Bengali, Urdu
echo   • Thai, Vietnamese, and many more
echo.
echo ================================================
echo  PERFORMANCE COMPARISON
echo ================================================
echo.
echo                OCR.space    Tesseract.js
echo Speed:         1-5 sec      5-15 sec
echo Accuracy:      85-90%%      70-80%%
echo Internet:      Required     Not needed
echo Limit:         30/hr        Unlimited
echo Privacy:       Cloud        Local
echo Best For:      Production   Offline/Privacy
echo.
echo ================================================
echo  RECOMMENDATION
echo ================================================
echo.
echo Get a FREE custom OCR.space API key:
echo   1. Visit: https://ocr.space/ocrapi
echo   2. Sign up (free account)
echo   3. Copy your API key
echo   4. Paste in extension settings
echo   5. Enjoy 500 requests/day!
echo.
echo Benefits:
echo   ✓ 16x more requests (500/day vs 30/hour)
echo   ✓ Higher priority processing
echo   ✓ Personal quota (not shared)
echo   ✓ Still completely FREE
echo.
echo ================================================
echo  FILES INCLUDED IN EXTENSION
echo ================================================
echo.
echo OCR.space:
echo   background.js (API calls)
echo   ~5 KB code
echo.
echo Tesseract.js:
echo   tesseract.min.js (~300 KB)
echo   tesseract-worker.min.js (~100 KB)
echo   tesseract-core.wasm.js (~1.8 MB)
echo   Total: ~2.2 MB
echo.
echo ================================================
pause

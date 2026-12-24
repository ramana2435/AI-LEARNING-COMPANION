@echo off
cls
echo ========================================
echo  PRIORITY 3: QUICK EVALUATION TEST
echo  Content Quality and Alignment
echo ========================================
echo.
echo This script will guide you through testing
echo the content evaluation feature.
echo.
pause

echo.
echo [Step 1] Starting development server...
echo.

cd /d "%~dp0"

REM Check if server is running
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
echo [Step 2] Opening Educational Generator...
echo.
start http://localhost:3000

timeout /t 2 /nobreak >nul

cls
echo ========================================
echo  QUICK TEST GUIDE - PRIORITY 3
echo ========================================
echo.
echo ✅ BROWSER SHOULD NOW BE OPEN
echo.
echo 📝 TESTING STEPS:
echo.
echo [1] NAVIGATE TO CONTENT GENERATOR
echo     - Click "Content Generator" in sidebar
echo     - Should see input and output panels
echo.
echo [2] GENERATE SAMPLE CONTENT
echo     - Paste this content in textarea:
echo.
echo     "Binary Search is an efficient algorithm
echo      that works on sorted arrays. It has
echo      O(log n) time complexity.
echo.
echo      Code:
echo      function binarySearch(arr, target) {
echo        let left = 0, right = arr.length - 1;
echo        while (left ^<= right) {
echo          let mid = Math.floor((left + right) / 2);
echo          if (arr[mid] === target) return mid;
echo          if (arr[mid] ^< target) left = mid + 1;
echo          else right = mid - 1;
echo        }
echo        return -1;
echo      }"
echo.
echo     - Subject: Computer Science
echo     - Topic: Binary Search
echo     - Language: English
echo     - Level: Intermediate
echo     - Format: Detailed
echo     - Click "Generate Educational Content"
echo     - Wait for generation to complete
echo.
echo [3] EVALUATE THE CONTENT
echo     - Click "Evaluate Content" button (purple)
echo     - Wait for evaluation to complete
echo     - Should see evaluation results below content
echo.
echo [4] VERIFY EVALUATION RESULTS
echo     Check that you see:
echo     ☑ Overall status (Pass/Needs Review/Fail)
echo     ☑ Overall score (X/100)
echo     ☑ Score formula details (expandable)
echo     ☑ 6 individual checks:
echo        1. Learning Objective Coverage
echo        2. Technical Terminology
echo        3. Code Preservation
echo        4. Formula Preservation
echo        5. Language Consistency
echo        6. Structure Completeness
echo     ☑ Each check shows Pass/Warning/Fail badge
echo     ☑ Code block detected (should be 1/1)
echo     ☑ Formula detected (O(log n))
echo     ☑ Language detected as English
echo     ☑ Structure sections validated
echo.
echo [5] CHECK SPECIFIC RESULTS
echo     Expected for this test:
echo     - Code Preservation: Pass (1/1 block)
echo     - Formula Preservation: Pass (1/1 formula)
echo     - Language Consistency: Pass (English detected)
echo     - Structure: Pass or Warning (depends on sections)
echo     - Objective Coverage: Unable to Verify (no objectives provided)
echo     - Terminology: Unable to Verify or Pass (depends on terms)
echo.
echo [6] TEST REGENERATION
echo     - Click "Generate Educational Content" again
echo     - Evaluation results should clear
echo     - Generate new content
echo     - Click "Evaluate Content" again
echo     - Should see fresh evaluation results
echo.
echo [7] TEST DIFFERENT LANGUAGE
echo     - Change Language to Telugu
echo     - Generate content again
echo     - Evaluate
echo     - Should detect Telugu language
echo     - Code and formulas still preserved
echo.
echo ========================================
echo  EXPECTED EVALUATION OUTPUT
echo ========================================
echo.
echo Overall Status: Pass or Needs Review
echo Overall Score: 60-90/100 (varies)
echo.
echo Learning Objective Coverage:
echo   Status: Unable to Verify
echo   Reason: No objectives provided
echo.
echo Technical Terminology:
echo   Status: Unable to Verify or Pass
echo   Terms: Depends on what was extracted
echo.
echo Code Preservation:
echo   Status: Pass
echo   Result: 1/1 code blocks preserved
echo.
echo Formula Preservation:
echo   Status: Pass
echo   Result: 1/1 formulas preserved (O(log n))
echo.
echo Language Consistency:
echo   Status: Pass
echo   Target: en, Detected: en, Score: 100%%
echo.
echo Structure Completeness:
echo   Status: Pass or Warning
echo   Sections: Depends on generated content
echo.
echo ========================================
echo  TROUBLESHOOTING
echo ========================================
echo.
echo ❌ "Evaluate button not visible"
echo    - Make sure generation completed successfully
echo    - Check that content was actually generated
echo    - Refresh page if button still missing
echo.
echo ❌ "Evaluation failed"
echo    - Open browser console (F12)
echo    - Check for error messages
echo    - Verify /api/educational/evaluate endpoint
echo    - Check that source content exists
echo.
echo ❌ "Score shows null"
echo    - This is normal if insufficient evidence
echo    - Check warnings for "No objectives provided"
echo    - Try with content that has code/formulas
echo.
echo ❌ "Code not detected"
echo    - Make sure code was in backticks or indented
echo    - Check that generated content includes code
echo    - Look for code in codeSnippets array
echo.
echo ❌ "Language detection wrong"
echo    - For short content, detection may be unreliable
echo    - This is a known limitation
echo    - Works better with longer content (^>100 words)
echo.
echo ========================================
echo  SUCCESS CRITERIA
echo ========================================
echo.
echo ✅ PASS if:
echo   1. Evaluate button appears after generation
echo   2. Evaluation completes without errors
echo   3. Overall status and score display
echo   4. All 6 check sections visible
echo   5. Code block detected correctly
echo   6. Formula detected correctly
echo   7. Language detected correctly
echo   8. No JavaScript console errors
echo   9. Results display doesn't break layout
echo  10. Can re-evaluate same content
echo.
echo ========================================
echo.
echo 🔍 BROWSER CONSOLE CHECK
echo    Press F12 to open DevTools
echo    Look for:
echo    ✅ No red error messages
echo    ✅ API call to /api/educational/evaluate returns 200
echo    ✅ Response contains "success": true
echo    ✅ Evaluation object has all expected fields
echo.
echo ========================================
echo.
echo Press any key when testing is complete...
pause >nul

echo.
echo Testing complete!
echo.
echo Next steps:
echo 1. Review TEST_PRIORITY_3_EVALUATION.md for full test suite
echo 2. Test edge cases (missing code, different languages)
echo 3. Verify no regression in other features
echo 4. Document any issues found
echo.
echo If all tests pass, Priority 3 is READY for demo!
echo.
pause

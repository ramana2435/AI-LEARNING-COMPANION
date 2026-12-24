# Fix Board Content Not Appearing
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Fixing Board Content Issue" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Backup first
Write-Host "Creating backup..." -ForegroundColor Yellow
Copy-Item "content.js" "content.js.backup.boardfix" -Force
Write-Host "Backup created: content.js.backup.boardfix" -ForegroundColor Green
Write-Host ""

# Read the file
$content = Get-Content "content.js" -Raw

# Find and replace the problematic section
Write-Host "Applying fix..." -ForegroundColor Yellow

# The fix: Add boardContent to storage when OCR succeeds
$oldPattern = [regex]::Escape("chrome.storage.local.set({ ocrStatus: 'success' }, () => {")
$newCode = @"
chrome.storage.local.set({ 
          ocrStatus: 'success',
          boardContent: response.text,
          ocrTimestamp: Date.now()
        }, () => {
          console.log('[ClassRoom Helper] Board content saved:', response.text.substring(0, 100) + '...');
"@

if ($content -match $oldPattern) {
    $content = $content -replace [regex]::Escape("chrome.storage.local.set({ ocrStatus: 'success' }, () => {"), $newCode
    
    # Save the file
    $content | Set-Content "content.js" -Encoding UTF8
    
    Write-Host "SUCCESS! Fixed the board content issue" -ForegroundColor Green
    Write-Host ""
    Write-Host "What was fixed:" -ForegroundColor Yellow
    Write-Host "  - OCR text is now saved to storage" -ForegroundColor White
    Write-Host "  - DoubtTree can now access the board content" -ForegroundColor White
    Write-Host "  - Added logging to track the fix" -ForegroundColor White
} else {
    Write-Host "Could not find the target code. Trying alternative method..." -ForegroundColor Yellow
    
    # Alternative: Find by a unique comment
    if ($content -match "background\.js already wrote boardContent") {
        # Replace the entire function block
        $content = $content -replace `
            "if \(response && response\.success\) \{[^}]*?chrome\.storage\.local\.set\(\{ ocrStatus: 'success' \}[^}]*?\}\);[^}]*?\}", `
            @"
if (response && response.success) {
        // Save the extracted text to storage so DoubtTree can access it
        console.log('[ClassRoom Helper] OCR SUCCESS - Extracted text:', response.text.substring(0, 100) + '...');
        chrome.storage.local.set({ 
          ocrStatus: 'success',
          boardContent: response.text,
          ocrTimestamp: Date.now()
        }, () => {
          if (chrome.runtime.lastError) {
            console.warn('ClassRoom Helper: Storage error setting success status');
          } else {
            console.log('[ClassRoom Helper] Board content saved to storage successfully');
          }
        });
      }
"@
        
        $content | Set-Content "content.js" -Encoding UTF8
        Write-Host "SUCCESS! Applied alternative fix" -ForegroundColor Green
    } else {
        Write-Host "ERROR: Could not locate the code to fix" -ForegroundColor Red
        Write-Host "The file may have been modified" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Next Steps:" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Go to chrome://extensions/" -ForegroundColor White
Write-Host "2. Find ClassRoom Helper" -ForegroundColor White  
Write-Host "3. Click the RELOAD button" -ForegroundColor White
Write-Host "4. Test OCR capture again" -ForegroundColor White
Write-Host "5. Check console for: 'Board content saved:'" -ForegroundColor White
Write-Host ""

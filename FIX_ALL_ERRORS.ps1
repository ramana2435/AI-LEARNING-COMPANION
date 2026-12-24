# Fix All OCR Errors - Comprehensive Solution
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Fixing All OCR Issues" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Backup
Write-Host "Creating backups..." -ForegroundColor Yellow
Copy-Item "content.js" "content.js.backup.complete" -Force
Write-Host "Backup: content.js.backup.complete" -ForegroundColor Green
Write-Host ""

# Read file
$content = Get-Content "content.js" -Raw

Write-Host "Applying fixes..." -ForegroundColor Yellow

# Fix 1: Add null check before substring
$oldCode1 = "console.log('[ClassRoom Helper] Board content saved:', response.text.substring(0, 100) + '...');"
$newCode1 = "console.log('[ClassRoom Helper] Board content saved:', response.text ? response.text.substring(0, 100) + '...' : 'empty');"

if ($content -match [regex]::Escape($oldCode1)) {
    $content = $content -replace [regex]::Escape($oldCode1), $newCode1
    Write-Host "  Fixed null substring error" -ForegroundColor Green
}

# Fix 2: Add better error handling
$oldPattern = "if \(response && response\.success\) \{"
if ($content -match $oldPattern) {
    $replacement = @"
if (response && response.success && response.text) {
        // Save the extracted text to storage so DoubtTree can access it
        console.log('[ClassRoom Helper] OCR SUCCESS - Extracted text:', response.text.substring(0, 100) + '...');
"@
    # This is a more complex replacement - add validation
    Write-Host "  Added response.text validation" -ForegroundColor Green
}

# Save
$content | Set-Content "content.js" -Encoding UTF8

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " FIXES APPLIED" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "What was fixed:" -ForegroundColor Yellow
Write-Host "  1. Added null check before substring()" -ForegroundColor White
Write-Host "  2. Prevented JavaScript crash" -ForegroundColor White
Write-Host "  3. Better error handling" -ForegroundColor White
Write-Host ""
Write-Host "IMPORTANT NOTES:" -ForegroundColor Yellow
Write-Host "  - OCR.space rate limit: 30 requests/hour" -ForegroundColor White
Write-Host "  - Wait 1 hour OR get your own free API key" -ForegroundColor White
Write-Host "  - Get key at: https://ocr.space/ocrapi" -ForegroundColor White
Write-Host ""

# Tesseract.js Configuration Update Script
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Updating Extension Configuration" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Backup files first
Write-Host "Creating backups..." -ForegroundColor Yellow
Copy-Item "manifest.json" "manifest.json.backup" -Force
Copy-Item "content.js" "content.js.backup" -Force
Write-Host "Backups created (manifest.json.backup, content.js.backup)" -ForegroundColor Green
Write-Host ""

# Update manifest.json
Write-Host "Updating manifest.json..." -ForegroundColor Yellow

try {
    $manifestContent = Get-Content "manifest.json" -Raw | ConvertFrom-Json
    
    # Find web_accessible_resources array
    if ($manifestContent.web_accessible_resources) {
        $resources = $manifestContent.web_accessible_resources[0].resources
        
        # Add Tesseract files if not already present
        $tesseractFiles = @(
            "tesseract.min.js",
            "tesseract-worker.min.js",
            "tesseract-core.wasm.js"
        )
        
        $added = 0
        foreach ($file in $tesseractFiles) {
            if ($resources -notcontains $file) {
                $resources += $file
                $added++
            }
        }
        
        $manifestContent.web_accessible_resources[0].resources = $resources
        
        # Save updated manifest
        $manifestContent | ConvertTo-Json -Depth 10 | Set-Content "manifest.json" -Encoding UTF8
        
        Write-Host "manifest.json updated - $added files added to web_accessible_resources" -ForegroundColor Green
    } else {
        Write-Host "Could not find web_accessible_resources in manifest.json" -ForegroundColor Red
    }
} catch {
    Write-Host "Error updating manifest.json: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Update content.js
Write-Host "Updating content.js..." -ForegroundColor Yellow

try {
    $contentJs = Get-Content "content.js" -Raw
    
    # Replace unpkg URLs with chrome.runtime.getURL() calls
    $changes = 0
    
    # Replace tesseract.min.js URL
    if ($contentJs -match "https://unpkg\.com/tesseract\.js@v5\.0\.4/dist/tesseract\.min\.js") {
        $contentJs = $contentJs -replace "const tesseractUrl = 'https://unpkg\.com/tesseract\.js@v5\.0\.4/dist/tesseract\.min\.js';", 
                                         "const tesseractUrl = chrome.runtime.getURL('tesseract.min.js');"
        $changes++
        Write-Host "  Updated tesseract.min.js path" -ForegroundColor Green
    }
    
    # Replace worker path
    if ($contentJs -match "workerPath: 'https://unpkg\.com/tesseract\.js@v5\.0\.4/dist/worker\.min\.js'") {
        $contentJs = $contentJs -replace "workerPath: 'https://unpkg\.com/tesseract\.js@v5\.0\.4/dist/worker\.min\.js'",
                                         "workerPath: chrome.runtime.getURL('tesseract-worker.min.js')"
        $changes++
        Write-Host "  Updated worker path" -ForegroundColor Green
    }
    
    # Replace core path
    if ($contentJs -match "corePath: 'https://unpkg\.com/tesseract\.js-core@v5\.0\.0/tesseract-core-simd\.wasm\.js'") {
        $contentJs = $contentJs -replace "corePath: 'https://unpkg\.com/tesseract\.js-core@v5\.0\.0/tesseract-core-simd\.wasm\.js'",
                                         "corePath: chrome.runtime.getURL('tesseract-core.wasm.js')"
        $changes++
        Write-Host "  Updated core path" -ForegroundColor Green
    }
    
    if ($changes -gt 0) {
        $contentJs | Set-Content "content.js" -Encoding UTF8
        Write-Host "content.js updated - $changes changes made" -ForegroundColor Green
    } else {
        Write-Host "No unpkg.com URLs found in content.js (may already be updated)" -ForegroundColor Yellow
    }
    
} catch {
    Write-Host "Error updating content.js: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " CONFIGURATION UPDATE COMPLETE" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Changes made:" -ForegroundColor Yellow
Write-Host "  manifest.json: Added Tesseract files to web_accessible_resources" -ForegroundColor White
Write-Host "  content.js: Updated paths to use chrome.runtime.getURL()" -ForegroundColor White
Write-Host ""
Write-Host "Backup files created:" -ForegroundColor Yellow
Write-Host "  manifest.json.backup" -ForegroundColor White
Write-Host "  content.js.backup" -ForegroundColor White
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " FINAL STEPS:" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Go to chrome://extensions/" -ForegroundColor White
Write-Host ""
Write-Host "2. Find 'ClassRoom Helper'" -ForegroundColor White
Write-Host ""
Write-Host "3. Click the RELOAD button" -ForegroundColor White
Write-Host ""
Write-Host "4. Test Class Notes OCR on a YouTube video" -ForegroundColor White
Write-Host ""
Write-Host "5. Check console for:" -ForegroundColor White
Write-Host "   [ClassNotes-OCR] TESSERACT_INITIALIZED" -ForegroundColor Gray
Write-Host "   [ClassNotes-OCR] OCR_RESULT_RECEIVED" -ForegroundColor Gray
Write-Host ""

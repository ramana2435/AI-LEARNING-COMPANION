# Tesseract.js Download Script (PowerShell)
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Tesseract.js Local Bundling Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Downloading Tesseract.js files..." -ForegroundColor Yellow
Write-Host ""

# File URLs and names
$files = @(
    @{
        Url = "https://unpkg.com/tesseract.js@v5.0.4/dist/tesseract.min.js"
        Name = "tesseract.min.js"
        Size = "~1.5 MB"
    },
    @{
        Url = "https://unpkg.com/tesseract.js@v5.0.4/dist/worker.min.js"
        Name = "tesseract-worker.min.js"
        Size = "~200 KB"
    },
    @{
        Url = "https://unpkg.com/tesseract.js-core@v5.0.0/tesseract-core-simd.wasm.js"
        Name = "tesseract-core.wasm.js"
        Size = "~2 MB"
    }
)

$successCount = 0

foreach ($file in $files) {
    Write-Host "Downloading $($file.Name) ($($file.Size))..." -ForegroundColor White
    
    try {
        $ProgressPreference = 'SilentlyContinue'
        Invoke-WebRequest -Uri $file.Url -OutFile $file.Name -UseBasicParsing
        
        if (Test-Path $file.Name) {
            $fileSize = (Get-Item $file.Name).Length
            $fileSizeKB = [math]::Round($fileSize / 1KB, 2)
            Write-Host "✓ Downloaded $($file.Name) ($fileSizeKB KB)" -ForegroundColor Green
            $successCount++
        } else {
            Write-Host "✗ Failed to download $($file.Name)" -ForegroundColor Red
        }
    }
    catch {
        Write-Host "✗ Error downloading $($file.Name): $($_.Exception.Message)" -ForegroundColor Red
    }
    
    Write-Host ""
}

Write-Host "========================================" -ForegroundColor Cyan

if ($successCount -eq $files.Count) {
    Write-Host " ✓ ALL FILES DOWNLOADED SUCCESSFULLY!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Files saved in:" -ForegroundColor Yellow
    Write-Host (Get-Location).Path -ForegroundColor White
    Write-Host ""
    Get-ChildItem tesseract*.* | Format-Table Name, Length -AutoSize
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host " NEXT STEPS:" -ForegroundColor Yellow
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. Run: UPDATE_TESSERACT_CONFIG.bat" -ForegroundColor White
    Write-Host "   (This will update manifest.json and content.js)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "2. Reload extension at chrome://extensions/" -ForegroundColor White
    Write-Host ""
    Write-Host "3. Test OCR in Class Notes mode" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host " ✗ DOWNLOAD INCOMPLETE" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Downloaded: $successCount / $($files.Count) files" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Please check your internet connection and try again." -ForegroundColor Yellow
}

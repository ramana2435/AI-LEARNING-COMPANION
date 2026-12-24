# Download Tesseract.js Files
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Downloading Tesseract.js Files" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$files = @(
    @{
        Url = "https://unpkg.com/tesseract.js@v5.0.4/dist/tesseract.min.js"
        Name = "tesseract.min.js"
    },
    @{
        Url = "https://unpkg.com/tesseract.js@v5.0.4/dist/worker.min.js"
        Name = "tesseract-worker.min.js"
    },
    @{
        Url = "https://unpkg.com/tesseract.js-core@v5.0.0/tesseract-core-simd.wasm.js"
        Name = "tesseract-core.wasm.js"
    }
)

$success = 0

foreach ($file in $files) {
    Write-Host "Downloading $($file.Name)..." -ForegroundColor White
    
    try {
        $ProgressPreference = 'SilentlyContinue'
        Invoke-WebRequest -Uri $file.Url -OutFile $file.Name -UseBasicParsing
        
        if (Test-Path $file.Name) {
            $fileSize = (Get-Item $file.Name).Length
            $fileSizeKB = [math]::Round($fileSize / 1KB, 2)
            Write-Host "✓ Downloaded $($file.Name) ($fileSizeKB KB)" -ForegroundColor Green
            $success++
        }
    }
    catch {
        Write-Host "✗ Failed to download $($file.Name): $($_.Exception.Message)" -ForegroundColor Red
    }
    
    Write-Host ""
}

Write-Host "========================================" -ForegroundColor Cyan

if ($success -eq $files.Count) {
    Write-Host " ✓ ALL FILES DOWNLOADED!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Files saved in:" -ForegroundColor Yellow
    Write-Host (Get-Location).Path -ForegroundColor White
    Write-Host ""
    Get-ChildItem tesseract*.* | Format-Table Name, Length -AutoSize
    Write-Host ""
    Write-Host "✓ All done! Files are ready." -ForegroundColor Green
} else {
    Write-Host " ✗ DOWNLOAD INCOMPLETE" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Downloaded: $success / $($files.Count) files" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Press any key to continue..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

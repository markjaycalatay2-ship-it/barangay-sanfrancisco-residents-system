# Fix PowerShell Execution Policy for this project
# This allows running PowerShell scripts for this application

Write-Host "🔧 Fixing PowerShell Execution Policy..." -ForegroundColor Yellow

# Check current execution policy
$currentPolicy = Get-ExecutionPolicy -Scope CurrentUser
Write-Host "Current execution policy: $currentPolicy" -ForegroundColor Cyan

# Set execution policy to allow local scripts
try {
    Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force
    Write-Host "✅ Execution policy updated to RemoteSigned" -ForegroundColor Green
    Write-Host "This allows running local PowerShell scripts" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to update execution policy" -ForegroundColor Red
    Write-Host "You may need to run PowerShell as Administrator" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🚀 Now you can run the application with:" -ForegroundColor Green
Write-Host ".\start-app.ps1" -ForegroundColor Cyan
Write-Host ""
Write-Host "Or simply double-click: start-app.bat" -ForegroundColor Green

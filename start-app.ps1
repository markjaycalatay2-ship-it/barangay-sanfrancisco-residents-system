# Barangay Complaint System - PowerShell Startup Script
# This script fixes common PowerShell execution issues

Write-Host "🚀 Starting Barangay Complaint System..." -ForegroundColor Green

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found. Please install Node.js first." -ForegroundColor Red
    Write-Host "Download from: https://nodejs.org/" -ForegroundColor Yellow
    pause
    exit
}

# Check if we're in the right directory
if (-not (Test-Path "package.json")) {
    Write-Host "❌ package.json not found. Please run this script from the project directory." -ForegroundColor Red
    pause
    exit
}

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install dependencies." -ForegroundColor Red
        pause
        exit
    }
}

# Check if port 3000 is in use
$port3000 = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
if ($port3000) {
    Write-Host "⚠️  Port 3000 is in use. Stopping existing processes..." -ForegroundColor Yellow
    Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force
    Start-Sleep -Seconds 2
}

# Start the application
Write-Host "🌐 Starting server on http://localhost:3000" -ForegroundColor Green
Write-Host "👤 Admin login: username=admin, password=admin123" -ForegroundColor Cyan
Write-Host "📊 Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

# Try SQLite version first (most reliable)
if (Test-Path "server-sqlite.js") {
    Write-Host "📊 Using SQLite database (recommended for testing)" -ForegroundColor Green
    node server-sqlite.js
} elseif (Test-Path "server.js") {
    Write-Host "📊 Using MySQL database" -ForegroundColor Green
    node server.js
} else {
    Write-Host "❌ No server file found!" -ForegroundColor Red
    pause
    exit
}

# Keep the window open if there's an error
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Server failed to start. Check the error above." -ForegroundColor Red
    pause
}

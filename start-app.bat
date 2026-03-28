@echo off
title Barangay Complaint System
color 0A

echo ========================================
echo   Barangay Complaint System
echo ========================================
echo.

:: Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js not found!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [INFO] Node.js found
echo.

:: Check if dependencies are installed
if not exist "node_modules" (
    echo [INFO] Installing dependencies...
    npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install dependencies
        pause
        exit /b 1
    )
)

:: Kill any existing Node.js processes on port 3000
echo [INFO] Checking for existing processes...
taskkill /F /IM node.exe >nul 2>&1

:: Start the application
echo.
echo ========================================
echo   Starting Server...
echo ========================================
echo.
echo [INFO] Server will start on: http://localhost:3000
echo [INFO] Admin login: username=admin, password=admin123
echo [INFO] Press Ctrl+C to stop the server
echo.

:: Try SQLite version first
if exist "server-sqlite.js" (
    echo [INFO] Using SQLite database
    node server-sqlite.js
) else if exist "server.js" (
    echo [INFO] Using MySQL database
    node server.js
) else (
    echo [ERROR] No server file found!
    pause
    exit /b 1
)

:: Keep window open if there's an error
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Server failed to start!
    pause
)

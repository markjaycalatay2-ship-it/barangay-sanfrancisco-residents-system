# PowerShell Startup Guide for Barangay Complaint System

## Quick Start Options:

### Option 1: Easiest - Double Click
1. Navigate to the project folder
2. Double-click `start-app.bat`
3. Wait for the server to start
4. Open browser to http://localhost:3000

### Option 2: PowerShell Command
1. Open PowerShell in the project folder
2. Run: `.\start-app.bat`
3. Wait for the server to start

### Option 3: Direct Node.js (Most Reliable)
1. Open PowerShell or Command Prompt
2. Navigate to project folder: `cd "c:\Users\markj\OneDrive\Desktop\SAN FRANCISCO"`
3. Run: `node server-sqlite.js`
4. Open browser to http://localhost:3000

### Option 4: If PowerShell Scripts Are Blocked
1. Open PowerShell as Administrator
2. Run: `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser`
3. Type "Y" when prompted
4. Close and reopen PowerShell
5. Run: `.\start-app.ps1`

## Troubleshooting:
- **"Cannot be loaded because running scripts is disabled"**: Use Option 4 above
- **"Port 3000 is in use"**: Close other Node.js processes or restart computer
- **"Node.js not found"**: Install Node.js from https://nodejs.org/

## Default Login:
- Username: `admin`
- Password: `admin123`

## Access URL:
http://localhost:3000

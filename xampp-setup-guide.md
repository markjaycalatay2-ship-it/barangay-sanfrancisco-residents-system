# XAMPP MySQL Setup Guide

## Step 1: Start XAMPP MySQL
1. Open XAMPP Control Panel
2. Click "Start" next to MySQL
3. Wait for the status to show "Running" (green)

## Step 2: Verify MySQL is Working
1. Click "Admin" button next to MySQL in XAMPP
2. This will open phpMyAdmin in your browser
3. If phpMyAdmin opens successfully, MySQL is running

## Step 3: Test Connection
Run this command in your terminal:
```
node setup-mysql.js
```

## Step 4: Start the Application
Once MySQL is running, start the application:
```
npm start
```

## Common XAMPP Issues:
- If MySQL doesn't start, check if port 3306 is available
- If you see "Access denied", try password: 'root' instead of empty
- Make sure no other MySQL services are running

## Default XAMPP MySQL Credentials:
- Host: localhost
- Port: 3306
- Username: root
- Password: (empty) or sometimes 'root'

After starting MySQL in XAMPP, the system will automatically:
- Create the 'barangay_system' database
- Set up all required tables
- Create the default admin user

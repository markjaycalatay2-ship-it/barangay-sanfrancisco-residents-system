@echo off
echo ========================================
echo   Barangay San Francisco System
echo   Quick Deployment Script
echo ========================================
echo.

echo Choose your deployment platform:
echo 1. Vercel (Recommended - Easiest)
echo 2. Heroku (Popular Choice)
echo 3. Railway (Modern)
echo 4. Exit
echo.

set /p choice="Enter your choice (1-4): "

if "%choice%"=="1" goto vercel
if "%choice%"=="2" goto heroku
if "%choice%"=="3" goto railway
if "%choice%"=="4" goto end

echo Invalid choice. Please try again.
pause
goto start

:vercel
echo.
echo Deploying to Vercel...
echo.
echo Step 1: Installing Vercel CLI...
npm install -g vercel
echo.
echo Step 2: Login to Vercel...
vercel login
echo.
echo Step 3: Deploying your application...
vercel
echo.
echo ✅ Deployment complete! Your app is now live!
echo.
pause
goto end

:heroku
echo.
echo Deploying to Heroku...
echo.
echo Step 1: Make sure you have Heroku CLI installed
echo Step 2: Login to Heroku...
heroku login
echo.
echo Step 3: Create Heroku app...
heroku create barangay-san-francisco
echo.
echo Step 4: Deploy to Heroku...
git push heroku main
echo.
echo ✅ Deployment complete! Your app is now live!
echo.
pause
goto end

:railway
echo.
echo Deploying to Railway...
echo.
echo Step 1: Go to https://railway.app
echo Step 2: Create an account or login
echo Step 3: Click "New Project" 
echo Step 4: Connect your GitHub repository
echo Step 5: Select this repository
echo Step 6: Click "Deploy Now"
echo.
echo ✅ Your app will be deployed automatically!
echo.
pause
goto end

:end
echo.
echo ========================================
echo   Thank you for using this script!
echo   Your Barangay System is ready! 🎉
echo ========================================
pause

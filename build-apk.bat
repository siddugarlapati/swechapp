@echo off
echo ========================================
echo Swechapp APK Builder
echo ========================================
echo.

echo Checking prerequisites...
echo.

REM Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo [OK] Node.js is installed

REM Check Java
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Java is not installed!
    echo Please install JDK 17 from https://www.oracle.com/java/technologies/downloads/
    pause
    exit /b 1
)
echo [OK] Java is installed

REM Check Android SDK
if not defined ANDROID_HOME (
    echo [WARNING] ANDROID_HOME is not set!
    echo Please set ANDROID_HOME environment variable
    echo Example: C:\Users\%USERNAME%\AppData\Local\Android\Sdk
    pause
)

echo.
echo ========================================
echo Select Build Method:
echo ========================================
echo 1. EAS Build (Recommended - Easiest)
echo 2. Local Gradle Build (Requires Android Studio)
echo 3. Development Build (For testing)
echo 4. Exit
echo.
set /p choice="Enter your choice (1-4): "

if "%choice%"=="1" goto eas_build
if "%choice%"=="2" goto gradle_build
if "%choice%"=="3" goto dev_build
if "%choice%"=="4" goto end

:eas_build
echo.
echo ========================================
echo Building with EAS...
echo ========================================
echo.
echo Installing EAS CLI...
call npm install -g eas-cli
echo.
echo Please login to your Expo account:
call eas login
echo.
echo Starting build...
call eas build --platform android --profile preview --local
goto end

:gradle_build
echo.
echo ========================================
echo Building with Gradle...
echo ========================================
echo.
echo Step 1: Prebuild Android project...
call npx expo prebuild --platform android
echo.
echo Step 2: Building APK...
cd android
call gradlew.bat assembleRelease
cd ..
echo.
echo [SUCCESS] APK built successfully!
echo Location: android\app\build\outputs\apk\release\app-release.apk
goto end

:dev_build
echo.
echo ========================================
echo Creating Development Build...
echo ========================================
echo.
echo Make sure you have an Android device connected or emulator running
pause
call npx expo run:android
goto end

:end
echo.
echo ========================================
echo Build process completed!
echo ========================================
pause

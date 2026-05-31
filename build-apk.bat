@echo off
echo =============================
echo   NOUR APP - BUILD DEBUG APK
echo =============================

echo.
echo [1/3] Creating assets folder...
if not exist "android\app\src\main\assets" mkdir android\app\src\main\assets

echo.
echo [2/3] Bundling JavaScript...
call npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android/app/src/main/assets/index.android.bundle --assets-dest android/app/src/main/res

echo.
echo [3/3] Building APK...
cd android
call gradlew.bat assembleDebug
cd ..

echo.
echo =============================
echo   APK READY:
echo   android\app\build\outputs\apk\debug\app-debug.apk
echo =============================
pause
@echo off
cd /d "%~dp0"
call gradlew.bat :app:assembleStandardDebug
if errorlevel 1 exit /b 1
dir /s /b app\build\outputs\apk\standard\debug\*.apk

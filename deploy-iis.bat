@echo off
REM Deploy / update NXT RADIUS website on this IIS server. Run as Administrator.
REM   deploy-iis.bat                                   -> build + deploy (HTTP)
REM   deploy-iis.bat -Ssl -Email you@example.com       -> build + deploy + Let's Encrypt SSL
net session >nul 2>&1 || (echo Please run this Command Prompt as Administrator. & pause & exit /b 1)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0deploy\deploy-iis.ps1" %*

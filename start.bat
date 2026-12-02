@echo off
REM NXT RADIUS website - starts backend + frontend together.
REM First run: installs frontend packages and creates the PostgreSQL database automatically.
cd /d "%~dp0"

where dotnet >nul 2>nul || (echo [ERROR] .NET 10 SDK not found. Install: https://dotnet.microsoft.com/download/dotnet/10.0 & pause & exit /b 1)
where node >nul 2>nul || (echo [ERROR] Node.js not found. Install the LTS version: https://nodejs.org/ & pause & exit /b 1)

if not exist "frontend\node_modules" (
  echo Installing frontend packages - only the first time, please wait...
  pushd frontend
  call npm install || (echo [ERROR] npm install failed & popd & pause & exit /b 1)
  popd
)

echo.
echo Starting NXT RADIUS ...  Website: http://localhost:5080   Admin: http://localhost:5080/admin
echo (PostgreSQL must be running on localhost:5432. Press Ctrl+C to stop.)
echo.
start "" cmd /c "timeout /t 25 /nobreak >nul & start http://localhost:5080"
dotnet run --project server\NxtRadius.Web
pause

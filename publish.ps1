# Builds the website + server into one IIS-ready folder: .\publish
# Requirements: Node.js 20+, .NET 10 SDK. (dotnet publish runs "npm install" and "npm run build" automatically.)
$ErrorActionPreference = 'Stop'
if (Test-Path publish) { Remove-Item publish -Recurse -Force }
dotnet publish server/NxtRadius.Web/NxtRadius.Web.csproj -c Release -o publish
Write-Host "Done. Upload the contents of .\publish to the site root and set Smtp__Password (and the connection string if different) on the server."

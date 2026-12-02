# Builds the website and publishes a single IIS-ready folder to .\publish
# Requirements: Node.js 20+, .NET 8 SDK
$ErrorActionPreference = 'Stop'
Push-Location frontend
npm ci
npm run build
Pop-Location
if (Test-Path publish) { Remove-Item publish -Recurse -Force }
dotnet publish server/NxtRadius.Web/NxtRadius.Web.csproj -c Release -o publish
Copy-Item frontend/dist -Destination publish/wwwroot -Recurse -Force
Write-Host "Done. Upload the contents of .\publish to the site root (httpdocs) and set Smtp__Password on the server."

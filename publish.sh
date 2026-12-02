#!/usr/bin/env bash
# Builds the website and publishes a single IIS/Kestrel-ready folder to ./publish
set -euo pipefail
cd "$(dirname "$0")"
(cd frontend && npm ci && npm run build)
rm -rf publish
dotnet publish server/NxtRadius.Web/NxtRadius.Web.csproj -c Release -o publish
mkdir -p publish/wwwroot && cp -r frontend/dist/. publish/wwwroot/
echo "Done. Upload ./publish to the server and set Smtp__Password there."

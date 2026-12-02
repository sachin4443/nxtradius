#!/usr/bin/env bash
# Builds the website + server into one folder: ./publish (dotnet publish also builds the React site)
set -euo pipefail
cd "$(dirname "$0")"
rm -rf publish
dotnet publish server/NxtRadius.Web/NxtRadius.Web.csproj -c Release -o publish
echo "Done. Upload ./publish to the server and set Smtp__Password there."

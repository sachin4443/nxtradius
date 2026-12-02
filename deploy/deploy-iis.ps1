<#
  NXT RADIUS website - build and deploy to IIS on this Windows server.
  Creates (or updates) ONE separate IIS site + app pool bound only to the given host names,
  so other sites on the server are not touched.

  First deploy:        deploy-iis.bat
  Deploy + SSL:        deploy-iis.bat -Ssl -Email you@example.com
  Update after git pull: deploy-iis.bat          (same command - keeps settings and certificate)
#>
param(
  [string]  $SiteName  = 'NXT-Radius-Web',
  [string]  $PoolName  = 'NXT-Radius-Web',
  [string]  $SitePath  = 'C:\inetpub\nxtradius',
  [string[]]$Hosts     = @('nxtradius.com', 'www.nxtradius.com'),
  [string]  $ServerIp  = '103.14.120.208',
  [switch]  $Ssl,
  [string]  $Email     = '',
  [string]  $WacsPath  = "$env:USERPROFILE\Downloads\win-acme.v2.2.9.1701.x64.pluggable\wacs.exe",
  [switch]  $SkipBuild,
  [switch]  $NoPrompt
)
$ErrorActionPreference = 'Stop'
function Step($m) { Write-Host "`n==> $m" -ForegroundColor Cyan }
function Ok($m)   { Write-Host "    OK  $m" -ForegroundColor Green }
function Warn($m) { Write-Host "    !!  $m" -ForegroundColor Yellow }
function Fail($m) { Write-Host "`n[ERROR] $m" -ForegroundColor Red; exit 1 }

$repo = Split-Path $PSScriptRoot -Parent
if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  Fail 'Run this as Administrator (right-click Command Prompt -> Run as administrator).'
}
Import-Module WebAdministration

# ---------------------------------------------------------------- 1. prerequisites
Step 'Checking prerequisites'
if (-not (Get-Command dotnet -ErrorAction SilentlyContinue)) { Fail '.NET is not installed. Install the .NET 10 SDK: https://dotnet.microsoft.com/download/dotnet/10.0' }
if (-not $SkipBuild -and -not ((dotnet --list-sdks) -match '^10\.')) { Fail '.NET 10 SDK not found (needed to build). Install it from https://dotnet.microsoft.com/download/dotnet/10.0' }
if (-not $SkipBuild -and -not (Get-Command node -ErrorAction SilentlyContinue)) { Fail 'Node.js not found. Install the LTS version from https://nodejs.org/' }
$hasAspNet10 = (dotnet --list-runtimes) -match 'Microsoft\.AspNetCore\.App 10\.'
$hasAncm = Test-Path "$env:ProgramFiles\IIS\Asp.Net Core Module\V2\aspnetcorev2.dll"
if (-not $hasAspNet10 -or -not $hasAncm) {
  Fail ("The ASP.NET Core 10 Hosting Bundle is missing.`n  Download 'Hosting Bundle' from https://dotnet.microsoft.com/download/dotnet/10.0 and install it.`n" +
        "  Note: the installer restarts IIS once (a few seconds) - do it at a quiet time. Then run this script again.")
}
Ok 'NET 10 SDK / Node.js / ASP.NET Core 10 Hosting Bundle'
try {
  if ((Get-Command Get-WindowsFeature -ErrorAction SilentlyContinue) -and -not (Get-WindowsFeature Web-AppInit).Installed) {
    Install-WindowsFeature Web-AppInit | Out-Null; Ok 'Installed IIS Application Initialization (keeps the site warm)'
  }
} catch { Warn 'Could not install IIS Application Initialization - the site still works, first request after a restart may be slower.' }

# ---------------------------------------------------------------- 2. host names must not belong to another site
Step 'Checking that the host names are free'
foreach ($site in Get-Website) {
  if ($site.Name -eq $SiteName) { continue }
  foreach ($b in $site.Bindings.Collection) {
    foreach ($h in $Hosts) {
      if ($b.bindingInformation -like "*:$h") { Fail "Host '$h' is already bound to IIS site '$($site.Name)' ($($b.protocol) $($b.bindingInformation)). Remove it there first, or pass -Hosts without it." }
    }
  }
}
Ok ($Hosts -join ', ')

# DNS - only hosts that point to this server can get an SSL certificate
$sslHosts = @()
foreach ($h in $Hosts) {
  try {
    $ips = (Resolve-DnsName $h -Type A -ErrorAction Stop | Where-Object { $_.IPAddress }).IPAddress
    if ($ServerIp -and -not ($ips -contains $ServerIp)) { Warn "$h resolves to $($ips -join ',') - not $ServerIp" } else { $sslHosts += $h; Ok "$h -> $($ips -join ',')" }
  } catch { Warn "$h has no DNS A record yet - it gets an HTTP binding but no SSL. Add an A record (or CNAME to nxtradius.com) and run again with -Ssl." }
}

# ---------------------------------------------------------------- 3. build
$out = Join-Path $env:TEMP 'nxtradius-publish'
if (-not $SkipBuild) {
  Step 'Building website + server (dotnet publish, also runs npm install / npm run build)'
  if (Test-Path $out) { Remove-Item $out -Recurse -Force }
  & dotnet publish "$repo\server\NxtRadius.Web\NxtRadius.Web.csproj" -c Release -o $out
  if ($LASTEXITCODE -ne 0) { Fail 'Build failed - see the messages above.' }
  if (-not (Test-Path "$out\wwwroot\index.html")) { Fail 'Build output has no wwwroot\index.html.' }
  Ok "Published to $out"
} elseif (-not (Test-Path "$out\NxtRadius.Web.dll")) { Fail "-SkipBuild used but $out is empty." }

# ---------------------------------------------------------------- 4. app pool (own pool - other sites unaffected)
Step "App pool '$PoolName'"
if (-not (Test-Path "IIS:\AppPools\$PoolName")) { New-WebAppPool -Name $PoolName | Out-Null; Ok 'Created' }
$pool = "IIS:\AppPools\$PoolName"
Set-ItemProperty $pool -Name managedRuntimeVersion -Value ''
Set-ItemProperty $pool -Name startMode -Value 'AlwaysRunning'                 # keeps the app/API running in the background
Set-ItemProperty $pool -Name processModel.idleTimeout -Value '00:00:00'       # never stop when idle
Set-ItemProperty $pool -Name processModel.loadUserProfile -Value $true        # stable login-cookie keys
Set-ItemProperty $pool -Name recycling.periodicRestart.time -Value '00:00:00' # no 29-hour recycle
Ok 'No managed code, AlwaysRunning, idle timeout off'

# ---------------------------------------------------------------- 5. copy files
Step "Copying files to $SitePath"
New-Item $SitePath -ItemType Directory -Force | Out-Null
$offline = Join-Path $SitePath 'app_offline.htm'
$siteExists = [bool](Get-Website | Where-Object Name -eq $SiteName)
if ($siteExists) {
  Set-Content $offline '<!doctype html><title>Updating</title><p style="font-family:sans-serif">NXT RADIUS is being updated - back in a moment.</p>'
  Start-Sleep -Seconds 3
}
& robocopy $out $SitePath /MIR /XF appsettings.Production.json app_offline.htm /XD logs .well-known App_Data /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) { Fail "Copy failed (robocopy code $LASTEXITCODE)." }
New-Item "$SitePath\logs", "$SitePath\.well-known\acme-challenge" -ItemType Directory -Force | Out-Null
& icacls $SitePath /grant "IIS AppPool\${PoolName}:(OI)(CI)M" /T /Q | Out-Null
Ok 'Files copied, permissions set'

# ---------------------------------------------------------------- 6. server-only settings (never in git)
$prodFile = Join-Path $SitePath 'appsettings.Production.json'
if (Test-Path $prodFile) { $prod = Get-Content $prodFile -Raw | ConvertFrom-Json } else { $prod = [pscustomobject]@{} }
foreach ($k in 'Smtp', 'Https') { if (-not $prod.PSObject.Properties[$k]) { $prod | Add-Member -NotePropertyName $k -NotePropertyValue ([pscustomobject]@{}) } }
if (-not $prod.Https.PSObject.Properties['Redirect']) { $prod.Https | Add-Member -NotePropertyName Redirect -NotePropertyValue $false }
if (-not $NoPrompt -and -not $prod.Smtp.PSObject.Properties['Password']) {
  Write-Host ''
  $sec = Read-Host 'Gmail App Password for enquiry emails (16 letters, Enter = skip for now)' -AsSecureString
  $plain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
  if ($plain) {
    $prod.Smtp | Add-Member -NotePropertyName Username -NotePropertyValue 'ssharma7650@gmail.com' -Force
    $prod.Smtp | Add-Member -NotePropertyName Password -NotePropertyValue ($plain -replace '\s', '') -Force
    Ok 'Gmail App Password saved in appsettings.Production.json (server only)'
  } else { Warn 'Skipped - enquiries are still saved in the admin panel; run again later to add email.' }
}
$prod | ConvertTo-Json -Depth 5 | Set-Content $prodFile -Encoding UTF8
& icacls $prodFile /inheritance:r /grant:r "Administrators:F" "SYSTEM:F" "IIS AppPool\${PoolName}:R" /Q | Out-Null

# ---------------------------------------------------------------- 7. site + bindings
Step "IIS site '$SiteName'"
if (-not $siteExists) {
  New-Website -Name $SiteName -PhysicalPath $SitePath -ApplicationPool $PoolName -HostHeader $Hosts[0] -Port 80 -IPAddress '*' | Out-Null
  Ok "Created with binding http://$($Hosts[0])"
} else {
  Set-ItemProperty "IIS:\Sites\$SiteName" -Name physicalPath -Value $SitePath
  Set-ItemProperty "IIS:\Sites\$SiteName" -Name applicationPool -Value $PoolName
}
foreach ($h in $Hosts) {
  if (-not (Get-WebBinding -Name $SiteName -Protocol http -Port 80 -HostHeader $h)) { New-WebBinding -Name $SiteName -Protocol http -Port 80 -HostHeader $h -IPAddress '*'; Ok "Added binding http://$h" }
}
Set-ItemProperty "IIS:\Sites\$SiteName" -Name applicationDefaults.preloadEnabled -Value $true

# ---------------------------------------------------------------- 8. start
Step 'Starting'
if ((Get-WebAppPoolState $PoolName).Value -ne 'Started') { Start-WebAppPool $PoolName } else { Restart-WebAppPool $PoolName }
if ((Get-Website $SiteName).State -ne 'Started') { Start-Website $SiteName }
Remove-Item $offline -ErrorAction SilentlyContinue
$health = $null
for ($i = 0; $i -lt 20 -and -not $health; $i++) {
  try { $health = (Invoke-WebRequest -UseBasicParsing "http://127.0.0.1/api/health" -Headers @{ Host = $Hosts[0] } -TimeoutSec 30).Content } catch { Start-Sleep -Seconds 3 }
}
if (-not $health) { Fail "Site did not answer. Check Event Viewer > Application, or set stdoutLogEnabled=""true"" in $SitePath\web.config and look in $SitePath\logs." }
Ok "Health: $health"
if ($health -notmatch '"database":true') { Warn 'Database not available - check that PostgreSQL is running and the connection string in appsettings.json / appsettings.Production.json.' }

# ---------------------------------------------------------------- 9. SSL (Let's Encrypt via win-acme)
if ($Ssl) {
  Step 'SSL certificate (Let''s Encrypt via win-acme)'
  if (-not $Email) { Fail 'Pass -Email you@example.com (used by Let''s Encrypt for expiry notices).' }
  if (-not (Test-Path $WacsPath)) { Fail "wacs.exe not found at $WacsPath - pass -WacsPath ""C:\path\to\wacs.exe""." }
  if ($sslHosts.Count -eq 0) { Fail 'No host name resolves in DNS yet - SSL is not possible.' }
  $siteId = (Get-Website $SiteName).id
  & $WacsPath --source iis --siteid $siteId --host ($sslHosts -join ',') --installation iis --emailaddress $Email --accepttos --closeonfinish
  if ($LASTEXITCODE -ne 0) { Fail 'win-acme could not issue the certificate (see above). HTTP site keeps working.' }
  $httpsOk = $false
  try { $httpsOk = (Invoke-WebRequest -UseBasicParsing "https://$($sslHosts[0])/api/health" -TimeoutSec 30).StatusCode -eq 200 } catch { }
  if ($httpsOk) {
    $prod.Https.Redirect = $true
    $prod | ConvertTo-Json -Depth 5 | Set-Content $prodFile -Encoding UTF8
    Restart-WebAppPool $PoolName
    Ok "https://$($sslHosts[0]) works - HTTP now redirects to HTTPS. win-acme renews the certificate automatically (scheduled task)."
  } else { Warn 'Certificate installed but the HTTPS check from this server failed - HTTP redirect left off. Open https://nxtradius.com in a browser to check.' }
}

Write-Host "`nDone." -ForegroundColor Green
Write-Host "  Website : http://$($Hosts[0])$(if ($Ssl) { '  (and https://)' })"
Write-Host "  Admin   : http://$($Hosts[0])/admin   (change the admin password after first login)"
Write-Host "  Files   : $SitePath   App pool: $PoolName (AlwaysRunning)"

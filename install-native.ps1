param(
  [Parameter(Mandatory=$true)][string]$CertificateProfile,
  [Parameter(Mandatory=$true)][string]$TvIp,
  [string]$SdkRoot = "C:\tizen-studio",
  [string]$DeviceSerial
)
$ErrorActionPreference = 'Stop'
$sdb = Join-Path $SdkRoot 'tools\sdb.exe'
$tizen = Join-Path $SdkRoot 'tools\ide\bin\tizen.bat'
foreach ($tool in @($sdb,$tizen)) { if (-not (Test-Path $tool)) { throw "SDK tool missing: $tool" } }
function Run([string]$Exe,[string[]]$Arguments) {
  & $Exe @Arguments | Out-Host
  if ($LASTEXITCODE -ne 0) { throw "Command failed: $Exe (exit $LASTEXITCODE)" }
}
Run $sdb @('connect',$TvIp)
Run $sdb @('devices')
if (-not $DeviceSerial) { $DeviceSerial = "${TvIp}:26101" }
$devices = (& $sdb devices | Out-String)
if ($LASTEXITCODE -ne 0 -or $devices -notmatch ('(?m)^'+[regex]::Escape($DeviceSerial)+'\s+device\b')) {
  throw "TV not connected. Check Developer Mode and use -DeviceSerial from sdb devices."
}
$stage = Join-Path ([System.IO.Path]::GetTempPath()) ('OTvGo6Native-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $stage | Out-Null
try {
  Copy-Item (Join-Path $PSScriptRoot 'native.html') $stage
  Copy-Item (Join-Path $PSScriptRoot 'config.xml') $stage
  Run $tizen @('package','-t','wgt','-s',$CertificateProfile,'--',$stage)
  $packages = @(Get-ChildItem -LiteralPath $stage -Filter '*.wgt' -File)
  if ($packages.Count -ne 1) { throw 'Expected exactly one signed WGT.' }
  $out = Join-Path $PSScriptRoot 'dist'
  New-Item -ItemType Directory -Force -Path $out | Out-Null
  $dest = Join-Path $out 'OTvGo6-Native-0.1.1.wgt'
  Copy-Item -LiteralPath $packages[0].FullName -Destination $dest -Force
  Run $tizen @('install','-s',$DeviceSerial,'--name',(Split-Path $dest -Leaf),'--',$out)
  Run $tizen @('run','-s',$DeviceSerial,'-p','OTvGo6Nat1.Native')
} finally { Remove-Item -LiteralPath $stage -Recurse -Force }

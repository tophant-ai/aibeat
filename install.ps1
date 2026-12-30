[CmdletBinding()]
param(
    [string]$Version = $(if ($env:AIBEAT_VERSION) { $env:AIBEAT_VERSION } else { "0.7.0" }),
    [string]$InstallDir = $(if ($env:AIBEAT_INSTALL_DIR) { $env:AIBEAT_INSTALL_DIR } else { Join-Path $env:LOCALAPPDATA "aibeat" }),
    [string]$BinDir = $(if ($env:AIBEAT_BIN_DIR) { $env:AIBEAT_BIN_DIR } else { Join-Path $env:LOCALAPPDATA "aibeat\bin" }),
    [string]$CacheDir = $(if ($env:AIBEAT_CACHE_DIR) { $env:AIBEAT_CACHE_DIR } else { Join-Path $env:LOCALAPPDATA "aibeat\cache" }),
    [switch]$RuntimeOnly
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

if ($RuntimeOnly) {
    Write-Host "Notice: AI Beat v0.7+ ships as pure native Go binaries; no Node.js or external runtime is required."
    exit 0
}

if (-not [Environment]::Is64BitOperatingSystem) {
    throw "Unsupported platform: Windows x64 is required."
}

$ReleaseBase = if ($env:AIBEAT_RELEASE_BASE) { $env:AIBEAT_RELEASE_BASE.TrimEnd("/") } else { "https://github.com/tophant-ai/aibeat/releases/download" }
$Platform = "windows-x64"

function Get-Digest([string]$Path, [string]$Algorithm) {
    return (Get-FileHash -LiteralPath $Path -Algorithm $Algorithm).Hash.ToLowerInvariant()
}

function Assert-Digest([string]$Path, [string]$Algorithm, [string]$Expected) {
    $actual = Get-Digest $Path $Algorithm
    if ($actual -ne $Expected.ToLowerInvariant()) {
        throw "$Algorithm verification failed for $Path`nexpected: $Expected`nactual:   $actual"
    }
}

function Receive-File([string]$Url, [string]$Output) {
    $parent = Split-Path -Parent $Output
    New-Item -ItemType Directory -Force -Path $parent | Out-Null
    Invoke-WebRequest -Uri $Url -OutFile $Output -UseBasicParsing
}

$engineDir = Join-Path $InstallDir "versions\$Version\$Platform"
New-Item -ItemType Directory -Force -Path $engineDir, $BinDir, $CacheDir | Out-Null

function Install-Product([string]$Product) {
    $asset = "$Product-$Version-$Platform.exe"
    $assetUrl = "$ReleaseBase/v$Version/$asset"
    $engine = Join-Path $engineDir "$Product.exe"
    $checksumFile = Join-Path $engineDir "$asset.sha256"
    $expectedEngineSha256 = $null

    if ((Test-Path -LiteralPath $engine) -and (Test-Path -LiteralPath $checksumFile)) {
        $checksumText = Get-Content -LiteralPath $checksumFile -Raw
        $match = [regex]::Match($checksumText, '(?i)[0-9a-f]{64}')
        if ($match.Success -and (Get-Digest $engine SHA256) -eq $match.Value.ToLowerInvariant()) {
            $expectedEngineSha256 = $match.Value.ToLowerInvariant()
        }
    }

    if (-not $expectedEngineSha256) {
        $checksumTemp = "$checksumFile.tmp-$PID"
        Receive-File "$assetUrl.sha256" $checksumTemp
        $match = [regex]::Match((Get-Content -LiteralPath $checksumTemp -Raw), '(?i)[0-9a-f]{64}')
        if (-not $match.Success) { throw "Invalid SHA-256 file for $asset." }
        $expectedEngineSha256 = $match.Value.ToLowerInvariant()
        $engineTemp = "$engine.tmp-$PID"
        Receive-File $assetUrl $engineTemp
        Assert-Digest $engineTemp SHA256 $expectedEngineSha256
        Move-Item -LiteralPath $engineTemp -Destination $engine -Force
        Move-Item -LiteralPath $checksumTemp -Destination $checksumFile -Force
    } else {
        Write-Host "Reusing $Product $Version from $engine"
    }

    $binTarget = Join-Path $BinDir "$Product.exe"
    $binTemp = "$binTarget.tmp-$PID"
    Copy-Item -LiteralPath $engine -Destination $binTemp -Force
    Move-Item -LiteralPath $binTemp -Destination $binTarget -Force
    return $binTarget
}

$promptbeatBin = Install-Product "promptbeat"
$agentbeatBin = Install-Product "agentbeat"

Write-Host "AI Beat $Version installed (pure native Go): $promptbeatBin, $agentbeatBin"
Write-Host "Add $BinDir to PATH to run promptbeat and agentbeat."

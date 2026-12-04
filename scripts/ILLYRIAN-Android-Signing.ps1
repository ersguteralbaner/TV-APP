param([switch]$LocalOnly)

$ErrorActionPreference = 'Stop'
$repository = 'ersguteralbaner/TV-APP'
$directory = Join-Path ([Environment]::GetFolderPath('UserProfile')) '.illyrian-iptv'
$keystore = Join-Path $directory 'illyrian.p12'
$config = Join-Path $directory 'signing.properties'

$keytool = Get-Command keytool.exe -ErrorAction SilentlyContinue
if ($keytool) {
    $keytool = $keytool.Source
} else {
    $keytool = Join-Path $env:ProgramFiles 'Android\Android Studio\jbr\bin\keytool.exe'
}
if (!(Test-Path -LiteralPath $keytool)) { throw 'Java keytool fehlt. Installiere Android Studio.' }

$hasKey = Test-Path -LiteralPath $keystore
$hasConfig = Test-Path -LiteralPath $config
if ($hasKey -ne $hasConfig) { throw 'Die vorhandene Signatur ist unvollständig. Stelle beide Dateien aus deiner Sicherung wieder her.' }

if (!$LocalOnly) {
    if (!(Get-Command gh.exe -ErrorAction SilentlyContinue)) { throw 'Installiere die GitHub CLI mit: winget install --id GitHub.cli -e. Öffne anschließend PowerShell neu.' }
    gh auth status --hostname github.com
    if ($LASTEXITCODE -ne 0) { throw 'Melde dich zuerst mit gh auth login bei GitHub an.' }
    $variables = gh variable list --repo $repository --json name,value
    if ($LASTEXITCODE -ne 0) { throw 'GitHub-Variablen konnten nicht gelesen werden.' }
    $registered = $variables | ConvertFrom-Json | Where-Object name -eq 'ANDROID_SIGNING_CERT_SHA256'
    if ($registered -and !$hasKey) { throw 'GitHub hat bereits einen Signaturschlüssel. Stelle die lokale Sicherung wieder her.' }
    if (!$hasKey) {
        $secrets = gh secret list --repo $repository --json name
        if ($LASTEXITCODE -ne 0) { throw 'GitHub-Secrets konnten nicht gelesen werden.' }
        if (($secrets | ConvertFrom-Json) | Where-Object name -like 'ANDROID_SIGNING_*') {
            throw 'GitHub enthält bereits Signaturdaten. Verwende den bisherigen Schlüssel.'
        }
    }
}

if (!$hasKey -and $LocalOnly) { throw 'Richte den Schlüssel zuerst gemeinsam mit GitHub ein oder stelle die lokale Sicherung wieder her.' }
if (!$hasKey) {
    New-Item -ItemType Directory -Force -Path $directory | Out-Null
    $bytes = New-Object byte[] 32
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    $password = -join ($bytes | ForEach-Object { $_.ToString('x2') })
    $env:ILLYRIAN_TEMP_STORE_PASS = $password
    try {
        & $keytool -genkeypair -storetype PKCS12 -keystore $keystore -alias illyrian -storepass:env ILLYRIAN_TEMP_STORE_PASS -keyalg RSA -keysize 3072 -validity 12000 -dname 'CN=ILLYRIAN IPTV'
        if ($LASTEXITCODE -ne 0) { throw 'Der Signaturschlüssel konnte nicht erstellt werden.' }
        Set-Content -LiteralPath $config -Encoding ASCII -Value "password=$password"
    } finally { Remove-Item Env:ILLYRIAN_TEMP_STORE_PASS -ErrorAction SilentlyContinue }
}

$passwordLine = Get-Content -LiteralPath $config | Where-Object { $_ -match '^password=[0-9a-f]{64}$' }
if (@($passwordLine).Count -ne 1 -or !$passwordLine) { throw 'Die lokale Signaturkonfiguration ist ungültig.' }
$password = $passwordLine.Substring('password='.Length)
$env:ILLYRIAN_TEMP_STORE_PASS = $password
$tempCert = [IO.Path]::GetTempFileName()
try {
    & $keytool -exportcert -storetype PKCS12 -keystore $keystore -alias illyrian -storepass:env ILLYRIAN_TEMP_STORE_PASS -file $tempCert | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Der lokale Signaturschlüssel konnte nicht geprüft werden.' }
    $fingerprint = (Get-FileHash -LiteralPath $tempCert -Algorithm SHA256).Hash.ToLowerInvariant()
} finally {
    Remove-Item Env:ILLYRIAN_TEMP_STORE_PASS -ErrorAction SilentlyContinue
    Remove-Item -LiteralPath $tempCert -ErrorAction SilentlyContinue
}
if (!$LocalOnly) {
    if ($registered -and $registered.value -ne $fingerprint) { throw 'Der lokale Schlüssel passt nicht zum registrierten GitHub-Zertifikat.' }
    if (!$registered) {
        gh variable set ANDROID_SIGNING_CERT_SHA256 --repo $repository --body $fingerprint
        if ($LASTEXITCODE -ne 0) { throw 'Der Zertifikat-Fingerabdruck konnte nicht hinterlegt werden.' }
    }
    [Convert]::ToBase64String([IO.File]::ReadAllBytes($keystore)) | gh secret set ANDROID_SIGNING_KEYSTORE_BASE64 --repo $repository
    if ($LASTEXITCODE -ne 0) { throw 'Der Schlüssel konnte nicht als GitHub-Secret hinterlegt werden.' }
    $password | gh secret set ANDROID_SIGNING_STORE_PASSWORD --repo $repository
    if ($LASTEXITCODE -ne 0) { throw 'Das Passwort konnte nicht als GitHub-Secret hinterlegt werden.' }
}
Write-Host "Signatur eingerichtet. Zertifikat SHA-256 $fingerprint"
Write-Host "Sichere beide Dateien aus $directory vertraulich."

param(
    [string]$ProjectDir = (Join-Path ([Environment]::GetFolderPath([Environment+SpecialFolder]::DesktopDirectory)) 'ILLYRIAN-IPTV'),
    [string]$Branch = 'main'
)
$ErrorActionPreference = 'Stop'
$env:PYTHONUTF8 = '1'
$repo = 'https://github.com/ersguteralbaner/TV-APP.git'
$ProjectDir = [IO.Path]::GetFullPath($ProjectDir).TrimEnd('\')
$parent = Split-Path -Parent $ProjectDir
$leaf = Split-Path -Leaf $ProjectDir
$stage = Join-Path $parent ($leaf + '.prepare-' + [Guid]::NewGuid().ToString('N').Substring(0,8))

function Invoke-Checked {
    param([string]$Executable, [string[]]$Arguments)
    & $Executable @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Executable failed (exit $LASTEXITCODE)." }
}

try {
    if (-not (Get-Command git.exe -ErrorAction SilentlyContinue)) {
        throw 'Git for Windows is required: https://git-scm.com/download/win'
    }
    if (Get-Command py.exe -ErrorAction SilentlyContinue) {
        $python = 'py.exe'; $pyArgs = @('-3')
    } elseif (Get-Command python.exe -ErrorAction SilentlyContinue) {
        $python = 'python.exe'; $pyArgs = @()
    } else {
        throw 'Python 3 is required: https://www.python.org/downloads/windows/'
    }
    Invoke-Checked $python ($pyArgs + @('--version'))
    if (Test-Path -LiteralPath $ProjectDir) {
        if (-not (Test-Path -LiteralPath (Join-Path $ProjectDir 'android\settings.gradle.kts'))) {
            throw "Existing folder is not an Android project: $ProjectDir. Choose another -ProjectDir."
        }
        Write-Host 'Close the existing project in Android Studio before updating.' -ForegroundColor Yellow
    }
    New-Item -ItemType Directory -Force -Path $parent | Out-Null
    Write-Host '[1/4] Download current GitHub source...' -ForegroundColor Cyan
    Invoke-Checked 'git.exe' @('-c','core.longpaths=true','clone','--config','core.longpaths=true','--config','core.autocrlf=false','--depth','1','--branch',$Branch,$repo,$stage)

    $oldLocal = Join-Path $ProjectDir 'android\local.properties'
    if (Test-Path -LiteralPath $oldLocal) {
        Copy-Item -LiteralPath $oldLocal -Destination (Join-Path $stage 'android\local.properties') -Force
    }
    Write-Host '[2/4] Check Python dependencies...' -ForegroundColor Cyan
    & $python @pyArgs -c 'import PIL'
    if ($LASTEXITCODE -ne 0) {
        Invoke-Checked $python ($pyArgs + @('-m','pip','install','--user','Pillow>=11.3,<13'))
    }
    Write-Host '[3/4] Prepare pinned Core, branding and sports patches...' -ForegroundColor Cyan
    Invoke-Checked $python ($pyArgs + @((Join-Path $stage 'android\patches\prepare_local.py')))
    if (-not (Test-Path -LiteralPath (Join-Path $stage '.illyrian-local-ready'))) {
        throw 'Project preparation did not complete.'
    }
    Write-Host '[4/4] Update files in the existing Desktop project...' -ForegroundColor Cyan
    # Keep local settings and build outputs. Do not copy the temporary clone's Git metadata.
    $copyArgs = @(
        $stage, $ProjectDir, '/E', '/COPY:DT', '/DCOPY:D', '/R:2', '/W:1', '/XJ', '/NP',
        '/XD', '.git', '.gradle', '.idea', '.kotlin',
        (Join-Path $stage 'android\app\build'),
        (Join-Path $stage 'android\build'),
        (Join-Path $stage 'android-core\build'),
        '/XF', '.git', 'local.properties', '.illyrian-local-ready'
    )
    & robocopy.exe @copyArgs
    $copyResult = $LASTEXITCODE
    if ($copyResult -ge 8) {
        throw "Robocopy failed (exit $copyResult). Close Android Studio and retry the update. Some files may already have been copied."
    }
    # Remove obsolete, explicitly owned app sources when this Android branch removes media capture.
    if (Test-Path -LiteralPath (Join-Path $stage 'android/patches/remove_media_capture.py')) {
        $removedMediaSources = @(
            'android/app/src/main/java/tv/own/owntv/features/downloads/DownloadWatchPrompt.kt',
            'android/app/src/main/java/tv/own/owntv/features/downloads/DownloadsScreen.kt',
            'android/app/src/main/java/tv/own/owntv/features/downloads/DownloadsViewModel.kt',
            'android/app/src/main/java/tv/own/owntv/features/live/ScheduleRecordingDialog.kt',
            'android/app/src/main/java/tv/own/owntv/features/recordings/RecordingsScreen.kt',
            'android/app/src/main/java/tv/own/owntv/features/recordings/RecordingsViewModel.kt',
            'android/app/src/main/java/tv/own/owntv/features/settings/RecordingSettingsScreen.kt',
            'android/app/src/main/java/tv/own/owntv/features/shell/components/PillNamedTitles.kt',
            'android/app/src/main/java/tv/own/owntv/player/RecordingBadge.kt',
            'android/app/src/main/java/tv/own/owntv/player/RecordingConflict.kt'
        )
        foreach ($relativePath in $removedMediaSources) {
            $oldSource = Join-Path $ProjectDir $relativePath
            if ((Test-Path -LiteralPath $oldSource -PathType Leaf) -and -not (Test-Path -LiteralPath (Join-Path $stage $relativePath))) {
                Remove-Item -LiteralPath $oldSource -ErrorAction Stop
            }
        }
    }

    # Android Core is an included Gradle build and needs its own SDK location.
    $appProperties = Join-Path $ProjectDir 'android\local.properties'
    $coreProperties = Join-Path $ProjectDir 'android-core\local.properties'
    $sdkLine = $null
    if (Test-Path -LiteralPath $appProperties) {
        $sdkLine = Get-Content -LiteralPath $appProperties | Where-Object { $_ -match '^\s*sdk\.dir\s*=' } | Select-Object -Last 1
    }
    if (-not $sdkLine) {
        $sdkCandidates = @($env:ANDROID_HOME, $env:ANDROID_SDK_ROOT)
        if ($env:LOCALAPPDATA) { $sdkCandidates += (Join-Path $env:LOCALAPPDATA 'Android\Sdk') }
        $sdk = $sdkCandidates | Where-Object { $_ -and (Test-Path -LiteralPath $_ -PathType Container) } | Select-Object -First 1
        if ($sdk) {
            $sdkLine = 'sdk.dir=' + ($sdk.Replace('\', '/'))
            Add-Content -LiteralPath $appProperties -Value $sdkLine
        }
    }
    if ($sdkLine) {
        $coreLines = @()
        if (Test-Path -LiteralPath $coreProperties) {
            $coreLines = @(Get-Content -LiteralPath $coreProperties | Where-Object { $_ -notmatch '^\s*sdk\.dir\s*=' })
        }
        Set-Content -LiteralPath $coreProperties -Value ($coreLines + $sdkLine)
    } else {
        Write-Warning 'Android SDK location missing. Configure it before syncing the app and Android Core.'
    }
    Copy-Item -LiteralPath (Join-Path $stage '.illyrian-local-ready') -Destination $ProjectDir -Force

    Write-Host 'READY FOR ANDROID STUDIO' -ForegroundColor Green
    Write-Host (Join-Path $ProjectDir 'android')
    Remove-Item -LiteralPath $stage -Recurse -Force -ErrorAction Continue
    exit 0
} catch {
    Write-Host "UPDATE FAILED: $($_.Exception.Message)" -ForegroundColor Red
    if (Test-Path -LiteralPath $stage) { Write-Host "Staging folder retained: $stage" }
    exit 1
}

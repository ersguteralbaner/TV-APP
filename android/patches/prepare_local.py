"""Prepare a fresh ILLYRIAN checkout for Android Studio on Windows or Linux.
Reuse the reviewed CI preparation code so local builds do not silently use the unpatched Core.
Run from the checkout root: python android/patches/prepare_local.py
"""
from pathlib import Path
import os
import re
import subprocess
import sys
import textwrap

root = Path(__file__).resolve().parents[2]
os.chdir(root)
workflow = (root / ".github/workflows/android-request.yml").read_text(encoding="utf-8")
step = workflow.split("- name: Prepare pinned Core with ILLYRIAN companion branding", 1)[1].split("- name: Verify bundled TMDB key", 1)[0]
tag = re.search(r"--branch\s+([^\s]+)\s+https://github\.com/ahXN00/OwnTV_Core\.git", step)[1]
sha = re.search(r'git -C android-core rev-parse HEAD\)" = "([0-9a-f]{40})"', step)[1]
core = root / "android-core"
if core.exists():
    raise SystemExit("Expected a fresh checkout without android-core. Use the Desktop updater.")
subprocess.run(["git", "-c", "core.longpaths=true", "clone", "--config", "core.autocrlf=false",
                "--config", "core.longpaths=true", "--depth", "1", "--branch", tag,
                "https://github.com/ahXN00/OwnTV_Core.git", str(core)], check=True)
actual = subprocess.check_output(["git", "-C", str(core), "rev-parse", "HEAD"], text=True).strip()
if actual != sha:
    raise SystemExit("Pinned Core SHA mismatch: " + actual)

# The shared CI Python heredoc contains TMDB, Home, language ranking and companion changes.
match = re.search(r"(?ms)^ {10}python3 - <<'PY'\n(.*?)^ {10}PY[ \t]*$", step)
if not match:
    raise SystemExit("CI preparation format changed. No partial project will be published.")
code = textwrap.dedent(match[1])
exec(compile(code, "<CI prepare pinned Core>", "exec"), {"__name__": "__main__"})

# Adapt compile SDK to an existing local SDK, exactly as CI does when API 37 is unavailable.
sdk_candidates = [os.getenv("ANDROID_HOME"), os.getenv("ANDROID_SDK_ROOT")]
if os.getenv("LOCALAPPDATA"):
    sdk_candidates.append(str(Path(os.environ["LOCALAPPDATA"]) / "Android" / "Sdk"))
local_properties = root / "android/local.properties"
if local_properties.exists():
    for line in local_properties.read_text(encoding="utf-8", errors="replace").splitlines():
        if line.startswith("sdk.dir="):
            sdk_candidates.insert(0, line.split("=", 1)[1].replace(r"\:", ":").replace(r"\\", "\\"))
sdk = next((Path(p) for p in sdk_candidates if p and Path(p).is_dir()), None)
if sdk:
    platforms = sdk / "platforms"
    api37 = any((platforms / v / "android.jar").exists() for v in ("android-37", "android-37.0"))
    api36 = (platforms / "android-36/android.jar").exists()
    if not api37 and api36:
        for relative in ("android/app/build.gradle.kts", "android/baselineprofile/build.gradle.kts",
                         "android-core/core/build.gradle.kts", "android-core/player-core/build.gradle.kts"):
            p = root / relative
            p.write_text(p.read_text(encoding="utf-8").replace("version = release(37)", "version = release(36)"), encoding="utf-8")
        print("Using installed Android API 36.")
    elif not api37:
        print("Android API 37 or 36 is not installed; install the SDK in Android Studio before compiling.")
else:
    print("Android SDK not located; Android Studio can configure it.")

for patch in ("apply_sports.py", "remove_media_capture.py", "apply_branding.py"):
    subprocess.run([sys.executable, str(root / "android/patches" / patch)], cwd=root, check=True)

# Relative composite-build path remains correct after the staging folder is moved.
props = root / "android/gradle.properties"
lines = [line for line in props.read_text(encoding="utf-8").splitlines() if not line.startswith("owntv.corePath=")]
lines.append("owntv.corePath=../android-core")
props.write_text("\n".join(lines) + "\n", encoding="utf-8")
(root / ".illyrian-local-ready").write_text(actual + "\n", encoding="utf-8")
print("Local Android project prepared:", root / "android")

"""Disable offline media jobs in the pinned Android Core while preserving installed databases."""
from pathlib import Path
import re

core = Path("android-core/core/src/main")
sources = core / "java/tv/own/owntv/core"

for package, prefix in (("download", "Download"), ("recording", "Recording")):
    manager = sources / package / f"{prefix}Manager.kt"
    text = manager.read_text()
    text, count = re.subn(r"(?ms)^    init \{\n.*?^    }\n\n", "", text, count=1)
    if count != 1:
        raise ValueError(f"{manager}: expected queue initialization")
    if prefix == "Recording":
        text, count = re.subn(
            r"(?ms)^    suspend fun applyRules\(\) = withContext\(Dispatchers.IO\) \{\n.*?^    }\n",
            "    suspend fun applyRules() = Unit\n",
            text,
            count=1,
        )
        if count != 1:
            raise ValueError(f"{manager}: expected recording rule scheduler")
    manager.write_text(text)

    worker = sources / package / f"{prefix}Worker.kt"
    text, count = re.subn(
        r"(?ms)^    override suspend fun doWork\(\): Result = coroutineScope \{\n.*?^    }\n",
        "    override suspend fun doWork(): Result = Result.success()\n",
        worker.read_text(),
        count=1,
    )
    if count != 1:
        raise ValueError(f"{worker}: expected offline media worker")
    worker.write_text(text)

manifest = core / "AndroidManifest.xml"
text, count = re.subn(
    r'(?s)        <!-- A recording is due\..*?(?=        <!-- Programme reminders:)',
    "",
    manifest.read_text(),
    count=1,
)
if count != 1:
    raise ValueError("Expected recording receivers in Core manifest")
manifest.write_text(text)

catalogue = sources / "menu/ContentMenus.kt"
text, count = re.subn(r'^    MenuActionRef\((?:"record"|"schedule_record"|DOWNLOAD_ACTION),.*\n', "", catalogue.read_text(), flags=re.M)
if count != 5:
    raise ValueError(f"{catalogue}: expected five recording and download actions")
catalogue.write_text(text)

navigation = sources / "nav/MainSection.kt"
text = navigation.read_text()
entry = "            if (hasMovies || hasSeries) add(DOWNLOADS)\n"
if entry not in text:
    raise ValueError(f"{navigation}: expected download capability")
navigation.write_text(text.replace(entry, "").replace("SERIES, DOWNLOADS, EPG", "SERIES, EPG"))


# Remove the reviewed action keys that the menu patch deleted.
safe_literals = Path("android-core/tools/i18n/safe_literals.txt")
lines = safe_literals.read_text(encoding="utf-8").splitlines(keepends=True)
removed = {"record", "schedule_record"}
safe_literals.write_text("".join(
    line for line in lines
    if not any(line.rstrip("\n").endswith(f"ContentMenus.kt\t{action}") for action in removed)
), encoding="utf-8")

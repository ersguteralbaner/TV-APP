from pathlib import Path
import re
from PIL import Image, ImageOps, ImageChops

# Display resources only. Preserve identifiers, protocol names, legal notices,
# and the names of genuinely external projects/services.
app = Path('android/app/src/main')
core = Path('android-core/core/src/main')
assets = app / 'res/drawable-nodpi'
icon = Image.open(assets / 'illyrian_icon.png').convert('RGBA')
wordmark = Image.open(assets / 'illyrian_wordmark.png').convert('RGBA')
banner = Image.open(assets / 'illyrian_banner.png').convert('RGBA')
external = {
    'settings_language_help_translate',
    'settings_language_contribution_description',
    'settings_language_contribution_qr_description',
    'settings_metadata_shared_worker_description',
    'settings_metadata_fair_share',
    'settings_open_subtitles_access_priority',
}
resources = re.compile(r'(<(string|plurals|string-array)\b[^>]*\bname="([^"]+)"[^>]*>)(.*?)(</\2>)', re.S)
brand = re.compile(r'(?<![A-Za-z0-9_./@-])OwnTV(?![A-Za-z0-9_]|-backup\b|\.(?:com|org|net|apk|own)\b)')
count = 0

def replace_resource(m):
    global count
    if m[3] in external or re.search(r'license|copyright|attribution|third_party|credit', m[3], re.I):
        return m.group()
    parts = re.split(r'(<[^>]+>|https?://[^\s<"]+)', m[4])
    for i in range(0, len(parts), 2):
        parts[i] = brand.sub('ILLYRIAN IPTV', parts[i])
    body = ''.join(parts)
    count += int(body != m[4])
    return m[1] + body + m[5]

for root in (app, core):
    for p in (root / 'res').glob('values*/*.xml'):
        s = p.read_text(encoding='utf-8')
        updated = resources.sub(replace_resource, s)
        if updated != s:
            p.write_text(updated, encoding='utf-8')

def fit(img, dims, fraction=1.0, bg=(0, 0, 0, 0)):
    w, h = dims
    fitted = ImageOps.contain(img, (max(1, round(w*fraction)), max(1, round(h*fraction))), Image.Resampling.LANCZOS)
    out = Image.new('RGBA', dims, bg)
    out.alpha_composite(fitted, ((w-fitted.width)//2, (h-fitted.height)//2))
    return out

# Replace the original bitmap artwork while preserving sizes and resource IDs.
images = 0
for root in (app, core):
    for p in (root / 'res').glob('*/*.png'):
        name = p.stem
        if not name.startswith('owntv_'):
            continue
        with Image.open(p) as old:
            dims = old.size
        if name.startswith('owntv_banner'):
            art = fit(banner, dims, bg=(9,12,15,255))
        elif name.startswith('owntv_splash_name') or name == 'owntv_wordmark':
            art = fit(wordmark, dims)
        elif name.startswith('owntv_icon_') and name.endswith('_foreground'):
            art = fit(icon, dims, .58)
        else:
            continue
        art.save(p)
        images += 1

# Give all existing splash and mark resource IDs the supplied ILLYRIAN artwork.
# The static splash replaces the upstream animated mark.
for p in (core / 'res/drawable').glob('owntv_*.xml'):
    name = p.stem
    if not name.startswith(('owntv_mark_', 'owntv_splash_', 'owntv_wordmark_')):
        continue
    raw = p.read_text()
    w = re.search(r'android:width="([0-9.]+)dp"', raw)
    h = re.search(r'android:height="([0-9.]+)dp"', raw)
    dims = (round(float(w[1])*3) if w else 324, round(float(h[1])*3) if h else 324)
    if name in ('owntv_mark_play', 'owntv_mark_play_small', 'owntv_wordmark_tv'):
        art = Image.new('RGBA', dims)
    elif name == 'owntv_wordmark_own':
        art = fit(wordmark, dims)
    else:
        art = fit(icon, dims, .62 if name.startswith('owntv_splash_') else 1.0)
    target = core / 'res/drawable-xxhdpi' / (name + '.png')
    target.parent.mkdir(exist_ok=True)
    art.save(target)
    p.unlink()
    images += 1

# Status bar and Android themed icons require a monochrome alpha mask.
r, g, b, a = icon.split()
light = ImageChops.lighter(ImageChops.lighter(r,g),b).point(lambda v: 255 if v >= 120 else 0)
mono = Image.new('RGBA', icon.size, 'white')
mono.putalpha(ImageChops.multiply(light,a))
for name in ('owntv_notification','owntv_icon_monochrome'):
    p = core / 'res/drawable' / (name + '.xml')
    if not p.exists():
        continue
    raw = p.read_text()
    w = re.search(r'android:width="([0-9.]+)dp"', raw)
    h = re.search(r'android:height="([0-9.]+)dp"', raw)
    dims = (round(float(w[1])*3) if w else 324, round(float(h[1])*3) if h else 324)
    fit(mono, dims, .75 if name.endswith('monochrome') else .95).save(core / 'res/drawable-xxhdpi' / (name+'.png'))
    p.unlink()
    images += 1

assert 'ILLYRIAN IPTV beenden?' in (core / 'res/values-de/strings_content.xml').read_text(encoding='utf-8')
assert count > 100 and images > 30, (count, images)
print('Branding resources:', count, 'text entries;', images, 'images')

# Use the branded accent only when the user has not selected a custom colour or preset.
settings = core / 'java/tv/own/owntv/core/settings/SettingsRepository.kt'
settings_text = settings.read_text()
old_accent = 'val customAccent: Flow<String> = prefsFlow { it[Keys.ACCENT_CUSTOM] ?: "" }'
new_accent = '''val customAccent: Flow<String> = prefsFlow { prefs ->
        prefs[Keys.ACCENT_CUSTOM] ?: if (prefs[Keys.ACCENT] == null) "#BD0809" else ""
    }'''
assert settings_text.count(old_accent) == 1
# Preserve launcher aliases for upgrades while ignoring icon choices in older preferences and backups.
old_icon = 'val appIcon: Flow<AppIcon> = prefsFlow { prefs -> AppIcon.fromStored(prefs[Keys.APP_ICON]) }'
fixed_icon = 'val appIcon: Flow<AppIcon> = prefsFlow { AppIcon.DEFAULT }'
assert settings_text.count(old_icon) == 1
settings.write_text(settings_text.replace(old_accent, new_accent).replace(old_icon, fixed_icon))


safe_literals = Path("android-core/tools/i18n/safe_literals.txt")
with safe_literals.open("a", encoding="utf-8") as inventory:
    inventory.write("1\ttechnical\tcore/src/main/java/tv/own/owntv/core/settings/SettingsRepository.kt\t#BD0809\n")

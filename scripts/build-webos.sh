#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
root="$PWD"
id=$(python3 -c 'import json;print(json.load(open("webos/appinfo.json"))["id"])')
version=$(python3 -c 'import json;print(json.load(open("webos/appinfo.json"))["version"])')
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
app="$work/data/usr/palm/applications/$id"
svc="$work/data/usr/palm/services/$id.service"
pkg="$work/data/usr/palm/packages/$id"
mkdir -p "$app" "$svc" "$pkg" "$work/control" "$root/dist"
cp -a webos/. "$app/"
rm -rf "$app/service" "$app/tests"
cp -a webos/service/. "$svc/"
cp webos/packageinfo.json "$pkg/"
if [[ -n "${TMDB_API_KEY:-}" ]]; then
  APP_DIR="$app" python3 - <<'PY'
import os,re,pathlib
key=os.environ['TMDB_API_KEY']
if not re.fullmatch(r'[0-9a-fA-F]{32}',key): raise SystemExit('Invalid TMDB v3 API key format')
p=pathlib.Path(os.environ['APP_DIR'])/'extra.js'
s=p.read_text(); s,n=re.subn(r"const bundledTMDB186='[^']*'",lambda _:f"const bundledTMDB186='{key}'",s); assert n==1;p.write_text(s)
PY
fi
if [[ -n "${ILLYRIAN_BSD_TOKEN:-}" ]]; then
  APP_DIR="$app" SERVICE_DIR="$svc" python3 - <<'PY_INJECT'
import os
import pathlib
import re

token = os.environ['ILLYRIAN_BSD_TOKEN']
if not re.fullmatch(r'[0-9a-fA-F]{40}', token):
    raise SystemExit('Invalid Bzzoiro Sports Data token format')
for directory, name in [('APP_DIR', 'bsd238.js'), ('SERVICE_DIR', 'service.js')]:
    source = pathlib.Path(os.environ[directory]) / name
    original = source.read_text()
    configured, count = re.subn(r"const bsdKey238=''", f"const bsdKey238='{token}'", original)
    if count != 1:
        raise SystemExit(f'Missing BSD token placeholder in {name}')
    source.write_text(configured)
PY_INJECT
fi
printf 'Package: %s\nVersion: %s\nArchitecture: all\nMaintainer: Community port\nDescription: ILLYRIAN IPTV webOS community port\nSection: misc\nPriority: optional\n' "$id" "$version" > "$work/control/control"
printf '2.0\n' > "$work/debian-binary"
tar -C "$work/control" -czf "$work/control.tar.gz" .
tar -C "$work/data" -czf "$work/data.tar.gz" .
output="$root/dist/ILLYRIAN_IPTV_webOS_${version}.ipk"
rm -f "$output"
(cd "$work" && ar r "$output" debian-binary control.tar.gz data.tar.gz)
ar t "$output"

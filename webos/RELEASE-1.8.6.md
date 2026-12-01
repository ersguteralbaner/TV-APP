# OwnTV webOS 1.8.6 RC

- Complete OwnTV Core SportsCatalog (119 competitions, 15 sports), independently selectable per profile. Original TV-style two-column picker, ordered enabled leagues, remote control and long-OK reorder. Existing selections retained; new profiles start with no followed leagues, as in SportsConfig.kt.
- Native temporary LAN playlist setup inspired by OwnTV Companion and TiviBro: QR or local HTTP address, six-digit PIN, five-minute expiry, local TV confirmation before import. No PC helper. Port 8089 preferred, ephemeral fallback. HTTP is not encrypted. Only use on trusted LAN; do not forward port. Native webOS service and actual LAN reachability still require hardware testing.
- User-supplied TMDB v3 API key embedded as default for all profiles. Explicit custom key or worker remains optional; clear these to use the bundled key. Key is extractable from package and source; private distribution only. Live API authentication not verified.
- Tests: Node HTTP pairing and expiry, 10 Node scripts including regressions, Chromium simulated TV pairing and sports picker navigation. No real LG device test or official SDK validation.

# ILLYRIAN IPTV 2.1.1 – Home language preference

- Automatic Home shelves: German first, then MULTI, then English. Uses recognizable provider title tags or category prefixes, not TMDB original language. Other and unidentified languages excluded. Explicit favorites and history unchanged; no catalogue filtering outside Home.
- Recent additions deduplicated by normalized title and year; order based on newest dated eligible variant, playback chooses preferred language. Different translations or missing years can prevent deduplication. No audio-track probing; provider labels may be inaccurate, MULTI may not contain German.
- Same app/service IDs, storage format, launcher icons and other functionality.
- Language unit tests, Home Chromium test with simulated TMDB and persistent storage integration passed. No LG hardware or real provider test.

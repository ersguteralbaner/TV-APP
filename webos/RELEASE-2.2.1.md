# ILLYRIAN IPTV 2.2.1 – EPG Performance Engine

- Streaming XMLTV parser in Web Worker, inspired by TiviBro; exact/unique alias lookup retained. Plain XML and gzip through native relay; browser gzip where supported.
- Default 12 h past / 3 days future; optional catch-up up to 14 days with 20% archive budget; adjustable retention. Approximate aggregate 24 MiB programme budget for two providers, descriptions shortened and limits reported. Very large feeds may be incomplete. XMLTV channel declarations normally precede programmes; late name-only matches may be missing.
- Separate atomic native cache per profile/source, capped native cache total 96 MiB; chunked IndexedDB fallback. Old legacy EPG entry removed only after new save. No change to playlist storage format or app ID.
- Automatic downloads deferred during fullscreen before network phase; already-running downloads continue off-thread. Xtream short EPG for selected live channel when full guide lacks now, if provider supports it. No full per-channel priority scheduler.
- Tests: Node synthetic 300,000 records, gzip relay, native EPG cache restart, existing playlist persistence and relay tests; actual Chromium Worker on opaque origin and app module initialization. Actual IndexedDB persistence, regular webOS startup, LG hardware and provider calls not verified. Manually repacked IPK.

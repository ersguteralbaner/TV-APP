# OwnTV webOS 1.8.0 RC
- Optional OLED idle overlay, separate paused-video and idle timers, first interaction consumed; moving dim logo. Does not power off panel or guarantee burn-in prevention. Native video plane overlay behavior requires TV test.
- Optional failover after existing retry attempts, up to two alternative exact normalized-name live streams per failure chain. Name matches are heuristic, not verified broadcast equivalence. No changes to sport matching.
- In-memory bounded 200-event diagnostic log, media/engine/buffer and connectivity snapshot, JSON export. No URL, username, title, raw exception or token included. Export support depends on webOS browser.
- Tests: stability180, sports170, buffer110, core100, core90, storage90 (mock), relay120, advanced160; all passed on development host. JavaScript syntax checked outside bundled vendors. No TV, SDK or real playback test. No new catalog memory architecture or native screen-off implementation.

# OwnTV webOS 1.9.6 – Channel Drawer

Based on OwnTV 5.2.2 `ChannelListOverlay.kt`, `LiveStage.kt` and `OwnTVShell.kt`.
- Left overlay: playing channel's source and category, 720 px wide, 20 px horizontal margin, 22 px vertical margin (1920×1080 design). Right overlay: history, 760 px wide.
- 84 px rows, 76×54 px provider logos with neutral fallback; channel numbers if enabled and provided, EPG title/time remaining/progress when available, favorite and current-channel indicators.
- Only 10 visible rows mounted; up to 64 recently removed row/image elements reused in the current overlay session. Browser HTTP caching remains provider-dependent; failed logos are temporarily suppressed. No persistent disk logo cache.
- Up/down and CH paging; OK selects and closes as in Android's shell; Back or horizontal arrow dismisses. Android's additional outward category-browser action is not ported in this change.
- Ordinary player HUD hidden while the drawer is open; closing the drawer does not exit fullscreen. Existing streaming engines and other settings unchanged.

Tests: `tests/drawer196.py` and `tests/navigation190.py` passed in desktop Chromium with synthetic data and mocked stream playback. Actual LG G3 rendering, provider logos and native remote behavior remain unverified. Package built from the existing 1.9.5 IPK structure without LG SDK validation.

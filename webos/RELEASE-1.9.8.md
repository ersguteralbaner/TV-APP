# OwnTV webOS 1.9.8 – Home & YouTube

- Home uses the same VOD cards (196×294 at 1920×1080), rating and progress, and cinematic TMDB hero (1400×720) as Movies and Series. No poster-as-backdrop fallback.
- Hide horizontal/vertical scrollbar chrome on Home while retaining scrolling. Remote moves across rows and restores selection.
- Trailer button next to cast, labelled Trailer abspielen.
- Loopback HTTP page for the official YouTube IFrame API, actual local origin, strict-origin-when-cross-origin referrer policy and error codes. Existing direct embed remains fallback if the service is unavailable. YouTube native controls remain accessible.
- Tests: Home, VOD, navigation, relay, local YouTube route. Real YouTube and LG hardware untested; embedding restrictions may still apply.

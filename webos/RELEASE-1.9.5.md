# OwnTV webOS 1.9.5 RC — Cinematic VOD

Based on 1.9.4. Original references: OwnTV 5.2.2 `VodStage.kt`, `MoviesScreen.kt`, `SeriesScreen.kt`, `TrailerPlayerScreen.kt`; OwnTV Core `TitleNormalizer.kt`, `TitleMatchScorer.kt`, `TmdbProvider.kt`, `TrailerKeys.kt`.

- Cinematic 1400×720 backdrop, 260 ms settle, 420 ms crossfade, provider backdrop fallback; never stretch a poster as a backdrop.
- TMDB title normalization and localized/original title confidence with year, threshold 0.6. Metadata requests fall back to the existing network service when direct access fails. Details request adds videos and images with preferred language/English/no language.
- Localized title artwork (text fallback) and up to six cast photos and names in the hero. Full cast remains in media details.
- Trailer action in movie/series context menus (including series episode view), only when trailers exist. Ranked YouTube trailer/teaser keys, maximum four. Fullscreen iframe, Back closes, external browser fallback. Actual embedded YouTube playback on file-origin webOS may be blocked by YouTube; external browser launch is not hardware verified.
- Existing remote navigation, virtual grids, playback and other modules preserved.

Tests: `tests/vod195.py` passed with mocked metadata, image responses and YouTube iframe; `tests/navigation190.py` and `tests/fields194.py` passed. No live TMDB, YouTube or LG hardware verification. The configured private TMDB key remains embedded; do not distribute the package publicly.

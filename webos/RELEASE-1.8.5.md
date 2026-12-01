# 1.8.5 – VOD stop & remote text navigation
- Exiting fullscreen movies, episodes or catch-up stops the session, saves position, destroys the player engine, invalidates pending callbacks, clears the media source and resets selection. Live TV retains preview behavior.
- Up/down moves focus out of editable text fields using the existing spatial navigation, scoped to the current dialog where appropriate. Left/right and text editing are unchanged; select and range controls retain native behavior.
- Hardware testing on LG G3 and its native on-screen keyboard remains necessary.

# 2.3.15
- Numbered broadcaster matching uses normalized bounded phrases anywhere in channel name.
- Sequential ten-game summary, BSD and playlist ranking prefetch. Ranking sliced into 100-channel batches; detail opening no longer waits for full scan. Five-minute summary/rank cache, invalidation on source/profile/EPG/config changes.
- Device/live API testing outstanding.
- Automatically focus and preview the first suggested channel once per match view; background prefetch never starts streams.

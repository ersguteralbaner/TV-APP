# 2.3.5 – Buffer-aware VOD recovery

- Recoverable HLS/MPEG-TS network errors no longer immediately discard buffered video.
- HLS attempts in-place loader recovery, up to two times per recovery episode.
- Escalation requires lack of actual playback progress; 12 seconds with empty buffer, up to 25 seconds with buffer.
- Retry the same engine/path twice before falling back; replenish retry budget after 60 seconds of progress.
- Detect premature end when known duration is available; preserve resume position.
- Expose recovery state in existing diagnostics. Native fatal media errors cannot always preserve the buffer.
- Simulated recovery tests only; LG device validation pending.

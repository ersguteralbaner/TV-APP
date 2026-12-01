# OwnTV webOS 1.8.2 RC – Fullscreen HUD auto-hide

Based on 1.8.1. The fullscreen HUD (title, diagnostic info, seekbar, all control buttons) hides after 3000 ms of input inactivity. OK/arrow input or Magic Remote mouse motion brings it back. The first OK/arrow press only reveals the hidden HUD. Open player dialogs remain visible until closed, then the timer restarts. Hiding does not pause playback or change tracks. Back still exits fullscreen when no dialog is open. Preview behavior and TS-first engine selection are unchanged.

Chromium regression tests: tests/hud182.py, tests/back181.py and tests/tune181.cjs passed. Actual LG remote and media playback not retested in this environment.

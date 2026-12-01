# OwnTV webOS 1.9.9 – Persistent Storage

- Native local webOS service stores profile metadata and catalogue data separately outside the installed application.
- Existing browser data is migrated when available; IndexedDB remains a fallback.
- Manually trigger persistence in Einstellungen → Speicher & Stabilität → Jetzt dauerhaft sichern.
- Playlist import waits for storage completion; failed saves surface an error.
- The service uses a token-protected loopback endpoint and atomic manifest replacement. Credentials remain unencrypted on device.
- Tested with a simulated Luna connection and local service restart, using 142,838 synthetic catalogue entries. No actual LG update or filesystem permission test performed.
- Preserve the original application ID and do not uninstall before updating. Data already lost cannot be recovered by this release.

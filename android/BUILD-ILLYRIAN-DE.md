# ILLYRIAN IPTV Android TV – Entwicklungsstand 2.3.3-alpha
Native Basis: OwnTV 5.2.2 (GPL-3.0; Original-Lizenz und Herkunft beibehalten). Core/player-core bleiben auf dem vom Original gepinnten Maven-Stand 1.0.71. Kein WebView-Port. Noch keine kompilierte APK und kein Nachweis der Funktionsgleichheit mit webOS 2.3.3.

Änderungen: eigenständige Android-App-ID tv.illyrian.iptv, Launcher-Icon, TV-Banner, Splash-Ressourcen, sichtbares Hauptbranding, Versionsvorgaben. Automatische Original-App-Updates und manuelle Downloadfunktion im TV-Dialog deaktiviert. Upstream-Publishing-Workflows entfernt. Originale Quellen und Lizenz bleiben erhalten. Weitere Original-Markenhinweise in Einstellungen, Bibliotheksressourcen oder Companion-Seiten können noch vorhanden sein. App-Icon-Farbwahl ist optisch auf das ILLYRIAN-Logo vereinheitlicht. TMDB-Schlüssel nicht in diesen Fork übernommen; die originale Konfiguration bleibt verfügbar.

## Windows-Build
1. Android Studio installieren und Projektordner öffnen. JDK 25, Android SDK Platform 37 und passende Build Tools installieren (Versionen gemäß Originalprojekt). Netzwerkzugriff für Gradle 9.8.2, Google Maven, Maven Central und OwnTV Maven nötig.
2. In PowerShell im Projektordner: ` .\gradlew.bat :app:assembleStandardDebug ` (ARM64 + ARMv7, Android 8+). Für x86_64-Emulator: ` .\gradlew.bat :app:assembleX86_64Debug `.
3. APK unter app/build/outputs/apk/standard/debug/ suchen. Debug-Build ist nur für Tests. Für dauerhaft aktualisierbare Releases eigenen stabilen Signaturschlüssel verwenden.
4. APK via ADB installieren: `adb install -r <APK-Pfad>`; auf TV testen.

## Prüfungen vor Veröffentlichung
- Gradle-Sync, Manifest-Merge, Kotlin-Kompilierung, APK-Signatur und Launcher testen.
- D-Pad, Zurück, Lang-OK, Player TS/HLS/HEVC, QR, EPG, Sport, TMDB, Profile und Kategorieverwaltung testen.
- WebOS-spezifische Anpassungen (DE/MULTI/EN-Priorität, Home-Reihen, Statusanzeige, Versionsauswahl im Kontextmenü, individuelle Performance- und Speicherlogik) einzeln mit Android-Original vergleichen und fehlende Funktionen portieren.
- Keine automatische Übernahme von LG-Playlists; Android hat eigene Datenbank. Import/Export-Kompatibilität prüfen.

Build in dieser Umgebung versucht: Gradle-Download scheitert mit UnknownHostException services.gradle.org; SDK fehlt, Google-Download ebenfalls nicht erreichbar. Kein Android-Laufzeittest durchgeführt.

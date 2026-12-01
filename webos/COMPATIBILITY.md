# OwnTV webOS 1.0.0 RC — Funktionsvergleich

Grundlage: bereitgestellte Archive OwnTV 5.2.2 (README.md, extras/USER_GUIDE.md, Kotlin-Dateistruktur und die jeweils relevanten Module), OwnTV_Core-main und der webOS-Quellcode 0.9.0. Der Vergleich deckt die dokumentierten Hauptfunktionen und ausgewählte Integrationspfade ab, nicht jede einzelne der über 1.100 Kotlin-Dateien. Keine Android-Binärdateien oder Schriftdateien hinzugefügt. Original-App-ID der webOS-Reihe beibehalten.

| Originalfunktion | webOS-Stand 1.0.0 RC | Einschränkung |
|---|---|---|
| M3U URL/Datei | Implementiert | Relative URLs für URL-Import; Anbieter/CORS abhängig |
| Xtream live/VOD/series | Implementiert | Unvollständige Aktualisierung mit vorhandenen VOD/Serien wird abgebrochen; keine realen Provider getestet |
| Stalker/Ministra | Experimentell | Live-TV über JS-Dienst; kein VOD/Serien/EPG |
| Playlist-/Kategorienverwaltung | Teilweise | Umbenennen, Verbergen, Verschieben, Bereinigen; kein vollständiges Sortieren/Zusammenführen wie Android |
| QR+PIN Setup | Experimentell | TV-LAN-Dienst oder PC-Helfer; HTTP unverschlüsselt; LG-Service nicht getestet |
| XMLTV / Guide | Teilweise | Quellbezogener Cache, Zeitachse, Versatz, eindeutiger Namensfallback; keine vollständige Mehrfach-EPG-Quellenverwaltung pro Playlist, keine manuelle Senderzuordnung |
| Sport-Hub | Implementiert mit Einschränkungen | ESPN, Kalender, Tabellen, Details, EPG-Suche; externe APIs und reale Senderzuordnung ungetestet, keine garantierten Übertragungsrechte |
| TMDB | Implementiert mit Einschränkungen | Eigener API-Key/Worker; keine gebündelten Schlüssel; Trending/Trailer/volle Sprachabdeckung fehlen |
| Live/VOD/Serien-Player | Teilweise | HTML5/native webOS Wiedergabe; keine portierten mpv/ExoPlayer-Engines, kein automatisches Engine-Fallback; tatsächliche Codecs, HDR, Audio, Untertitel abhängig von TV |
| Wiedergabefortschritt | Teilweise | VOD/Episodenpositionen, kein vollständiger Android-Continue-Watching-Katalog, kein Auto-Next |
| Catch-up / Timeshift | Experimentell | Anbieterarchiv bzw. seekable Stream; kein lokaler Puffer, keine vollständigen Originaldialoge |
| Multiview | Experimentell | Zweiter stummer Stream; nicht vier Kanäle; Hardware-/Anbieterlimit ungetestet |
| DRM, Frame-Rate-Matching, Audio-Boost | Fehlt | Kein Widevine/ClearKey-Import, keine native Steuerung |
| Aufnahmen / geplante Aufnahmen / Downloads | Fehlt | Keine Aufnahme-/Download-Engine |
| Profile / PIN / gesperrte Kategorien | Teilweise | App-interne Sperre; keine vollwertige Kids-Sicherheit, keine Profile-Startmodi wie Original; Web Crypto erforderlich |
| Backup / Restore | Teilweise | JSON oder verschlüsseltes webOS-Backup; Android-Import nur ausgewählte ungeschützte Metadaten; keine vollständige .own-Kompatibilität |
| Geräte-Sync | Teilweise | Manueller Dateitransfer, keine automatische LAN-Synchronisation / Discovery |
| Design | Teilweise | Stage-Farben/SVG, Layouts, Rail, Fokus, Dialoge, eigene Hintergründe; keine pixelgenaue Parität und keine eingebetteten Originalschriften |
| Fernbedienung | Teilweise | D-Pad, langer OK-Druck, Back; keine vollständige Belegung von 26 Aktionen, Sprachsuche oder TV-spezifischen Medienereignissen |
| Sprachen | Teilweise | Deutsche UI; TMDB-Sprache einstellbar; keine 26 UI-Sprachen/RTL wie Original |
| Performance | Teilweise | IndexedDB, virtuelle Live-/Such-/Favoritenlisten; VOD-Raster und EPG paginiert; Kataloge vollständig im RAM |
| Netzwerk/Sicherheit | Teilweise | Timeouts und GET-Retry; kein eigener DNS, keine sichere lokale Credential-Ablage, keine In-App-Updates oder vollständige Fehlerlog-Exportfunktion |

## Reproduzierbare Tests dieser Version

- `node tests/core90.cjs`: 100.000 synthetische M3U-Einträge, EPG-Zeitlookup, virtuelles Fenster.
- `node tests/storage90.cjs`: simulierte IndexedDB-Transaktionen, Migration, Rollback, Restore, Metadaten-Speicherung, Löschung.
- `node tests/core100.cjs`: relative M3U-URLs, ungültige URLs, eindeutige/mehrdeutige XMLTV-Aliase, Backup-Validierung, Archiv-URL.
- `python tests/performance90.py`: Chromium, 100.000 synthetische Kanäle, 11 initiale DOM-Zeilen, Suche, Navigation, Kontextmenü, keine erfassten JS-Fehler.
- `python tests/integration100.py`: Chromium mit synthetischen Antworten; verspätete Serienantwort, persistente Episodenansicht, XMLTV-Aliase, fehlgeschlagene Xtream-Aktualisierung, Profilwechsel; keine erfassten JS-Fehler.
- Syntaxprüfung via `node --check` für App-/Service-JS; JSON-/ZIP-/IPK-Struktur geprüft. Paket manuell als ar/tar erstellt; nicht mit LG SDK zertifiziert.

Nicht getestet: reguläre Origin-Navigation (durch Browserumgebung blockiert), tatsächliche IndexedDB-Persistenz, Web-Crypto im TV-Kontext, LG SDK-Installation, TV-Dienst/QR, externe ESPN/TMDB-/IPTV-APIs, reale Videowiedergabe, Multiview, PIN-Schutz auf Gerät, visuelle Pixelgleichheit. Browser-Tests injizieren Code in about:blank. Die früheren Testskripte für einen HTTP-Server sind im Quellcode belassen, aber nicht als bestandene Tests dieser Version gezählt.

## Installationsprüfung auf LG G3

1. Vor dem Update verschlüsseltes Backup anlegen und sichern. Bestehende Version nicht deinstallieren, wenn die Daten erhalten bleiben sollen.
2. IPK mit webOS Dev Manager installieren; App-ID tv.own.owntv.webos.community.
3. App-Start, Profile, PIN, Einstellungen und App-Neustart testen.
4. Berechtigte M3U-/Xtream-Quelle importieren, Guide aktualisieren, Sender auswählen, Vollbild/Back und Fortschritt testen.
5. Sportereignis mit bekanntem EPG-Treffer öffnen; anschließend TMDB mit eigenem API-Zugang prüfen.
6. QR am TV erstellen und im eigenen LAN testen; falls Dienst nicht startet, PC-Helfer als Fallback.
7. Wenn Fehler auftreten: genaue Aktion, Fehlertext, TV/webOS-Version und ggf. Screenshot notieren. Keine Passwörter, API-Keys, Playlist-URLs mit Zugangsdaten oder Backup-Dateien öffentlich teilen.

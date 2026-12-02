# ILLYRIAN IPTV – Entwicklungsstand zum 3. Dezember 2026

Geprüfter GitHub-Stand: [`main` bei `e0a331b`](https://github.com/ersguteralbaner/TV-APP/commit/e0a331b404237bab69c800681a455536aef9baea). Als funktionale Referenz diente der entpackte Inhalt des LG-webOS-IPK 2.3.23 aus dem Projektverlauf.

| Plattform | Quellstand | Nachweis |
| --- | --- | --- |
| LG webOS | GitHub 2.3.3, Referenz-IPK 2.3.23 | In den Paketmetadaten geprüft. Der GitHub-Baum enthält weder `bsd238.js` noch `remote237.js`. Auch Sport-, Home-, Player-, Start- und Dienstdateien unterscheiden sich. |
| Android TV | GitHub 2.3.24, Standard-VersionCode 20324 | Der neueste bei der Prüfung gelistete Android-Build und Release gehört zu 2.3.23. Für den geprüften Commit gab es keinen Workflow-Lauf und für 2.3.24 keinen passenden Git-Tag. [Letzter erfolgreicher Build](https://github.com/ersguteralbaner/TV-APP/actions/runs/46954315583) |
| Windows | Zielordner `Desktop\ILLYRIAN-IPTV` | Vorbereitung in einem frischen Checkout erfolgreich. Der Stand des Windows-Ordners und der Gradle-Sync in Android Studio sind ungeprüft. |

## Funktionsabgleich

| Bereich | Im Code nachgewiesen | Offene Abnahme |
| --- | --- | --- |
| BSD und Sport | IPK 2.3.23 fragt alle Länder in einer paginierten Abfrage ab, gleicht Sender und Senderfamilien mit der Playlist ab und priorisiert DE, EN, Mannschaftsländer, Rest. Androids vorbereiteter Core enthält Kotlin-Code für BSD-Pagination, Teilergebnisse, Playlist-Abgleich, Länderpriorität, EPG-/Event-Nachweise und Senderalternativen. Der Match-Screen enthält Länderfilter und Vorschausteuerung. | Dieselben Antwort- und Playlist-Fixtures auf beiden Plattformen ausführen. Trefferreihenfolge, Senderfamilien, leere und teilweise Antworten, Abbruch der Vorabfrage, Suchpriorität des ausgewählten Spiels und Vorschau prüfen. Erster OK-Druck startet die Vorschau, zweiter OK-Druck öffnet Vollbild, Zurück führt zur Vorschau. |
| ESPN | Der Android-Core verwendet `EspnParser.kt`. webOS lädt und verarbeitet Sportdaten in seinen JS-Modulen. | Liga-, Team- und Spielzuordnung, Zeitzonen und Fallback bei fehlenden BSD-Treffern mit denselben Spielen prüfen. |
| EPG | webOS verwendet `epg221.js` und einen Worker. Android verwendet native EPG-Quellen, Matching und Guide-Priorisierung im gepinnten Core. | XMLTV/Xtream, deaktivierte Quellen, Zeitversatz, Quellenreihenfolge und EPG-Treffer in Sport mit denselben Daten prüfen. |
| TMDB und Home | Android enthält Code für Weiterschauen, TMDB-Trends und Home-Kontextmenüs mit Trailer bei verfügbarer Videokennung. Die Vorbereitung patcht den TMDB-/Playlist-Abgleich und die Priorität DE → MULTI → EN. Das Referenz-IPK enthält einen abweichenden Home- und Startpfad. | Weiterschauen über den Empfehlungen, sichtbare Empfehlungen für Filme und Serien, korrekte Titel-/Jahreszuordnung, Verhalten bei fehlenden Metadaten und HTTP 429 sowie Fokus beim Schließen eines Trailers prüfen. |
| Playlists und Kategorien | webOS enthält Module für Kategorien und Versionen. Android enthält native Ansichten für Quellen, Kategorien sowie Film- und Serienversionen. Die Plattformen verwenden getrennte Implementierungen. | Zwei Playlists mit gleichen Titeln und unterschiedlichen Sprachversionen verwenden. DE → MULTI → EN als Vorauswahl und übrige Fassungen als Alternativen prüfen. Kategorien in Mehrfachauswahl aus- und wieder einblenden und den Zustand nach Neustart kontrollieren. |
| Fernbedienung | Android hat Lang-OK-Handler auf mehreren Home-Reihen und bedingte Trailer-Menüpunkte. Das IPK enthält zusätzliche webOS-Fernbedienungs- und Fokuslogik gegenüber GitHub 2.3.3. | D-Pad, OK, Lang-OK, Zurück und Fokus-Wiederherstellung vom Home-Bildschirm über Menüs bis zum Player auf LG webOS und Android TV prüfen. |

Die Plattformen haben derzeit separate JavaScript- und Kotlin-Implementierungen. Ein gemeinsamer Satz von Testfällen soll identische Eingaben, fachliche Regeln und erwartete Ergebnisse absichern. Änderungen an App-ID, Playlist- und Profildaten, Favoriten, Weiterschauen und Wiedergabe gehören in die Update-Abnahme.

## Ausgeführte Prüfungen

- `python3 android/patches/prepare_local.py` lief in einem frischen Checkout erfolgreich. Das Skript hat den gepinnten OwnTV-Core bei `0b60ef6d25e03a24193f1a5680cb239816fd8625` ausgecheckt und die CI-Patches angewendet. Die integrierte Empfehlungskapazitätsprüfung meldete 10.201 synthetische Kombinationen.
- Der lokale Android-Build stoppte beim Download von Gradle 9.8.2 mit „Network is unreachable“. Auf dem Prüfsystem fehlte außerdem ein Android-SDK. APK und Android-Laufzeit stehen zur Abnahme aus.
- Im GitHub-webOS-Quellstand bestanden 17 von 18 Node-Testdateien, einschließlich Sportkern, EPG und Medientest mit einer synthetischen MPEG-TS-Datei. `language211.cjs` bricht im Testaufbau mit `ReferenceError: $ is not defined` ab. Die 28 Playwright-Tests waren durch das fehlende Chromium-Programm blockiert.
- Der Vergleich des IPK 2.3.23 war eine Paket- und Quellcodeprüfung. Live-Anfragen und Gerätetests auf LG und Android TV stehen aus.

## Android Studio unter Windows

Git, Python 3, JDK 25 und Android Studio mit Android SDK installieren. Die CI bevorzugt API 37. Die lokale Vorbereitung kann auf ein vorab installiertes API 36 umstellen. In einem frischen Checkout im Projektstamm ausführen:

```powershell
py -3 android/patches/prepare_local.py
```

Danach den Unterordner `android` in Android Studio öffnen, JDK 25 als Gradle-JDK wählen und synchronisieren. Das Build-Target für ARM-Android-TV ist `:app:assembleStandardDebug`, für einen x86_64-Emulator `:app:assembleX86_64Debug`. Das Vorbereitungsskript erwartet einen frischen Checkout ohne `android-core`. Ein vorhandenes Desktop-Projekt zuerst mit dem frischen Checkout vergleichen, insbesondere bei lokalen Änderungen.

## Nächste Änderungen nach Priorität

1. webOS 2.3.23 aus dem Referenzpaket als reproduzierbaren Quellstand übernehmen. App- und Dienstdateien mit dem Paket abgleichen, Zugangsdaten aus dem öffentlichen Quellstand heraushalten und danach den IPK-Build und bestehende Update-Daten prüfen.
2. Android 2.3.24 bauen und mit gemeinsamen Fixtures zuerst Sport-Sendersuche, Länderreihenfolge und Vorschau sowie Home-Lang-OK und Fokus prüfen.
3. EPG, TMDB, Playlist-Varianten und Kategorien anhand derselben Testdaten weiter angleichen. Ergebnisse der Gerätetests und bekannte Fehler hier pro Version nachtragen.

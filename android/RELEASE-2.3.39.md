# ILLYRIAN IPTV Android TV 2.3.39

- Lokale und GitHub-Builds verwenden denselben dauerhaft hinterlegten APK-Signaturschlüssel. GitHub prüft den Zertifikat-Fingerabdruck vor der Veröffentlichung.
- Zur einmaligen Einrichtung unter Windows dient `scripts/ILLYRIAN-Android-Signing.ps1`. Das Skript benötigt Android Studio und die angemeldete GitHub CLI mit Schreibzugriff auf das Repository.
- Die Dateien `illyrian.p12` und `signing.properties` liegen gemeinsam im Ordner `%USERPROFILE%\.illyrian-iptv`. Beide vertraulich sichern und auf weiteren Build-PCs wiederherstellen.
- Beim Umstieg von den bisher getrennt signierten APKs ist eine einmalige Neuinstallation nötig. Für spätere Updates dieselbe App-ID und Signatur sowie einen gleichen oder höheren Versionscode verwenden.

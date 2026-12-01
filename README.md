# ILLYRIAN IPTV
Privates Entwicklungsrepository für Android TV / Google TV und LG webOS.

- `android/`: native Android-Basis (OwnTV 5.2.2, ILLYRIAN 2.3.3 Alpha)
- `webos/`: ILLYRIAN IPTV 2.3.3
- `.github/workflows/build.yml`: CI-Builds

Builds: GitHub Actions → Build ILLYRIAN IPTV → Run workflow oder Push nach main. Artefakte erscheinen beim jeweiligen Lauf. Android erzeugt eine Debug-APK; die Funktionsgleichheit mit webOS ist noch nicht bestätigt. Für dauerhafte Updates einen stabilen eigenen Signaturschlüssel einrichten. IPK wird mit ar/tar erstellt; kein offizieller LG-SDK-Test. Original-Lizenzen bleiben in den jeweiligen Ordnern erhalten.

Der private TMDB-Schlüssel wurde aus dem webOS-Quellcode entfernt. Optional als Repository-Secret `TMDB_API_KEY` hinterlegen (wird beim IPK-Build eingebettet und ist aus dem IPK auslesbar) oder in den App-Einstellungen eintragen. Keine Zugangsdaten committen.

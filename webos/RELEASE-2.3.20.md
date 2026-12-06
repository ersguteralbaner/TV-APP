# 2.3.20 – BSD: eine internationale Senderabfrage

- Kein separater DE-Request. Alle Länder gemeinsam mit limit=200; Folgeseiten nur bei next.
- Länderkennungen erhalten, lokale Priorität DE → EN → Mannschaftsländer → Rest.
- Sequenzielles Precaching für zehn Spiele unverändert.
- Bei fehlgeschlagenen Folgeseiten bleiben bereits empfangene Sender für das offene Spiel verfügbar; kein vollständiger Ergebnis-Cache.
- Fehlergrund in der BSD-Statuszeile.
- Bei Auswahl eines nicht vorbereiteten Spiels wird die laufende BSD-Hintergrundabfrage aktiv abgebrochen, das ausgewählte Spiel ohne Warteschlangenpause abgefragt und die Vorabladung danach wieder aufgenommen. Native webOS-Dienstabfragen sind abbrechbar.

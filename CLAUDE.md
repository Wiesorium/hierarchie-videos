# Hinweise für Claude

Dieses Repo erzeugt Martins Hierarchologie-Reels. Für einen Videolauf gilt `RUNBOOK.md` Schritt für Schritt.
Storyboards folgen `STORYBOARD.md`, Inhalte und Ton `STYLE.md`. Keine MP3/MP4 committen.
Seit 6.12.2026 kommen die Videos aus Martins Schulängste-Tabelle (Abhakliste `tools/schulaengste.py`, Stand in
`state/schulaengste.json`). Gepostet wird über Postiz mit `tools/postiz_post.py` (RUNBOOK Schritt 7): jedes Video wird
eingeplant, drei Plätze pro Tag, Videos einer Angst mindestens zwei Tage auseinander (`tools/kalender.py`).
Engine-Änderungen immer mit dem Beispiel in `episodes/_beispiel-das-abgemalte-zeichen` testen (`tools/fake_voice.py` + `build.py render`).

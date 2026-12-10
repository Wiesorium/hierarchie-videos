# Täglicher Lauf: Schulangst-Reihe aus Martins Tabelle

Diese Anleitung führt die geplante Aufgabe aus (täglich gegen 4:44 und 19:44 Uhr Wiener Zeit). Martin ist dabei nicht
anwesend: Nicht nachfragen, sondern die vernünftigste Entscheidung treffen und sie am Ende in einem Satz nennen.
Am Ende steht immer eine Nachricht an Martin mit `SendUserMessage`, auch wenn etwas schiefging.

**Martins Vorgabe vom 6.12.2026:** Die Videos kommen aus seiner Tabelle „Schulängste – Situationen und wie sie sich
ausdrücken“ (Google Sheets `1H8xkwoPlh-Ot97LatK4SD_3TsoDXzY29aKaiE1PSkiI`, Blatt „Schulängste“). Eine Zeile ist eine
Angst, jede gefüllte Zelle in den Winkel-Spalten (meist sieben: „Ich (ohne Reveal)“, „Andere sind besser (z. B. Max)“,
„Zeige Insuffizienzen auf (Mitschüler)“, „Zeige Insuffizienzen auf (Lehrerin)“, „Reaktion Mitschüler“, „Zukunftslabel“,
„Versagensangst vor Eltern“) ist ein Kinderzitat und wird ein eigenes Video. Pro Tag eine Angst: der Morgenlauf macht die
ersten vier Videos, der Abendlauf den Rest. Die Reihenfolge der Ängste ist die Relevanz (Video-Score, dann Kursrelevanz,
dann Häufigkeit). Jedes fertige Video wird gleich eingeplant: drei Plätze pro Tag (Vormittag 09:30, Mittag 12:30,
Nachmittag 16:30), die Videos einer Angst mindestens zwei Tage auseinander, auf Instagram hierarchologie, TikTok
hierarchologe, YouTube Wiesorium und X Wiesorium. Ein Lauf läuft ohne Freigaben durch: Skript → Stimme → Video → Posten.

`state/ideas.json` ruht, solange die Tabelle läuft.

## 0. Vorbereiten (2 Minuten)

1. Repo holen: `add_repo` mit `Wiesorium/hierarchie-videos` und `access: "push"`, dann die Clone-Anweisung aus dem Ergebnis
   ausführen und danach `bash setup.sh`.
2. Netz prüfen, **bevor** Credits ausgegeben werden:
   `curl -sS -m 20 -o /dev/null -w "%{http_code}\n" https://elevenlabsusercontent.com/` – eine Zahl wie 403/404 heißt erreichbar.
   `000` mit „CONNECT tunnel failed“ heißt gesperrt. Dann **keine Stimme erzeugen**: die Skripte und Storyboards des Pakets
   trotzdem schreiben, in `state/episodes.json` mit `"status": "wartet auf Stimme"` eintragen, committen und pushen und Martin
   schreiben, dass `elevenlabsusercontent.com` als erlaubte Domain fehlt (claude.ai → Einstellungen → Capabilities bzw.
   Netzwerkzugriff der Umgebung der geplanten Aufgabe). Lauf beenden. Der nächste Lauf macht mit diesen Episoden weiter,
   wenn die Domain offen ist; sonst sagt er es Martin nur kurz noch einmal und schreibt nichts auf Vorrat.
3. `STYLE.md` und `STORYBOARD.md` lesen. Im Produktions-Doc (Claude Docs, Projekt `a83f7a69-31ce-4e4b-a050-9b71528447a9`)
   die Abschnitte „Arbeitsweise“ und „Feste Vorgaben“ lesen (`mcp__Claude_Docs__read` mit
   `{"kind": "search", "blocks": {"first": "mvv29m4cc9a.57", "last": "mvv29m4cc9a.220848"}}` auf Knoten `51a3d00d-1e64`,
   bei geändertem Doc einfach nach „Feste Vorgaben“ suchen). Dort steht der Rehook-Katalog (Nr. 1–42). Steht dort etwas
   Neueres als in STYLE.md, gilt das Doc; die Schulangst-Regeln in diesem RUNBOOK (6.12.2026) gelten vor älteren Regeln
   zu „drei Videos pro Thema“ oder „drei Hook-Varianten“.

## 1. Tabelle einlesen und das Paket wählen

1. **Zuerst offene Arbeit:** Steht in `state/episodes.json` ein Eintrag mit `"status": "wartet auf Stimme"`, diese Episoden
   übernehmen und dort weitermachen (Schritt 4). Dann kein neues Paket anfangen.
2. Tabelle lesen: Google-Sheets-Connector `get_values` mit `spreadsheetId` `1H8xkwoPlh-Ot97LatK4SD_3TsoDXzY29aKaiE1PSkiI`,
   `range` `Schulängste!A1:Z400`. Das Ergebnis ist groß und landet meist in einer Datei (der Pfad steht im Ergebnis);
   sonst das JSON mit Write in `scratch/tabelle.json` speichern. Dann:
   `python3 tools/schulaengste.py sync <Datei>`.
   Fehlt der Sheets-Connector: Google-Drive-Connector `download_file_content` mit derselben ID und
   `exportMimeType: "text/csv"` (exportiert das erste Blatt), base64 nach `scratch/tabelle.csv` dekodieren und so einlesen.
   Klappt beides nicht: mit dem Stand in `state/schulaengste.json` weiterarbeiten und es Martin am Ende sagen.
3. `python3 tools/schulaengste.py naechste --max 4` gibt das Paket als JSON: die Angst (Zeile, Kategorie, Score), die Hauptfigur
   (`kind`), die schon fertigen Videos dieser Angst und bis zu vier offene Winkel mit Zitat (`jetzt_machen`, mit Nummer `nr`).
   Eine angefangene Angst kommt immer zuerst. Steht dort `"fertig": true`, ist die Tabelle durch: keine Videos machen,
   Martin Bescheid geben.
4. **Hauptfigur:** Ist `kind` leer (erstes Video dieser Angst), eine Figur festlegen, die zur Angst passt: Vorname, Alter (zur
   Situation passend, z. B. Volksschule 6–10, Mittelschule/Gymnasium 10–14, Jugendliche 14–17), Schulstufe, Familie mit Namen
   (Mama, Papa oder andere Bezugspersonen, Geschwister), Lehrerin mit Namen, Banknachbar, Aussehen (Haare, Farbe des
   Shirts). Jede Angst bekommt ein neues Kind (andere Namen als in den letzten Reihen, Mädchen und Buben abwechseln).
   Speichern: `python3 tools/schulaengste.py kind --zeile <N> "Lena, neun, 3. Klasse VS; Mama Sabine, Papa Tom, Bruder Jakob (6);
   Lehrerin Frau Berger; Banknachbar Max; braune Zöpfe, gelbes Shirt"`.
   Ist `kind` gesetzt, die `script.md` der schon fertigen Videos dieser Angst lesen und Figur, Orte und Look übernehmen.
5. CTA: pro Video der passende aus dem CTA-Katalog in STYLE.md (folgen, teaser, teilen, kommentieren, nachricht, kurs-bio,
   eltern). Im Paket steht bei `schon_fertig`, welche CTAs diese Angst schon hatte; innerhalb einer Angst abwechseln und
   mindestens einmal teilen, kommentieren und kurs-bio.

## 2. Skripte schreiben (erst alle Videos des Pakets, dann weiter)

Jeder Winkel ist ein eigenes Video, einzeln geschrieben, vertont und gerendert. Erst alle Skripte des Pakets schreiben,
damit jedes Video eine eigene Einsicht und eigene Rehooks bekommt. Ordner je Video:
`episodes/JJJJ-MM-TT-morgen-<slug>` oder `…-abend-<slug>` (Uhrzeit des Laufs), `<slug>` aus dem Titel.

**So wird ein Video gebaut (Martins Methode):**

- **Start mitten in der Situation mit dem Satz des Kindes.** Der erste gesprochene Satz (Audio-Hook) ist das Zitat aus der
  Zelle, wörtlich und **höchstens sechs Wörter**; ist es länger, ist der Hook sein stärkstes zusammenhängendes Stück – am
  besten das mit einer sichtbaren Handlung, einem Ort oder Ding, gern eine Weigerung – und der Rest kommt im Lock-In.
  Ab Bild 1 Nahaufnahme auf das Kind mit klarer Gefühlslage und Sprechblase, schon in Bewegung. Die Text-Karte (höchstens
  sechs Wörter, zwei Zeilen) ergänzt die Stimme und wiederholt sie nicht: sie nennt, was auf dem Spiel steht oder gleich
  passiert, nicht nur Ort und Zeit. Regeln und Zahlen: STYLE.md, „Einstieg: die ersten 20 Sekunden“ (10.12.2026).
- **Gleich danach der erste Rehook:** wer das sagt, wie alt, wo und wann – „Lena ist neun. Montag, halb acht, im Flur.“ Das
  Alter kommt immer in den ersten Sätzen. **Spätestens im dritten Satz (etwa Sekunde 8) eine Wendung**, die hängen lässt
  („Warum, weiß er selbst nicht.“). **Die Kerneinsicht kommt bis etwa Sekunde 20**: im ersten Satz von Block 1, nach höchstens
  etwa 55 gesprochenen Wörtern.
- **Der Winkel bestimmt die Szene und die Bezugsperson:**

  | Winkel | Szene und Bezugsperson |
  | --- | --- |
  | Ich (ohne Reveal) | Nur das Kind und sein Gefühl; der Grund wird am Anfang nicht verraten (offene Schleife). Die Zerlegung deckt auf, in welcher Schublade die Angst wirklich wohnt. |
  | Andere sind besser (z. B. Max) | Vergleich mit einem Mitschüler (Max oder ein anderer Name). Max' Stärke hat eigene Schubladen darunter; das Kind vergleicht sein Unten mit Max' Oben. |
  | Zeige Insuffizienzen auf (Mitschüler) | Die Angst, dass die anderen Kinder sehen, was fehlt. Szene in der Klasse oder Pause. |
  | Zeige Insuffizienzen auf (Lehrerin) | Die Angst, dass die Lehrerin es merkt oder schimpft. Szene mit der Lehrerin. |
  | Reaktion Mitschüler | Was die Mitschüler tun oder sagen (oder nicht tun). Szene in Klasse, Gang oder Pausenhof. |
  | Zukunftslabel | Das Kind klebt sich ein Etikett für die Zukunft auf („Ich bin einfach kein …“). Das Etikett hängt ganz oben, darunter liegen einzelne Erlebnisse, die man neu sortieren kann. |
  | Versagensangst vor Eltern | Die Angst, Mama oder Papa zu enttäuschen. Szene zu Hause. |

  Neue Spalten in der Tabelle sinngemäß behandeln: die Bezugsperson aus dem Spaltennamen nehmen.
- **Hierarchologisch zerlegen:** oben die große Angst oder das große Wort („Schule“, „Mathe“, „Ich bin schlecht“), darunter
  die Schubladen bzw. Knoten mit den konkreten Teilen, ganz unten Erlebnisse, Dinge und Personen, die das Kind schon
  kennt oder kann (goldene Fäden). Die Angst wohnt meist nur in einer Schublade; die wird gefunden und bekommt einen kleinen,
  konkreten Schritt. Jedes Video der Reihe hat eine eigene Einsicht, die zum Winkel passt (nicht siebenmal dieselbe).
- **Immer wieder re-hooken:** zwischen allen Blöcken ein Rehook aus Martins Katalog (Nummer ins Skript schreiben), im Lauf und
  in der Reihe abwechseln; in den ersten zwei Sekunden eine offene Schleife, die später aufgelöst wird.
- **Aufbau nach dem Script-Guide (STYLE.md):** Hook (Kinderzitat) → Lock-In mit Alters-Rehook → Block 1 → Rehook 1 → Block 2 →
  Rehook 2 → Block 3 → Closing-Frage → CTA aus dem Katalog. Hauptteil etwa 140–200 Wörter, Zahlen als Wort.
- **CTA passend wählen** (Katalog und Regeln in STYLE.md): z. B. Wiedererkennen → folgen, die Reihe geht weiter → teaser
  auf einen Winkel, der noch kommt, Video zum Weiterschicken → teilen, leicht beantwortbare Frage → kommentieren, Methode
  deutlich gezeigt → kurs-bio (Minikurs, Link in Bio, kein Preis), Eltern-Winkel → eltern. Im Skript den Typ notieren.
- **Ton:** warm, einfach, urteilt nie über Kind, Eltern, Lehrerin oder Mitschüler. Ehrlich bleiben, nichts versprechen. Bei
  schweren Themen (Mobbing, Krankheit, Trennung, Gewalt) einen Satz, dass man sich Hilfe holen darf (Lehrerin,
  Schulpsychologie, Beratungsstelle).

`script.md` je Video wie bisher (Kopf mit Datum/Lauf, Reihe „<Angst>“, „Video <nr> von <gesamt>: <Winkel>“, Zitat aus der
Tabelle, Figur, Einsicht in Knoten, Rehooks mit Nummern; dann Erste 3 Sekunden, Hook-Tabelle, Skript mit Bildideen).
Vor dem Weitermachen gegenlesen: startet es mit dem Zitat? Hook höchstens sechs Wörter und konkret? Text-Karte nennt, was auf
dem Spiel steht? Alter früh? Wendung spätestens im dritten Satz? Kerneinsicht nach höchstens etwa 55 Wörtern? Bezugsperson des
Winkels sichtbar? Knoten klar? Rehooks zwischen allen Blöcken?

## 3. Storyboard bauen (je Video)

`storyboard.json` nach STORYBOARD.md, die Vorlage ist die letzte Episode mit Kinderzitat (z. B.
`episodes/2026-12-06-morgen-ueber-den-kasten-spring-ich-nicht/storyboard.json`). **Ein Hook pro Video, Schlüssel `"a"`**
(`"label": "Kinderzitat"`). Vier bis fünf Szenen: Szene der Geschichte → Knoten/Schrank mit der Einsicht → (Moll-Szene beim
Problem) → Auflösung. Acht Treffer auf Schlüsselwörtern. Anker sind Wortfolgen aus dem Skript, ohne Zahlen.
Wiedererkennung: Figuren, Orte und Farben der Reihe gleich halten; das Knoten-Design wie in den anderen Videos.
Dann `python3 engine/build.py <EP> tts` – schreibt `tts.json` mit den genauen Texten für die Stimme.

## 4. Stimme erzeugen (ElevenLabs-Connector `mcp__ElevenLabs__*`)

Fehlen dort `creative_create_flow`, `creative_generate_speech` oder `creative_transcribe_audio`, die gleichnamigen Werkzeuge des
eingeschränkten Connectors (`mcp__ElevenLabs-…__*`, nur Sprache) nehmen; Ablauf und Parameter sind gleich.

Genau ein Take pro Text (`generations_count: 1`), nie einen Aufruf wiederholen (jeder kostet Credits).

1. Ein `creative_create_flow` pro Lauf mit Namen „<Angst> – Videos <von>–<bis>“.
2. Je Video `creative_generate_speech` zweimal auf diesem Flow: `prompt` = `tts.json` → `main` und `hooks.a`;
   `voice_id: "xJgIGF3FqMGNm9nOnrvZ"`, `model_id: "eleven_v4"`, `generations_count: 1`.
3. `creative_get_flow_run_status` mit den session_ids, bis alles fertig ist (zwischendurch 20–30 s warten).
   Download mit `curl -sS -m 120 -o <EP>/audio/main.mp3 "<url>"` und `<EP>/audio/hook-a.mp3`. Mit `ffprobe` prüfen, dass jede
   Datei Ton hat.
4. Wortzeiten je Video: `creative_add_flow_asset_node` (modality `audio`, generation_id des Hauptteils), dann
   `creative_transcribe_audio` mit `connect_from: [node_id]`, `model_id: "eleven_scribe_v1"`. Mit `creative_get_flow_run_status`
   warten. Die Wörter (`transcripts[0].words` mit text/start/end, oder die Datei hinter `words_download_url`) als
   `<EP>/audio/words.json` im Format `{"words": [{"text", "start", "end", "type": "word"}]}` speichern.
5. Reichen die Credits nicht (Fehlermeldung), nichts erzwingen: was fertig ist, fertig machen, Martin schreiben, wie viele
   fehlen, Lauf beenden.

## 5. Prüfen und rendern (je Video)

1. `python3 engine/build.py <EP> check` – meldet fehlende Anker mit Vorschlägen. Anker anpassen, bis es durchläuft.
2. Das Kontaktblatt `<EP>/qa/contact-a.png` mit Read ansehen. Auf Überlappungen, abgeschnittene Texte, leere Bilder,
   Elemente im oberen Bereich (y < 450) achten und das Storyboard korrigieren. Bei Bedarf einzelne Bilder rendern:
   `node engine/render.mjs <EP>/work/resolved-a.json --variant a --png 300,900 --out <EP>/qa/stills`.
3. `python3 engine/build.py <EP> render` (etwa 1–2 Minuten). Im Bericht prüfen: Datei mit Video und Audio, Lautheit −14 LUFS
   (±0,5), Dauer 45–100 s.
4. Aus der MP4 sechs Bilder ziehen und ansehen
   (`ffmpeg -i <mp4> -vf "fps=1/12,scale=270:480,tile=6x1" -frames:v 1 <EP>/qa/final.png`).

## 6. Captions (je Video)

`<EP>/captions.json` schreiben (`titel`, `cta`, `instagram`, `youtube_titel`, `youtube_beschreibung`, `linkedin`, `tiktok`, `x`)
nach den Regeln in STYLE.md, dann `python3 tools/add_caption.py <EP>`. `x` ist der Text für X (Wiesorium): höchstens 280
Zeichen mit zwei Hashtags, keine Links – das Zitat, eine Zeile Einsicht, die Frage.

## 7. Abhaken, posten, festhalten (je Video, in der Reihenfolge der Nummern)

1. `state/episodes.json`: Eintrag oben anfügen (datum, slot morgen/abend, ordner, slug, titel, `reihe` „<Angst>“,
   `angst` (genau der Text aus der Tabelle), `zeile`, `winkel`, `winkel_nr`, `zitat`, `hook_typ` „Kinderzitat“, `cta` (Typ), cta_text,
   hooks, dauer, flow_url, `"status": "fertig"`).
2. Abhaken: `python3 tools/schulaengste.py fertig --zeile <N> --winkel "<Winkel>" --ordner <Ordner> --titel "<Titel>" --cta <Typ>`.
3. **Posten:** `python3 tools/postiz_post.py <Ordner>` – plant das Video auf Instagram hierarchologie, TikTok hierarchologe,
   YouTube Wiesorium und X Wiesorium ein. Das Skript sucht selbst den ersten freien Platz (Vormittag 09:30, Mittag 12:30,
   Nachmittag 16:30, Wiener Zeit), frühestens morgen und mindestens zwei Tage nach dem letzten Video derselben Angst; belegte
   Plätze liest es aus Postiz und aus `state/episodes.json`. Es lädt das MP4 in voller Qualität über `api.postiz.com` hoch,
   trägt das Ergebnis unter `"postiz"` ein und hakt das Video in `state/schulaengste.json` als eingeplant ab. Es legt nichts
   doppelt an. Videos einer Angst immer in der Reihenfolge der Nummern posten. Überblick: `python3 tools/kalender.py`.
   Schlägt es fehl (z. B. 401/403, „CONNECT tunnel failed“ oder der Kalender ist nicht lesbar): höchstens einmal neu
   versuchen, dann nicht weiter probieren, sondern Martin sagen, was fehlt. Die Videos sind trotzdem fertig und abgehakt
   und gehen per `SendUserFile` an Martin; ein späterer Lauf kann sie nicht nachposten (MP3/MP4 liegen nur in diesem Lauf).
4. **Gleich sichern:** nach jedem eingeplanten Video committen und pushen (Storyboard, Skript, tts.json, captions, words.json,
   state – keine MP3/MP4), damit der Haken nicht verloren geht, falls der Lauf später abbricht:
   `git add -A && git commit -m "Schulangst: <Angst> – Video <nr>: <Titel>" && git -c push.negotiate=true push origin main`.

Nach allen Videos des Laufs (erst wenn alles gepusht ist):

5. **Tabelle abhaken:** `python3 tools/schulaengste.py spalte --zeile <N>` gibt Zelle und Text; mit dem Sheets-Connector
   `update_values` in genau diese Zelle schreiben (Spalte „Videos (automatisch)“, z. B. „✓ 7/7 Videos · Lena · online
   7.12.–19.12.2026“). Sonst nichts in der Tabelle ändern. Ohne Sheets-Connector: überspringen und Martin sagen.
6. Google Drive: die `captions.md` der Videos des Laufs in eine Datei in den Ordner „Hierarchie-Videos“
   (ID `1vuUTAMKfdyS9zqHCiM_xE3WyDc8lckOO`) hochladen (`mcp__Google_Drive__create_file`, `textContent`, Titel
   `<datum>-<morgen|abend>-<angst-slug>-captions`). Die Videos selbst passen nicht durch den Drive-Connector.
7. Produktions-Doc: am Ende einen Abschnitt `## Fertig (automatisch): <Angst> – Videos <von>–<bis>` anfügen mit Datum, Figur,
   je Video Winkel, Zitat, Titel, Rehooks, CTA und Sendetermin (Docs-Tool `update`, `insert` mit `{"kind": "root"}`, `"side": "end"`).
8. `SendUserFile` mit den MP4s des Laufs (`display: "attach"`, `status: "proactive"`) und einer Zeile Kontext.
9. Zum Schluss `SendUserMessage` an Martin, kurz und ohne Fachjargon: welche Angst (Rang, Zeile), welche Figur, je Video
   Winkel, Zitat, Titel, CTA und wann es erscheint; die Instagram-Caption des ersten Videos; wie weit der Kalender gefüllt ist
   (letzter belegter Tag aus `tools/kalender.py`); welche Angst als Nächstes kommt; was selbst entschieden wurde und ob
   etwas fehlt.

## Wenn etwas schiefgeht

- Render-Fehler: Fehlermeldung lesen, Storyboard korrigieren (meist ein unbekannter Typ, eine Requisite oder ein Anker), neu starten.
- Engine-Fehler, der sich nicht über das Storyboard lösen lässt: im Engine-Code beheben, testen, mit eigenem Commit
  („Engine: …“) pushen und Martin in der Schlussnachricht erwähnen.
- Ein Video bleibt hängen: nicht endlos versuchen. Was fertig ist, abhaken, posten und committen; der Winkel bleibt in
  `state/schulaengste.json` offen und kommt im nächsten Lauf zuerst dran. Martin sagen, was fehlt.
- Die Zeit wird knapp: lieber drei saubere Videos als vier halbe. Offene Winkel bleiben einfach offen.

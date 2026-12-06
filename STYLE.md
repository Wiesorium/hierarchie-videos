# Stil und Skript – Kurzfassung

Quelle: Martins Docs „Brand Style: Hierarchologie-Videos“ (https://claude.ai/artifact/WkqYVCBu6GLeo1ui9ZcQmJ) und
„Video-Reihe Vertikales Wissen – Stand & Plan“ (https://claude.ai/artifact/Mn1P9WkwBpjm2DLpa2HUeC).
Bei Widerspruch gilt das Produktions-Doc (dort stehen die neuesten Vorgaben unter „Arbeitsweise“ und „Feste Vorgaben“).

## Was ein Hierarchologie-Video ist

Ein handgemachtes Pastell-Bilderbuch zum Zuhören: Martins warme Stimme erzählt eine kleine Familienszene, und ein
Schrank mit Schubladen (oder Knoten in Ebenen) zeigt, wie Wissen unten und oben sortiert ist.
Unten liegen Erlebnisse, Dinge und Personen, oben Ideen und Begriffe. Verbindungen sind goldene Fäden.

## Feste Vorgaben

- 9:16, 1080 × 1920, 30 fps, 45–90 s (so kurz wie möglich), −14 LUFS.
- Papierschnitt-Pastell, runde Figuren, Patrick Hand, Rosé #C14E78 für das Wichtigste.
- Text-Hook und Stimme ab dem ersten Bild; im ersten Bild bewegt sich schon etwas.
- Zoom am Anfang aus dem Universum hinein in die Situation; am Ende aus der Situation hinaus ins Universum vor dem CTA.
- Schulangst-Reihe (seit 6.12.2026): ein Video pro Kinderzitat aus Martins Tabelle (eine Angst, meist sieben Winkel),
  jedes Video einzeln geschrieben, ein Hook pro Video (Kinderzitat, Schlüssel `a`). Start mitten in der Situation mit dem
  Satz des Kindes, gleich danach Name und Alter als erster Rehook, Rehooks zwischen allen Blöcken. Details im RUNBOOK.
  (Davor: drei Videos pro Thema mit je eigenem Hook-Typ; noch davor drei Hook-Varianten mit gleichem Hauptteil.)
- Jede Geschichte baut den Fall mit einer Alltagssituation mit Familie oder Freunden auf.
- Erklärt wird in hierarchischen Knoten (z. B. „Laufen → Montag früh laufen → Schuhe vor die Tür“).
- Nie: die Zeile „Martin Wieser · Informatiker mit sozialem Gewissen“, der Turmbau zu Babel, Fotos, echte Marken
  oder bekannte Figuren, grelle Farben, schnelle Schnitte, Musik, die die Stimme überdeckt.
- Stimme: Martins ElevenLabs-Stimme „Wiesorium“, Voice-ID xJgIGF3FqMGNm9nOnrvZ, Modell eleven_v4, genau ein Take.

## Skript nach Martins Script-Guide

| Teil | Länge | Aufgabe |
| --- | --- | --- |
| Hook | 1 Satz | in der Schulangst-Reihe das Kinderzitat aus der Tabelle, wörtlich; Text-Karte ergänzt es (max. 6 Wörter) |
| Lock-In | 2–4 Sätze | Name und Alter (erster Rehook), die Szene mit der Bezugsperson des Winkels, ein Kontrast, der hängen lässt |
| Block 1 | 3–5 Sätze | die überraschende Einsicht, gegen die übliche Meinung, mit Knoten erklärt |
| Rehook 1 | 1 Satz | eine Tür zum nächsten Teil |
| Block 2 | 3–5 Sätze | was in der Szene passiert |
| Rehook 2 | 1 Satz | die nächste Tür |
| Block 3 | optional | was daraus folgt, oft die Umordnung im Schrank |
| Closing | 1 Frage | Frage an den Zuschauer; steht auch auf der Fragekarte und in der Caption |
| CTA | 1–2 Sätze | siehe unten |

Hauptteil etwa 150–210 Wörter. Einfache Wörter, kurze Sätze, ein Gedanke pro Satz. Figuren haben Namen und Alter
(„Felix ist zehn.“). Zitate wörtlich in „…“. Fachbegriffe nur mit Erklärung; Vermutungen als Vermutung sagen.
Der Ton ist warm, neugierig und urteilt nie über Eltern oder Kinder. Ältere Menschen nicht als „frühere Stufe“ zeigen.

## CTA

### Schulangst-Reihe (seit 6.12.2026, Martins Vorgabe)

Ein CTA pro Video, gesprochen nach der Schlussfrage (ein bis zwei Sätze) und als Endkarte (`cta` und `endcard` im
Storyboard). Gewählt wird, was zum Video passt:

| `cta` | Passt, wenn … | Gesprochen (Beispiel) |
| --- | --- | --- |
| `folgen` | Zuschauer die Situation wiedererkennen | „Folg mir, wenn du diesen Satz von zu Hause kennst.“ |
| `teaser` | die Reihe weitergeht: auf einen Winkel dieser Angst verweisen, der noch kommt (ohne Tag) | „Im nächsten Teil: was passiert, wenn Max es merkt. Folg mir, damit du ihn nicht verpasst.“ |
| `teilen` | man das Video jemandem schicken will | „Schick das jemandem, dessen Kind das auch kennt.“ |
| `kommentieren` | Eltern leicht antworten können: die Schlussfrage wird zur Kommentar-Frage | „Welcher Satz fällt bei euch am Sonntagabend? Schreib ihn mir in die Kommentare.“ |
| `nachricht` | Eltern gerade mitten drin stecken; immer an Eltern gerichtet, mit Stichwort | „Steckt ihr gerade mitten drin? Schreib mir ‚Angst‘.“ |
| `kurs-bio` | das Video die Methode deutlich zeigt; Brücke zum Minikurs „Von Schulängsten zurück zur Entdeckerfreude“ | „Wie du mit deinem Kind so nach unten fragst, zeig ich dir in meinem Minikurs für Eltern. Der Link ist in meiner Bio.“ |
| `eltern` | Eltern etwas Konkretes ausprobieren können (eine Frage, ein Satz) | „Frag heute Abend nicht ‚Wie war’s?‘, sondern ‚Was war das Blödeste?‘ Folg mir für mehr solche Fragen.“ |

Regeln:
- Innerhalb einer Angst abwechseln: jeden Typ höchstens zweimal; in jeder Reihe mindestens einmal `teilen`,
  `kommentieren` und `kurs-bio`. Welche schon dran waren, steht im Paket (`schon_fertig`, Feld `cta`).
- Orientierung, die abweichen darf, wenn etwas anderes besser passt: Ich → `folgen`, Max → `teaser`,
  Insuffizienzen Mitschüler → `teilen`, Insuffizienzen Lehrerin → `kommentieren`, Reaktion Mitschüler → `nachricht` oder
  `teilen`, Zukunftslabel → `kurs-bio`, Eltern → `eltern` oder `kurs-bio`.
- Kein Preis, kein Rabattcode, kein Datum im Video – die Videos laufen oft erst Wochen später.
- `teaser` nie beim letzten Video einer Angst. `nachricht` höchstens einmal pro Angst (Martin beantwortet die Nachrichten
  selbst).
- Endkarte: `endcard` im Storyboard mit eigenen Texten (`title`, `pill`, zwei `lines`, `button`); das Symbol auf dem Knopf
  kommt vom Typ. Vorlagen in `engine/lib/overlay.mjs` (ENDCARDS).
- Caption: die letzte Zeile vor den Hashtags ist derselbe Aufruf. YouTube hat keine Bio-Links und keine DMs: dort auf
  Instagram hierarchologie verweisen. X: keine Links, bei `kurs-bio` „Link im Profil“.

### Ältere CTAs (nur, wenn Martin es so sagt)

- `follow`: Folge-CTA seit 22.11.2026, ein Satz, der Situation und Identität der Zuschauer bestätigt.
- `whatsapp`: „Mehr solche Lerngeschichten gibt es in meiner WhatsApp-Gruppe Entdeckerfreunde: Schreib mir „Entdecker“,
  dann schick ich dir den Link.“
- `kurs` (Vertikales Wissen, Erwachsene): „Genau darum geht es in meinem Zwei-Stunden-Kurs zu vertikalem Wissen. Schreib
  mir eine DM.“

## Caption (Instagram, Kanal hierarchologie)

Eröffnungsfrage, dann kurze Zeilen mit harten Umbrüchen, die die Geschichte nacherzählen, die Frage des Videos, eine Zeile
Aufruf passend zum Video, fünf Hashtags, immer zuerst #hierarchie. Dazu für die Tabelle: YouTube-Titel,
YouTube-Beschreibung (Aufruf verweist auf Instagram hierarchologie, weil es dort keine DMs gibt), LinkedIn, TikTok (kurz)
und X (Wiesorium, seit 6.12.2026): höchstens 280 Zeichen, keine Links, das Zitat, eine Zeile Einsicht, die Frage, zwei Hashtags.

Beispiel (Instagram):

```
Warum fragt Mama zuerst, wer das ist?

Jakob schickt seiner Mama ein Video.
Sie schreibt zurück: Wer ist das? Ist das Video von dir?

Klingt nach einer Generationen-Sache.
Ist es aber nicht.
…
Wen fragst du zuerst, wenn du eine neue Idee hörst?

Teil 2 zeigt, wie Jakob denkt und was ihm dabei fehlt. Folge meinem Kanal, damit du ihn nicht verpasst.

#hierarchie #piaget #denken #familie #wissen
```

## Dateinamen

Die Frage oder der Titel des Videos, klein, mit Bindestrichen, Umlaute ausgeschrieben, plus `-hook-a`:
`das-abgemalte-zeichen-hook-a.mp4`.

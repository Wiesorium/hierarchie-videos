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

## 2. Skripte schreiben – Hierarchologie und Engagement

*Martins Vorgabe vom 25.12.2026. Sie gilt vor älteren Regeln zum Skript in STYLE.md, im Produktions-Doc und in der
Kurzfassung im Prompt der geplanten Aufgabe.*

### 2.1 Grundprinzip

In jedem Video ist Hierarchologie als Knotenmodell sichtbar. Die Eltern sollen erkennen, wo genau die Sorge des Kindes sitzt
und wie sie selbst mit einer konkreten Frage den passenden Teil finden können.

- Sage im Sprechtext mindestens einmal das Wort „Schubladen“, während die dazugehörigen Knoten im Bild zu sehen sind.
  Formuliere es natürlich, etwa „Welche dieser Schubladen macht dir gerade Sorgen?“
- Zeige oben einen Oberbegriff, darunter mindestens zwei klar unterscheidbare Schubladen als beschriftete Unterknoten und
  darunter kurze, konkrete Beispiele. Verbinde die Ebenen sichtbar mit Linien. Ein gezeichneter Schrank allein genügt nicht.
- Lass Eltern oder Kind mit der Struktur arbeiten. Erst vergleichen sie die Schubladen, dann markieren sie die schwierige
  Stelle und leiten daraus einen kleinen Schritt ab.
- Die Engagement-Techniken helfen den Zuschauern, diese Struktur selbst zu entdecken. Das Knotenmodell bleibt bei jeder
  Auswahl von E01 bis E10 erhalten. Bei Zeitdruck kürze die Einleitung oder Wiederholungen und erhalte die sichtbare Zerlegung.

Behandle jedes Video als kleine interaktive Lernerfahrung. Der Zuschauer soll während des Videos regelmäßig eine mentale
Handlung ausführen.

Mentale Handlungen zur Auswahl:

- sich erinnern
- sich selbst wiedererkennen
- etwas vermuten
- eine Erwartung entwickeln
- eine Situation gedanklich simulieren
- einen Zusammenhang entdecken
- eine Entscheidung treffen
- einen Perspektivwechsel vollziehen
- eine bisherige Annahme hinterfragen
- eine Erkenntnis auf das eigene Leben übertragen

### 2.2 Hierarchie und Gedankenfolge vor dem Schreiben

Plane für jeden Blickwinkel zuerst die Struktur der Situation und dann die Gedankenfolge der Eltern. Nutze das Zitat und die
Bezugsperson aus der vorgegebenen Spalte. Trenne Skriptnotizen und gesprochenen Text. Übergib nur den Sprechtext an die
Sprachproduktion.

**Die Hierarchie aus Sicht des Kindes**

- Oben steht das große Wort des Kindes. Worum scheint es auf den ersten Blick zu gehen?
- Darunter liegen die Schubladen als verbundene Unterknoten. Welche konkreten Situationen, Beteiligten oder Teilaufgaben
  gehören dazu? Stelle für die Schubladen einer Ebene eine gemeinsame Frage wie „Vor wem liest du?“
- Unten stehen beobachtbare Beispiele. Was gelingt schon? Was sagt oder zeigt das Kind in der Situation, in der es schwierig wird?
- Markiere die Schwierigkeit. Wo genau sitzt die Sorge? Welches Detail rechtfertigt diese Zuordnung? Wenn die Zuordnung offen
  ist, plane eine echte Rückfrage. Erlaube mehrere betroffene Teile.
- Leite einen Schritt ab. Was können Kind oder Eltern genau an der markierten Stelle tun?

**Die Gedankenfolge der Eltern**

Entwirf vor dem Sprechtext die Gedankenfolge des Zuschauers. Welche Frage stellt er sich? Was vermutet er? Was erkennt er
wieder? Wo könnte er sich irren? Welchen Unterschied kann er in der Hierarchie selbst entdecken? Was möchte er anschließend
ausprobieren oder jemandem erzählen? Schreibe daraus die Geschichte.

Ordne jedem Rehook eine konkrete mentale Handlung zu. Halte als kurze Regienotiz fest, welche zwei Dinge die Eltern zum
Beispiel vergleichen oder welchen fehlenden Teil sie ergänzen können. Verknüpfe die Notiz mit dem passenden Bild und der
Rehook-Nummer. Vermeide zusätzliche Fachbegriffe im gesprochenen Text.

### 2.3 Einstieg – Sekunde 0 bis 8

Starte unmittelbar in einer konkreten Situation.

Verwende das Kinderzitat aus der Tabelle wörtlich. Der erste gesprochene Abschnitt umfasst höchstens sechs Wörter. Bei
längeren Zitaten verwende das stärkste zusammenhängende Stück und ergänze den Rest unmittelbar danach.

Ab Bild 1 ist das Kind in Nahaufnahme sichtbar.

Die Textkarte zeigt, was für das Kind auf dem Spiel steht oder gleich passiert. Ergänze damit eine konkrete Information zum
gesprochenen Zitat. Lass die Auflösung offen.

Nenne unmittelbar danach Name und Alter des Kindes. Verbinde diese Information möglichst mit einem überraschenden oder
emotional relevanten Detail.

> „Lena ist neun. Gestern hat sie genau diese Geschichte noch freiwillig dreimal vorgelesen.“

Erzeuge spätestens im dritten Satz bzw. bis etwa Sekunde 8 eine konkrete offene Frage.

Mögliche Auslöser einer offenen Frage:

- ein unerwarteter Widerspruch
- eine überraschende Verbindung
- eine unterbrochene Handlung
- eine ungewöhnliche Reaktion
- eine fehlende Information
- ein Unterschied zwischen Erwartung und Realität

Der Zuschauer soll wissen, welche Antwort er im weiteren Verlauf des Videos bekommen möchte.

### 2.4 Engagement-Mechanismen

Wähle passend zur Geschichte drei bis fünf der folgenden Mechanismen aus. Variiere Auswahl und Reihenfolge zwischen den Videos.

- **E01 – NEUGIER:** Gib ausreichend Informationen, damit eine konkrete unbeantwortete Frage entsteht.
- **E02 – IRRITATION:** Verbinde zwei scheinbar unabhängige Dinge, deren tatsächlicher Zusammenhang später verständlich wird.
- **E03 – SELBSTERKENNUNG:** Beschreibe einen konkreten Moment, Gedanken oder Satz, den Eltern aus ihrem eigenen Alltag kennen.
- **E04 – MENTALE BETEILIGUNG:** Lass den Zuschauer einen Gedanken vervollständigen, eine Vorhersage treffen oder zwischen
  möglichen Handlungen entscheiden.
- **E05 – OPEN LOOP:** Führe früh ein relevantes Detail ein, dessen Bedeutung erst später erkennbar wird. Löse das Versprechen
  innerhalb des Videos ein.
- **E06 – PERSPEKTIVWECHSEL:** Lass den Zuschauer gedanklich die Position des Kindes einnehmen. Verwende konkrete Situationen,
  Sinneseindrücke und nachvollziehbare Gedanken.
- **E07 – MUSTERERKENNUNG:** Zeige mehrere zusammenhängende Beobachtungen. Gib dem Zuschauer die Gelegenheit, das gemeinsame
  Muster selbst zu erkennen.
- **E08 – REFRAMING:** Zeige eine überraschende, plausible alternative Interpretation eines bereits bekannten Verhaltens.
- **E09 – BEGRIFFSBILDUNG:** Gib einer bereits erlebten oder verstandenen Struktur einen einfachen, bildhaften Namen, sofern
  dieser das Verständnis verbessert.
- **E10 – BETEILIGUNG:** Versetze den Zuschauer in eine konkrete Situation, in der er selbst etwas sagen, entscheiden oder
  ausprobieren könnte.

Dokumentiere die verwendeten Nummern intern im Skript. Sie werden nicht gesprochen.

### 2.5 Dramaturgie

Behalte Hook, Einstieg, drei inhaltliche Blöcke, Rehooks, Schlussfrage und CTA bei. Jeder Block erfüllt eine eigene Funktion.

**BLOCK 1 – WIEDERERKENNEN UND IRRITIEREN**

Zeige eine konkrete Alltagssituation. Aktiviere eine naheliegende Interpretation. Führe ein Detail ein, das diese
Interpretation infrage stellt.

Liefere bis etwa Sekunde 20 die erste zentrale Erkenntnis. Aus dieser Erkenntnis entsteht eine weiterführende Frage oder ein
konkretes Problem.

**BLOCK 2 – DIE SCHUBLADEN GEMEINSAM ENTDECKEN**

Baue das Modell aus der konkreten Geschichte auf. Die Eltern sollen einen Unterschied entdecken können, bevor die
Erzählerstimme ihn erklärt.

1. Lass den Oberbegriff aus dem Kinderzitat oder der Handlung hervorgehen. Blende ihn als obersten Knoten ein.
2. Stelle eine verständliche Sortierfrage. Zeige die Schubladen als verbundene Knoten derselben Ebene. Sage dabei „Schubladen“.
   Verwende kurze Beschriftungen in der Sprache des Kindes.
3. Zeige unter den Schubladen konkrete Beispiele. Mach sichtbar, was bereits gelingt und unter welchen Bedingungen es leichter
   ist. Falls das noch offen ist, frage danach, statt eine Fähigkeit als gesichert anzunehmen.
4. Greife ein Wort, eine Geste oder eine Beobachtung aus der Szene auf. Lass Kind oder Eltern zeigen, welche Stelle die Sorge
   auslöst. Hebe den betreffenden Knoten hervor, während die übrigen Äste zum Vergleich sichtbar bleiben.
5. Baue eine Frage ein, die Eltern zu Hause wörtlich verwenden können. Sie hilft, den entscheidenden Teil zu finden oder einen
   Unterschied zwischen zwei Schubladen zu entdecken.

Eine Gedankenfolge wie „Fünfer → schlechte Note → Zukunft vorbei“ kann die Angst veranschaulichen. Sie zeigt für sich allein
noch keine Schubladen. Ergänze zum Beispiel unter „Was beeinflusst meine Mathenote?“ die Schubladen „Schularbeiten“ und
„Mitarbeit“. Zeige unter „Schularbeiten“ die frühere und die morgige Arbeit. Markiere, auf welche sich die Angst bezieht. Ein
Angst-Aufzug kann den gedanklichen Sprung über die Ebenen zeigen. Die Knoten bleiben erkennbar.

**Übergabe an das Storyboard in Schritt 3**

Notiere am passenden Sprechtext als Regieanweisung den Oberbegriff, die verbundenen Schubladen, ihre Beispiele, die Reihenfolge
der Einblendungen und die Markierung. Halte fest, bei welchem gesprochenen Satz die Eltern die Äste vergleichen können. Plane
dafür Platz innerhalb der vorgesehenen Szenen ein. Nutze in der Schrank-Szene das Knotenmodell als Darstellung der Schubladen.
Die Bildanweisungen werden nicht mitgesprochen. (Im Storyboard geht das mit dem Element `tree` – Ebenen `levels` und
Verbindungslinien `links` – siehe STORYBOARD.md, „tree – Knoten in Ebenen“.)

**BLOCK 3 – DEN NÄCHSTEN SCHRITT AUS DER SCHUBLADE ABLEITEN**

Greife ein Detail aus dem Einstieg erneut auf. Zeige, welche Bedeutung es durch die neue Erkenntnis bekommen hat.

Der kleine nächste Schritt muss an der markierten Stelle ansetzen. Zeige, wie das Kind etwas nutzt, das ihm schon gelingt, oder
welche konkrete Unterstützung es dort ausprobieren kann. Blende diesen Schritt beim zugehörigen Knoten ein.

Zeige eine glaubwürdige Veränderung im Verhalten, im Verständnis oder in der Beziehung. Die Angst muss sich am Ende nicht
vollständig auflösen. Die Elternfrage darf bereits im Dialog vorkommen, damit die Schlussfrage zum gewählten CTA passt.

**Beispiel für die Umsetzung, frei erfundene Szene**

| Funktion | Sprechtext oder Handlung | Bild für das Storyboard |
| --- | --- | --- |
| Einstieg | „Ich will nicht vorlesen.“ Lena ist neun. Gestern hat sie ihrer Schwester genau diese Seite dreimal vorgelesen. | Nahaufnahme von Lena. Dieselbe Buchseite zu Hause und heute in der Klasse. |
| Eltern vergleichen | „Dieselbe Seite. Was ist anders? Schau dir die beiden Schubladen an. Vor wem liest Lena?“ | Oben erscheint „Vorlesen“. Zwei Linien führen zu den Knoten „Vor meiner Schwester“ und „Vor der Klasse“. |
| Können zeigen | „Wenn Lena stockt, wartet ihre Schwester. Lena setzt von selbst wieder an.“ | Der linke Ast bekommt das Beispiel „Sie wartet. Ich lese selbst weiter.“ |
| Schwierigkeit finden | „Was passiert in der Klasse, wenn du bei einem Wort hängen bleibst?“ Lena zeigt auf die rechte Schublade. „Ich hab Angst, dass der Max das Wort wieder reinruft. Ich will’s doch selber probieren.“ | Unter dem rechten Ast erscheint „Max ruft das Wort rein“. Lena zeigt auf diesen Knoten. |
| Schritt ableiten | „Was wäre, wenn du in der Klasse auch diesen Moment Zeit hättest?“ Lena probiert einen Satz für Max aus. „Wart kurz, ich möchte es selber schaffen.“ | Die linke Seite bleibt sichtbar. Rechts steht neben der markierten Stelle „Zeit zum Selberlesen“. |

Eltern können die Frage zum Stocken direkt übernehmen. Der Vergleich lenkt den Blick auf die Zeit, die Lena zum Weiterlesen
braucht. Nutze das Beispiel als Anleitung für die Methode und wähle für jeden Winkel eine passende eigene Szene.

### 2.6 Rehooks

Verwende zwischen den Blöcken passende Rehooks aus dem bestehenden Rehook-Katalog und vermerke die Nummern intern im Skript.

Jeder Rehook muss mindestens eine dieser Funktionen erfüllen:

- eine neue Frage erzeugen
- eine bisherige Annahme infrage stellen
- eine unerwartete Konsequenz zeigen
- ein früheres Detail wieder aufgreifen
- den Zuschauer zu einer Vorhersage einladen
- einen Perspektivwechsel einleiten
- die persönliche Relevanz erhöhen

Streiche austauschbare Ankündigungen wie „Und jetzt wird es spannend“, „Doch dahinter steckt noch mehr“ oder „Schauen wir uns
das genauer an“.

Ein möglicher Übergang beim Vorlesen wäre „Beide hören zu. Wer lässt Lena Zeit, wenn sie stockt?“ Die Eltern vergleichen die
beiden Schubladen und achten auf die Reaktion der Zuhörer.

### 2.7 Sprache und Dialoge

Schreibe warm, einfach, konkret und ohne Urteil. Die Sprache soll sich beim lauten Vorlesen natürlich anhören.

Sprachliche Mittel zur Auswahl:

- kurze und lange Sätze im Wechsel
- innere Monologe
- authentische Kinderformulierungen
- konkrete beobachtbare Handlungen
- kleine körperliche Details
- sprachliche Wiederholungen mit Steigerung
- unvollständige Sätze
- bewusst gesetzte Pausen
- überraschende Vergleiche
- kurze, eigenständig verständliche Merksätze
- österreichische Alltagssprache

Zeige Emotionen möglichst durch Handlungen, Gedanken und Dialoge. So lässt sich Lenas Angst vor dem Vorlesen zeigen:

> „Lena zählt die Kinder vor sich. Noch vier. Noch drei. Noch zwei. Sie hat längst aufgehört, dem Text zuzuhören.“

Behandle psychologische Interpretationen als mögliche Erklärungen, wenn die Situation keine eindeutige Schlussfolgerung erlaubt.

Vermeide unbelegte Diagnosen, pauschale Aussagen und Schuldzuweisungen.

Bei schweren Themen ergänze einen angemessenen Hinweis auf Unterstützungsmöglichkeiten.

### 2.8 Unterschiedlichkeit der Videos

Die Spalte bestimmt die Szene, die Bezugsperson und den inhaltlichen Blickwinkel. Wenn das Kind allein im Bild ist, kann es
selbst auf eine Schublade zeigen. Die Erzählerstimme kann die Frage für die Eltern übernehmen.

Behalte innerhalb einer Angst Figur, Familie, Lehrerin, Orte und Erscheinungsbild konsistent.

Jeder Winkel benötigt eine eigenständige menschliche Erkenntnis.

Variiere die folgenden Elemente innerhalb einer Reihe:

- den dramaturgischen Einstieg
- die mentale Aufgabe des Zuschauers
- die überraschende Erkenntnis
- die Dialogstruktur
- die verwendeten Engagement-Mechanismen
- die Beispiele, den Bildaufbau und den Moment der Entdeckung im wiederkehrenden Knotenmodell
- die Art der Auflösung
- den CTA

Prüfe, ob sich zwei Videos lediglich durch ausgetauschte Namen und Bezugspersonen unterscheiden. Falls ja, überarbeite die
inhaltliche Erkenntnis.

### 2.9 Schlussfrage und CTA

Wähle den CTA passend zur Geschichte und zum bestehenden CTA-Katalog in STYLE.md. Lege pro Video eine primäre gewünschte
Zuschauerhandlung fest.

- **KOMMENTIEREN:** Stelle eine konkrete, leicht beantwortbare Frage. Bevorzuge eine Entscheidung oder einen Satz, den der
  Zuschauer selbst sagen würde.
- **TEILEN:** Schaffe einen Erkenntnismoment, bei dem der Zuschauer unmittelbar an eine andere Person denkt.
- **FOLGEN:** Zeige den konkreten Erkenntnisgewinn, den weitere Videos dieser Reihe bieten.
- **SPEICHERN, sofern im CTA-Katalog vorgesehen:** Gib eine wiederverwendbare Frage, Formulierung oder ein kleines Werkzeug mit.
- **KURS, NACHRICHT UND ELTERN:** Halte die bestehenden Vorgaben aus STYLE.md ein.

Schlussfrage und CTA sollen dieselbe Handlung unterstützen. Halte die vorgeschriebene Verteilung der CTAs innerhalb einer Angst
ein. Verlange keine öffentliche Preisgabe sensibler Erfahrungen eines Kindes.

### 2.10 Qualitätsprüfung vor der Sprachproduktion

Prüfe jedes Skript vor der Übergabe an ElevenLabs.

Prüfe zuerst die Hierarchologie im Skript und in den Bildanweisungen:

- Steht „Schubladen“ im Sprechtext, wenn die verbundenen Knoten erscheinen? Sind im aufgebauten Modell der Oberbegriff,
  mindestens zwei Schubladen und ihre Beispiele gemeinsam zu sehen?
- Woran erkennen Eltern, was dem Kind schon gelingt?
- Welcher Hinweis des Kindes führt zur markierten Stelle? Bleibt eine Vermutung als solche erkennbar?
- Was entdecken die Eltern durch den Vergleich der Teile? Könnte man die Grafik streichen, ohne dass dieser Unterschied verloren
  geht? Falls ja, lass eine Figur die Struktur beim Entdecken nutzen.
- Passt der nächste Schritt gerade zu dieser Stelle? Wenn er ebenso gut für jeden anderen Teil passen würde, formuliere ihn genauer.
- Welche Frage können Eltern am nächsten Tag selbst verwenden?

Wenn ein Punkt offen bleibt, überarbeite zuerst die Szene. Prüfe dann das Engagement.

Interne Fragen zum Engagement:

1. Welche konkrete Frage stellt sich der Zuschauer nach den ersten acht Sekunden?
2. Wo erkennt er sich selbst wieder?
3. An welcher Stelle muss er selbst mitdenken?
4. Welche Erwartung wird aufgebaut und verändert?
5. Welche Erkenntnis kann er selbst entdecken?
6. Was lernt er nach der ersten Kerneinsicht noch?
7. Welcher Satz bleibt wahrscheinlich im Gedächtnis?
8. Wird jede eröffnete Informationslücke geschlossen?
9. Warum sollte jemand dieses Video weiterempfehlen?
10. Was unterscheidet dieses Video von den anderen Videos derselben Angst?

Überarbeite schwache Stellen vor der Sprachproduktion.

Wenn ein Satz weder die Geschichte voranbringt, noch Verständnis, Emotion, Orientierung oder mentale Beteiligung erzeugt, prüfe,
ob er gestrichen werden kann.

Halte die bestehende Videolänge von 45–100 Sekunden und alle technischen Produktionsvorgaben ein.

### 2.11 Technisches (wie bisher)

- Jeder Winkel ist ein eigenes Video, einzeln geschrieben, vertont und gerendert. Erst alle Skripte des Pakets schreiben, dann
  weiter. Ordner je Video: `episodes/JJJJ-MM-TT-morgen-<slug>` oder `…-abend-<slug>` (Uhrzeit des Laufs), `<slug>` aus dem Titel.
- Zahlen im Sprechtext als Wort schreiben (die Stimme liest sie so, und die Bild-Anker finden sie).
- `script.md` je Video wie bisher (Kopf mit Datum/Lauf, Reihe „<Angst>“, „Video <nr> von <gesamt>: <Winkel>“, Zitat aus der
  Tabelle, Figur, Einsicht in Knoten, Rehooks mit Nummern, dazu die Engagement-Nummern E01–E10 und die Regienotizen; dann
  Erste 3 Sekunden, Hook-Tabelle, Skript mit Bildideen). Der CTA-Typ steht im Skript.
- Winkel-Übersicht (welche Szene und Bezugsperson zu welcher Spalte gehört):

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

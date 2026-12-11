# Storyboard-Format

Jedes Video ist eine Datei `episodes/<datum>-<slug>/storyboard.json`. Die Engine liest sie, legt alle Zeiten an die
Wörter der Stimme und rendert drei Varianten (Hook a, b, c). Ein vollständiges Beispiel steht in
`episodes/_beispiel-das-abgemalte-zeichen/storyboard.json` (Martins freigegebenes Video vom 14.11.2026).

## Bildfläche

- 1080 × 1920 px. Figuren stehen auf der Grundlinie y = 1478.
- **Oben frei lassen:** y < 450 gehört Hook-Karte und Untertiteln. Inhalte zwischen y 450 und 1450.
- Links/rechts mindestens 40 px Rand. Der Schrank steht meist rechts (x 600–700), Figuren links davon.
- Kinder sind automatisch 2/3 so groß wie Erwachsene.

## Oberste Felder

| Feld | Inhalt |
| --- | --- |
| `slug` | Dateiname aus der Frage des Videos, klein, Bindestriche, Umlaute ausgeschrieben |
| `title` | Titel |
| `cta` | Schulangst-Reihe: `folgen`, `teaser`, `teilen`, `kommentieren`, `nachricht`, `kurs-bio` oder `eltern` (Katalog in STYLE.md); älter: `whatsapp`, `kurs`, `follow`. Eigene Endkarten-Texte mit `endcard` (`title`, `pill`, `lines`, `button`) |
| `hero` | id der Hauptfigur; der Zoom am Anfang landet bei ihr |
| `hooks` | `a`, `b`, `c`: je `label`, `audio` (gesprochener Hook-Satz) und `card` (1–2 Zeilen Text-Karte, Zeile 2 in Rosé) |
| `script` | `lockin`, `block1`, `rehook1`, `block2`, `rehook2`, `block3` (optional), `closing` (die Frage), `cta` |
| `question` | die Closing-Frage auf zwei Zeilen für die Fragekarte (gleiche Wörter wie `script.closing`) |
| `endcard` | optional: `title`, `pill`, `lines` (2), `button` – überschreibt die Standard-Endkarte |
| `intro` | optional: die ersten Sekunden nach Martins Leitlinie vom 22.11.2026 (siehe unten) |
| `scenes` | Liste der Szenen (siehe unten) |
| `hits` | 8 Treffer: `{"at": Anker, "x", "y"}` – Zoom-Stoß, Funken und Musik-Schlag genau auf dem Wort |

### `intro` – die ersten 3 Sekunden (Leitlinie 22.11.2026)

```json
"intro": {"zoom": 0, "gap": 0.12, "cardSize": 86, "close": {"scale": 1.9, "hold": 1.3, "dur": 1.0}}
```

- `zoom`: höchstens so viele Sekunden Weltall-Zoom am Anfang; `0` = gleich in der Szene (ohne `intro`: Zoom über den ganzen Hook).
- `gap`: Pause zwischen dem letzten Laut des Hooks und dem ersten Wort des Hauptteils (gemessen, nicht geschätzt); ohne `gap` 0,45 s
  nach dem Ende der Hook-Datei. `build.py` meldet die echte Lücke im Bericht (`variants.<v>.gap`).
- `cardSize`: größte Schrift der Text-Karte (Standard 68), für Karten mit höchstens sechs Wörtern.
- `close`: Nahaufnahme ab Bild 1. Die Kamera steht `scale`-fach nah am Kopf der Hauptfigur (`hero`, oder `focus`: id einer
  Figur, oder ein fester Punkt `fx`/`fy` für ein Ding), schiebt sich `hold` Sekunden langsam heran und fährt in `dur` Sekunden
  auf das ganze Bild zurück. `x`/`y`: wo der Punkt auf dem Bildschirm liegt (Standard 540/1080, also unter der Text-Karte).
- Mit `intro` kommt auf das erste Wort des Hooks ein Sound-Akzent (`"accent": false` schaltet ihn ab).
- Ein Storyboard kann auch nur einen Hook haben (`hooks: {"a": …}`); dann entsteht genau ein Video. So werden die drei Videos
  eines Themas gebaut: drei Episode-Ordner, je ein Hook-Typ.
- Etwas soll sofort passieren: Elemente im Hook mit `"in": "@-1.8"` (Sekunden vor dem Hauptteil) ploppen schon während des Hooks auf.

## Anker (Zeitpunkte)

Ein Anker ist eine **Wortfolge, wie sie gesprochen wird** (Groß/Klein und Satzzeichen egal): `"zwei Wellen"`.
Gesucht wird ab dem Start der Szene, in der das Element steht.

- `"end:zur Schule"` – Ende statt Anfang der Wortfolge
- `"roter Strich#2"` – das zweite Vorkommen (ab Szenenstart)
- `"roter Strich+0.3"` – 0,3 s später (auch `-0.2`)
- `"start"` – Anfang des Hauptteils, `"always"` – schon während des Hooks sichtbar, `"end"` – bis zum Schluss
- `"@12.5"` – feste Sekunde im Hauptteil (nur im Notfall)

Zahlen schreibt das Transkript manchmal als Ziffer („10“ statt „zehn“). Anker deshalb lieber auf Wörter ohne Zahlen legen.
`build.py check` meldet jeden Anker, den es nicht findet, mit Vorschlägen.

## Szenen

```json
{"at": "Schau dir das als Knoten", "chord": "G", "elements": [ ... ]}
```

- `at`: Anker für den Szenenstart (die erste Szene beginnt immer bei `start`).
- `chord`: Musik-Akkord der Szene: `D`, `G`, `A` (hell), `Bm`, `Em`, `F#m` (Moll, wenn etwas nicht passt oder Angst macht).
- Elemente leben von Szenenstart bis Szenenende, außer `in`/`out` sagen etwas anderes oder `"keep": true`.
- **Gleiche `id` in einer späteren Szene = dasselbe Element.** Es bleibt sichtbar und gleitet in 0,8 s an das neue `x`/`y`;
  eine neue `mood` gilt ab Szenenstart. So bleibt eine Figur über Szenen hinweg im Bild.
- Achtung: Ein Element mit derselben `id` bleibt auch in den Szenen **dazwischen** sichtbar (es lebt vom ersten `in` bis zum letzten `out`).
  Soll etwas in einer Szene fehlen (z. B. eine Rückblende) und später wiederkommen, in der späteren Szene eine neue `id` nehmen.
- `"start"` ist immer der Anfang des Hauptteils, nicht der Szene. Für „ab Szenenbeginn“ den Anker der Szene (`at`) verwenden.
- Zustände (`states`) eines Knotens, der über mehrere Szenen lebt, werden zusammengeführt und nach Zeit sortiert (seit 2.12.2026;
  vorher hat die letzte Szene die früheren Zustände ersetzt).

## Gemeinsame Element-Felder

`id` (Pflicht, eindeutig), `type`, `x`, `y`, `in`, `out`, `keep`, `z` (Zeichenreihenfolge, größer = weiter vorn),
`enter` (`pop`, `hop`, `fade`, `slide`, `slide-up`, `none`), `moves: [{"at", "x", "y", "dur"}]`.
Eine Figur ohne `y` steht auf 1478; `moves` mit `y` heben sie z. B. auf eine Requisite (`"y": 1298` = auf einem 180 px hohen Polsterberg).

Standard-Reihenfolge von hinten nach vorn: prop 0 · cabinet/tree 1 · node 2 · figure 3 · link/arrow 4 · card 5 ·
bubble/thought 6 · stamp/tag/icon 7. Ein Tisch vor Figuren braucht `"z": 3.5`.

Farben: Hex (`#C14E78`) oder Namen aus der Palette: `ink`, `rose`, `plum`, `gold`, `ochre`, `sage`, `paper`,
`people` (Flieder), `baby` (Babyblau), `kids` (Rosé hell), `fresh` (Mint), `idea` (Vanille), `food` (Creme), `ice` (Eisblau).

Text in Karten, Blasen, Tags, Schubladen: `*Wort*` = Rosé, `_Wort_` = Pflaume, `~Wort~` = Grün, `^Wort^` = Ocker.
Das Zeichen ≈ wird von Hand gezeichnet. Andere Sonderzeichen (♪, Emojis) gibt es in Patrick Hand nicht.

## Element-Typen

### figure
```json
{"id": "felix", "type": "figure", "role": "boy", "x": 290, "look": "right", "mood": "smile",
 "moods": [{"at": "roter Strich", "mood": "sad"}],
 "gestures": [{"at": "Genau zehn", "kind": "think", "dur": 1.6}],
 "talk": [["Ungefähr zehn Minuten", "end:zehn Minuten"]], "hop": "Juhu"}
```
- `role`: `mama`, `papa`, `woman`, `man`, `oma`, `opa`, `teacher`, `girl`, `boy`, `teen`, `toddler`
- optional: `shirt`, `pants`, `hair` (`bun`, `ponytail`, `short`, `spiky`, `long`, `bald`), `hairColor` (`brown`, `dark`, `blond`, `red`, `grey`, `black`), `glasses`, `scale`, `pose: "sit"`
- optional außerdem: `skin` (`light`, `medium`, `tan`, `brown`, `dark`).
- `pyjama`: Schlafanzug-Muster auf dem Shirt (kleine Sterne und Punkte, Knopfleiste), `true` oder
  `{"dots": "#FFF6D6", "buttons": 3, "closed": 3}` (`closed` = wie viele Knöpfe von unten zu sind); Farbe über `shirt`/`pants`.
- `scarf`: gestrickter Schal um den Hals (Schlaufe unter dem Kinn, ein Ende hängt vorn auf der Blickseite), z. B.
  `"scarf": {"color": "#B9906A", "stripe": "#E8C77A", "in": "zieht ihn an"}`; ohne `in` von Anfang an, mit `in` ploppt er auf dem Anker an.
- Aussehen wie in den freigegebenen Reels (Bild im Brand-Style-Doc): Haar als Papierkappe mit geradem Schnitt, Dutt bzw.
  Pferdeschwanz auf der Rückseite, Punktaugen, eine rosa Wange auf der Blickseite, Ärmel und hautfarbene Unterarme,
  schmale Beine ohne Schuhe. `look` dreht Gesicht und Wange; `think` legt die Hand ans Kinn.
- `mood`: `smile`, `happy`, `grin`, `laugh`, `open`, `wow`, `sad`, `worried`, `scared`, `neutral`
- `gestures.kind`: `wave`, `point`, `cheer`, `raise`, `shrug`, `think`, `hug`, `clap`
- `clap`: beide Hände klatschen vor der Brust; der erste Klatscher kommt 0,22 s nach dem Anker, dann `rate` Klatscher pro Sekunde
  (Standard 2,4). Auf gesprochene Silben legen: `{"at": "Schmet-0.22", "kind": "clap", "dur": 2.4, "rate": 1.1}` mit
  `rate` = 1 / Abstand der Silben im Transkript.
- `talk`: Zeitspannen, in denen sich der Mund mit der Stimme bewegt (für zitierte Sätze der Figur)
- `look`: `left`, `right`

### prop
`{"id": "board", "type": "prop", "kind": "blackboard", "x": 560, "y": 720, "w": 700, "h": 340, "text": ["Runden", "347 ≈ 350"], "size": 66}`

`kind`: `table`, `desk`, `chair`, `sofa`, `bed`, `bench`, `door` (Tür; `color` färbt sie, z. B. ein rotes Schultor `#E58E8E`,
`text` hängt ein Papierschild darüber, `size` für die Schrift), `tree`, `car`, `backpack`, `ball`, `cup`, `plate`, `sign`, `shelf`,
`pot` (Kochtopf mit Dampf; `"steam": false` ohne Dampf), `fridge` (Kühlschrank; `"open": true` zeigt das helle Innere mit Gläsern,
Tür an `"doorSide"` `left`/`right`), `bowl` (Salatschüssel; `"leaves": false` = leer; `"soup": "#F6D27A"` füllt sie mit Suppe samt
Karottenwürfeln und Lauchringen, `"steam": true` lässt sie dampfen; `"potatoes": true` füllt sie mit Kartoffelsalat), `salt` (Salzstreuer; `"pour": true` hängt ihn kopfüber, schüttelt ihn und
lässt Salz rieseln, y ist dann die Spitze des Deckels), `bottle` (Flasche mit Korken, `text` aufs Etikett),
`cushions` (Polsterberg aus sechs Kissen, Oberkante y − h), `stall` (Marktstand, z. B. Christkindlmarkt: Holztheke, zwei Pfosten, gestreiftes Vordach mit Bögen; Oberkante Vordach y − h, Theke bei y − 0,36·h, dort stehen Tasse oder Münzen; `color`/`stripe` färben das Vordach, `text` kommt auf ein Schild darüber, `"lights": true` hängt eine funkelnde Lichterkette darunter, `"snow": true` legt Schnee aufs Dach), `pool` (Tiergarten-Becken: flaches Wasser-Oval, w breit, h hoch, mit hellen Felsen am hinteren Rand, `"rocks": false` ohne; ohne y knapp unter der Grundlinie; ein Pinguin steht mit y ≈ 1300 auf den Felsen), `block` (Bauklotz aus Holz, Pastell-`color`, `w` × `h` (Standard 80 × w),
Buchstabe oder kurzes `text` auf der hellen Seite; Turm: y = 1478 − k × h; `"rot"` kippt ihn um die Mitte, ein `moves`-Schritt mit `"rot"`
dreht ihn beim Bewegen, so fällt ein Turm um), `box` (Spielzeugkiste aus Holz mit dunklem Rand, Oberkante y − h, `text` auf der
hellen Vorderseite; was „drin“ liegen soll, bekommt ein kleineres `z` und schaut über den Rand), `car` (Auto; klein als Spielzeugauto,
z. B. `"w": 150, "h": 70`, die Räder wachsen mit), `sink` (Waschbecken auf einer Säule mit Wasserhahn, Rand bei y − h; `"mirror": true` hängt einen Spiegel darüber, Höhe `"mirrorH"`), `cup` (Tasse; `"steam": true` lässt sie dampfen, z. B. Kinderpunsch), `plate` (Teller; `"food": true` legt Reis und ein Curry darauf,
`"foodColor"` färbt das Curry, `"nuts": true` streut drei Cashews darüber, `"potatoes": true` häuft Kartoffelsalat darauf), `casserole` (Auflaufform aus hellem Glas; `"layers"`: Farben von unten nach oben als
gewellte Schichten, `"slots"`: wie viele Schichten hineinpassen, damit mehrere Formen mit wachsender Füllung ineinander
überblenden, `"crumbs": true` streut Fetawürfel obenauf, `"steam": true` lässt es dampfen) (y = Boden, Standard 1478; Topf/Tasse/Teller auf einem Tisch: y = Tischplatte) sowie `blackboard`, `notebook`, `phone`, `book`, `clock`, `window` (`"night": true` = Abendhimmel, `"pane"` = eigene Scheibenfarbe), `tv`, `laptop`, `stars`,
`vault` (Turnkasten aus `segments` Holzteilen, Standard 5, oben schmaler, mit Griffloch, gepolsterter Deckel in `pad`; w = Breite
unten, h = Höhe, z. B. `"w": 280, "h": 200` neben einem Kind; niedriger machen: zweiten Kasten mit weniger Teilen am selben Anker
einblenden (`"enter": "none"`) und ein loses Teil `"segments": 1, "lid": false` mit `moves` abheben), `sieve` (Nudelsieb aus hellem Metall mit Löchern und Stiel nach rechts, `"look": "left"` nach links; steht auf y wie die Schüssel, Rand bei y − h; `"noodles": true` häuft Nudeln hinein = was hängen bleibt, `"drip": true` lässt Wassertropfen unten herausfallen (`"dripLen"` px, Standard 1,3·h), z. B. über einem `pot`), `mat` (Turnmatte, Standard
hellblau, w × h, Oberkante y − h; ein Kind landet mit y = 1478 − h darauf), `springboard` (Sprungbrett, hinten flach, vorn hoch,
Richtung `look`), `piano` (Klavier, aufrecht von vorn: Holzgehäuse in `color`, Notenblatt mit Linien (`text` schreibt
darauf), Tastatur bei y − 0,48·h; Standard `"w": 380, "h": 330`; ein Kind sitzt davor auf einer `bench` mit `pose: "sit"`), `paper` (Kinderzeichnung: weißes Blatt, leicht schräg (`"rot"`), oben Buntstift-Himmel (`"sky"`: Farbe oder `false`), unten Wiese
(`"grass"`); darauf mit Icons wie `house`/`sun` und einer kleinen `tree`-Requisite malen) (y = Mitte). `text` (Zeile oder Liste), `size`, `color`, `screen` (Bildschirmfarbe).

### cabinet – der Wissensschrank
```json
{"id": "kopf", "type": "cabinet", "x": 640, "y": 560, "w": 600, "rowH": 118,
 "rows": [["oben"], ["plus", "minus", "welle"], ["bedeutung"]],
 "drawers": {
   "oben": {"label": "Ich kann Mathe nicht.", "color": "kids", "in": "ganz oben auf", "states": [{"at": "ganz oben auf", "state": "heavy+red"}]},
   "welle": {"label": "≈", "color": "idea", "size": 52, "states": [{"at": "zu dem einen Zeichen", "state": "cross"}]},
   "bedeutung": {"label": "Bedeutung", "emptyLabel": "Bedeutung", "states": [{"at": "start", "state": "empty"}]}
 }}
```
- `rows`: von oben (Ideen, Begriffe) nach unten (Erlebnisse, Dinge, Personen). Jede Reihe teilt sich die Breite.
- Schublade: `label`, `sub` (zweite Zeile, Pflaume), `color`, `size`, `icon`, `in` (rastet mit Hopser ein), `states`, `emptyLabel`.
- optional: `title` (über dem Schrank), `sideLabels: ["oben", "unten"]`.
- Aussehen wie in den freigegebenen Reels: Holzrahmen, cremefarbenes Inneres mit Regalbrettern, Schubladen als Pastell-Karten
  (Beschriftung links, ohne Knauf), leere Fächer bis zu den kurzen Beinen am Boden (`legs`: Beinlänge, Standard 64).
- Hängeschrank (z. B. in der Küche über einem Tisch): `"legs": 0` und `"ground"` knapp unter der letzten Reihe
  (Höhe = 50 + Reihen × (rowH + 16), also `ground` ≈ y + Höhe + 12). Darunter bleibt Platz für Tisch, Teller und Figuren.
- Soll derselbe Schrank in der nächsten Szene mit neuen Zuständen weiterleben, einen zweiten Schrank mit gleicher Lage und
  eigenen Schubladen-ids anlegen (`"enter": "none"`, `"in"` kurz vor Szenenstart, `"wobble": 0` bei beiden); dieselbe id
  würde die Schubladen-Anker ab dem neuen Szenenstart neu suchen.
- Goldfäden zwischen zwei Schubladen-Reihen sind im 16-px-Spalt kaum sichtbar; für „nach unten“ lieber einen `arrow` mit
  Punkten (`{"x", "y"}`) links neben dem Schrank.

### Zustände (`states`) für Schubladen und Knoten
`normal`, `empty` (gestrichelter leerer Platz mit „?“ oder `emptyLabel`), `glow` (pulsiert golden), `gold` (Goldrahmen),
`check`, `cross`, `question` (Abzeichen), `shake` (wackelt kurz), `dim`, `heavy` (drückt), `red` (rosé Rand), `open` (zieht sich auf).
Kombinieren mit `+`: `"gold+check"`. Ein Zustand gilt bis zum nächsten; `shake` fällt nach 0,7 s zurück.

### tree – Knoten in Ebenen
```json
{"id": "plan", "type": "tree", "x": 540, "y": 560, "w": 920, "rowGap": 200,
 "levels": [[{"id": "laufen", "label": "Laufen", "color": "idea"}],
            [{"id": "montag", "label": "Montag früh laufen", "in": "Montag"}],
            [{"id": "schuhe", "label": "Schuhe vor die Tür", "in": "Schuhe", "states": [{"at": "Schuhe", "state": "glow"}]}]],
 "links": [{"from": "laufen", "to": "montag", "style": "gold", "in": "Montag"}, {"from": "montag", "to": "schuhe", "in": "Schuhe"}]}
```

### node – ein einzelner Knoten
`{"id": "n1", "type": "node", "x": 400, "y": 700, "w": 260, "h": 100, "label": "≈", "size": 76, "color": "idea", "states": [...]}`

### link / arrow – Verbindungen
`{"id": "l1", "type": "link", "from": "n1", "to": "n2", "style": "gold", "in": "...", "label": "so ähnlich", "bend": 0}`
- `from`/`to`: id eines Knotens, einer Schublade oder ein Punkt `{"x", "y"}`
- `style`: `gold` (gepunkteter Goldfaden), `line`, `dashed`/`arrow` (gestrichelter Pfeil), `red` (rosé Pfeil)

### card, bubble, thought, stamp, tag, icon
- `card`: `{"x", "y", "lines": ["Zeile 1", "*Zeile 2*"], "size": 52}` – weiße Karte
- `bubble`: `{"from": "papa", "text": "Wie lang brauchst du?", "x", "y"}` – Sprechblase mit Spitze zur Figur.
  Zwei gleichzeitige Blasen immer mit eigenem `x`/`y` setzen, damit sie sich nicht überlappen.
- `thought`: `{"from": "felix", "text": "Ich kann *Mathe* nicht.", "x", "y"}` – Denkblase mit drei Punkten
- `stamp`: `{"text": "Bild", "x", "y", "rot": -0.09, "size": 58}` – schräger Rosé-Stempel für Schlüsselwörter
- `tag`: `{"text": "nächster Tag", "x", "y", "color": "plum"}` – weiße Pille
- `icon`: `{"kind": "bulb", "x", "y", "size": 90}` – `bulb`, `check`, `cross`, `question`, `exclaim`, `heart` (`"beat": true` lässt es
  pochen wie ein Herz, Doppelschlag; `"bpm"` = Schläge pro Minute, Standard 120; z. B. an der Brust einer Figur fürs Herzklopfen), `star`, `moon`,
  `sun`, `clock`, `magnifier`, `balloon`, `plane`, `house`, `book`, `pencil`, `cloud`, `rain` (Regenwolke; `color` färbt auch hier die Wolke,
  z. B. `#B7B3C8` als graue Angstwolke), `zzz`, `note`, `hedgehog`
  (Igel, steht auf y + 0,3 × size, schaut nach rechts; `"look": "left"` spiegelt ihn), `planet` (Pastellkugel in `color`,
  `"ring": true` für einen Ring), `pluto` (beige Kugel mit hellem Herz), `lemon` (Zitrone mit Blatt), `bottle` (kleine Flasche), `cashew` (zwei Cashewkerne),
  `salt` (Salzstreuer; `"pour": true` dreht ihn kopfüber und lässt Salz rieseln, y = Deckelspitze, das Salz fällt nach unten),
  `toothbrush` (Zahnbürste; x/y = Mitte der Borsten, Stiel nach rechts, `"look": "left"` spiegelt, `"rot"` dreht
  (positiv = Stiel nach unten), `"paste": false` ohne Zahnpasta, `"brush": true` schrubbt hin und her), `spoon` (Löffel; x/y = Mitte der Löffelschale, `"rot"` dreht den Stiel: 0 = nach unten, positiv = nach links unten;
  `"food"`: Farbe für einen Bissen darauf), `penguin` (Pinguin, size = Höhe, y = Mitte, Füße bei y + 0,5 × size, schaut nach rechts, `"look": "left"` spiegelt;
  `"walk": true` watschelt, `"flap": true` schlägt mit der Flosse, `"swim": true` liegt im Wasser und schaukelt, z. B. mit y knapp unter der Grundlinie über einem `pool`;
  neben Figuren `"z": 3`), `bird` (runder Singvogel, size = Breite, `color` = Gefieder: Amsel `#4E4352`, Taube `#B7B3C8`, Spatz `#B48A66`;
  `"fly": true` flattert ohne Beine, `"beak"` färbt den Schnabel), `bat` (Fledermaus, size = Spannweite, flattert; `"hang": true` hängt kopfüber mit
  angelegten Flügeln, y = Punkt, an dem sie sich festhält, z. B. unter einem `tree`), `feather` (Feder, size = Länge, `"rot"` neigt sie, Standard −0,5);
  `scarf` (Strickschal mit Streifen und Fransen, size = Länge, `color`, `"stripe"`, `"rot"` neigt ihn, Standard −0,4; `"hang": true` hängt ihn
  in der Mitte gefaltet an x/y, beide Enden schwingen), `gift` (Geschenk mit Schleife, size = Breite, y = Mitte, Boden bei y + 0,45 × size,
  `color`, `"ribbon"`; `"open": true` legt den Deckel schräg daneben), `yarn` (Wollknäuel mit zwei Stricknadeln, `"needles": false` ohne), `pyjama` (Schlafanzug-Oberteil flach ausgebreitet, size = Breite
  mit Ärmeln, `color`, `"dots"` (Farbe der Sternchen, `false` = ohne), `"buttons"` (Standard 4), `"closed"` (wie viele Knöpfe von unten zu sind,
  die anderen sind offene Ringe), `"wiggle": true` wackelt);
  `carton` (leerer Pappkarton, size = Breite, x/y = Mitte des Kartons, Boden bei y + 0,31 × size, zwei Klappen offen zur Seite;
  `"closed": true` = zu mit Klebeband, `text` vorn drauf, `"heart": true` setzt ein rosa Herz darüber (Tierklinik), `"wiggle": true`
  lässt die Klappen wippen), `blocks` (drei Holz-Bauklötze, zwei unten, einer oben, size = Breite, Boden bei y + 0,46 × size,
  `"letters": ["A", "B", "C"]`, `"colors"`), `plaster` (Pflaster, size = Länge, `"rot"` neigt es, Standard −0,5, `"cross": true` = zwei als X),
  `shoes` (Paar Kinder-Turnschuhe von der Seite, size = Breite, x/y = Mitte, Sohlen bei y + 0,2 × size, Spitzen nach rechts, `"look": "left"`
  spiegelt; `color` = Obermaterial, `"sole"`, `"single": true` = nur ein Schuh, `"tight": true` = rosa Druckstriche an der Spitze (zu klein),
  `"wiggle": true` wippt; in einem offenen `carton` mit kleinerem `z` schauen sie aus der Schachtel);
  `coin` (Goldmünze, size = Durchmesser, x/y = Mitte; `text` prägt etwas ein, sonst ein Sternchen; `"stack": n` zeigt einen kleinen Stapel aus
  n Münzen von der Seite, Boden bei y + 0,3 × size; `"spin": true` dreht eine einzelne Münze), `card` (Bankkarte ohne Logo, size = Breite,
  Höhe 0,63 × size, x/y = Mitte, `"rot"` neigt sie (Standard −0,12), `color` = Plastik; `"tap": true` sendet drei pulsierende Wellen = das Piepen,
  `"magic": true` streut funkelnde Goldsterne darum = Zauberstab);
  `hedgehog` und `penguin` drehen sich mit `"rot"` um x/y (z. B. `3.05` = umgekippt auf dem Rücken, ein Plüschtier, das daliegt);
  als Schubladen- oder Knoten-`icon` gehen auch `bird` (mit `iconColor`), `penguin`, `feather`, `scarf`, `yarn`, `pyjama`, `carton`, `blocks`, `plaster`, `shoes`, `coin` und `card`; `bottle` mit `"pour": true` kippt die Flasche ohne Korken über den Punkt x/y
  (offener Hals, Körper links oben, `"look": "right"` spiegelt) und lässt Tropfen fallen
- Schubladen und Knoten mit `icon` können dazu `iconColor` haben (z. B. `"icon": "planet", "iconColor": "#E8A08A"`).

## Was die Engine selbst macht

- Zoom aus dem Universum in die Szene ab dem ersten Bild, Hook-Karte ab dem ersten Bild mit leichter Bewegung.
- Untertitel als Karaoke oben, sobald die Hook-Karte weg ist; Closing-Frage und CTA ohne Untertitel.
- Beim Closing zoomt das Bild hinaus ins Universum, die Fragekarte erscheint Wort für Wort, beim CTA kommt die Endkarte.
- Musik (Pads im Akkord der Szene, Spieluhr/Marimba/Glocken auf Treffern, Shaker), Geräusche (Pop, Holzklick,
  Rascheln, Boing, Stempel), Mischung auf −14 LUFS.
- Drei Varianten mit eigenem Hook, gleicher Hauptteil.

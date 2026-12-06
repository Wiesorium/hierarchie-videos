#!/usr/bin/env python3
"""Abhakliste für die Schulangst-Reihe (Martins Tabelle „Schulängste – Situationen und wie sie sich ausdrücken“).

Die Tabelle (Google Sheets, Blatt „Schulängste“) hat pro Zeile eine Angst mit Bewertung und in den Spalten nach dem
Video-Score die Winkel (meist sieben, z. B. „Ich (ohne Reveal)“, „Andere sind besser (z. B. Max)“ … „Versagensangst vor
Eltern“). Jede gefüllte Zelle ist ein Kinderzitat und wird ein eigenes Video.

Reihenfolge (wie Martins Blatt „Video-Reihenfolge“): Video-Score absteigend, dann Kursrelevanz, dann Häufigkeit, dann
Zeile. Eine angefangene Angst wird immer zuerst fertig gemacht. Wer in der Spalte „Videos (automatisch)“ „überspringen“
einträgt, nimmt die Angst aus der Reihe.

Der Fortschritt steht in state/schulaengste.json (Quelle der Wahrheit für „was ist fertig“); in die Tabelle schreibt der
Lauf nur die Statuszeile zurück (Spalte „Videos (automatisch)“).

Usage:
  python3 tools/schulaengste.py sync DATEI          # Tabelle einlesen (JSON von Sheets get_values oder CSV), Liste ergänzen
  python3 tools/schulaengste.py naechste [--max 4]  # das nächste Arbeitspaket (Angst + offene Winkel) als JSON
  python3 tools/schulaengste.py kind --zeile N "Lena, neun, …"     # Hauptfigur einer Angst festhalten
  python3 tools/schulaengste.py fertig --zeile N --winkel "Ich (ohne Reveal)" --ordner episodes/… [--titel "…"] [--cta teilen]
  python3 tools/schulaengste.py spalte --zeile N    # Zelle und Text für die Statusspalte der Tabelle
  python3 tools/schulaengste.py liste [--n 10]      # Überblick: die nächsten Ängste mit Stand
"""
import argparse, csv, datetime as dt, json, re, sys
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
STATE = ROOT / 'state' / 'schulaengste.json'
VIENNA = ZoneInfo('Europe/Vienna')
SHEET_ID = '1H8xkwoPlh-Ot97LatK4SD_3TsoDXzY29aKaiE1PSkiI'
STATUS_HEADER = 'Videos (automatisch)'
SKIP_WORDS = ('überspringen', 'ueberspringen', 'skip', 'nicht machen')


def load():
    if STATE.exists():
        return json.loads(STATE.read_text())
    return {'hinweis': '', 'quelle': {}, 'winkel': [], 'aengste': []}


def save(s):
    s['hinweis'] = ('Abhakliste der Schulangst-Reihe (tools/schulaengste.py). Eine Angst = eine Zeile in Martins Tabelle, '
                    'ein Winkel = ein Video. Reihenfolge: Video-Score, Kursrelevanz, Häufigkeit, Zeile.')
    s['aengste'].sort(key=rank_key)
    for i, a in enumerate(s['aengste'], 1):
        a['rang'] = i
    STATE.write_text(json.dumps(s, ensure_ascii=False, indent=1) + '\n')


def num(x):
    try:
        return float(str(x).replace(',', '.'))
    except ValueError:
        return 0.0


def rank_key(a):
    return (-a.get('score', 0), -a.get('kurs', 0), -a.get('haeufigkeit', 0), a.get('zeile', 9999))


def col_letter(i):
    s = ''
    i += 1
    while i:
        i, r = divmod(i - 1, 26)
        s = chr(65 + r) + s
    return s


def read_rows(path):
    p = Path(path)
    text = p.read_text()
    try:
        d = json.loads(text)
        if isinstance(d, dict) and 'content' in d:  # manche Connectoren packen das Ergebnis ein
            d = d['content']
        if isinstance(d, dict) and 'values' in d:
            return d['values']
        if isinstance(d, list):
            return d
    except json.JSONDecodeError:
        pass
    return list(csv.reader(text.splitlines()))


def find_col(header, prefix):
    for i, h in enumerate(header):
        if h.strip().lower().startswith(prefix.lower()):
            return i
    return None


def sync(path):
    rows = read_rows(path)
    header = [h.strip() for h in rows[0]]
    ci = {k: find_col(header, p) for k, p in [('kategorie', 'Kategorie'), ('angst', 'Angst'), ('haeufigkeit', 'Häufigkeit'),
                                              ('intensitaet', 'Intensität'), ('kurs', 'Kursrelevanz'),
                                              ('hierarchologie', 'Hierarchologie'), ('score', 'Video-Score')]}
    if ci['angst'] is None or ci['score'] is None:
        sys.exit(f'Spalten „Angst“ oder „Video-Score“ nicht gefunden: {header}')
    status_col = find_col(header, STATUS_HEADER)
    end = status_col if status_col is not None else len(header)
    winkel_cols = [(i, header[i]) for i in range(ci['score'] + 1, end) if header[i]]
    s = load()
    s['quelle'] = {'tabelle': SHEET_ID, 'blatt': 'Schulängste', 'eingelesen': dt.datetime.now(VIENNA).strftime('%Y-%m-%d %H:%M'),
                   'statusspalte': col_letter(status_col if status_col is not None else len(header))}
    s['winkel'] = [w for _, w in winkel_cols]
    by_name = {a['angst']: a for a in s['aengste']}
    seen, neu = set(), 0
    for r_i, r in enumerate(rows[1:], start=2):
        r = list(r) + [''] * (len(header) - len(r))
        name = str(r[ci['angst']]).strip()
        if not name:
            continue
        seen.add(name)
        a = by_name.get(name)
        if a is None:
            a = {'angst': name, 'status': 'offen', 'kind': None, 'videos': []}
            s['aengste'].append(a); by_name[name] = a; neu += 1
        a['zeile'] = r_i
        a['kategorie'] = str(r[ci['kategorie']]).strip() if ci['kategorie'] is not None else ''
        for k in ('haeufigkeit', 'intensitaet', 'kurs', 'hierarchologie', 'score'):
            if ci[k] is not None:
                a[k] = num(r[ci[k]])
        vids = {v['winkel']: v for v in a['videos']}
        new_list = []
        for i, w in winkel_cols:
            z = str(r[i]).strip()
            v = vids.pop(w, None)
            if v is None:
                if z:
                    new_list.append({'winkel': w, 'zitat': z, 'status': 'offen', 'ordner': None, 'titel': None, 'online': None})
                continue
            if v['status'] == 'offen':
                if not z:
                    continue  # Zelle geleert: Winkel fällt weg
                v['zitat'] = z
            new_list.append(v)
        new_list += [v for v in vids.values() if v['status'] != 'offen']  # fertige Videos nie verlieren
        a['videos'] = new_list
        mark = str(r[status_col]).strip().lower() if status_col is not None else ''
        if any(w in mark for w in SKIP_WORDS) and a['status'] in ('offen', 'übersprungen'):
            a['status'] = 'übersprungen'
        elif a['status'] == 'übersprungen' and not any(w in mark for w in SKIP_WORDS):
            a['status'] = 'offen'
        update_status(a)
    for a in s['aengste']:
        if a['angst'] not in seen and a['status'] == 'offen':
            a['status'] = 'nicht mehr in der Tabelle'
    save(s)
    print(f'ok: {len(seen)} Ängste eingelesen, {neu} neu, {len(winkel_cols)} Winkel-Spalten; Statusspalte {s["quelle"]["statusspalte"]}')


def update_status(a):
    if a['status'] in ('übersprungen', 'nicht mehr in der Tabelle'):
        return
    done = sum(v['status'] != 'offen' for v in a['videos'])
    if a['videos'] and done == len(a['videos']):
        a['status'] = 'erledigt'
    elif done:
        a['status'] = 'in Arbeit'
    else:
        a['status'] = 'offen'


def get(s, zeile):
    for a in s['aengste']:
        if a.get('zeile') == zeile and a['status'] != 'nicht mehr in der Tabelle':
            return a
    sys.exit(f'Keine Angst in Zeile {zeile}')


def naechste(max_n):
    s = load()
    order = sorted(s['aengste'], key=rank_key)
    a = next((x for x in order if x['status'] == 'in Arbeit'), None) or next((x for x in order if x['status'] == 'offen'), None)
    if a is None:
        print(json.dumps({'fertig': True, 'hinweis': 'Alle Ängste der Tabelle sind erledigt oder übersprungen.'}, ensure_ascii=False))
        return
    offen = [v for v in a['videos'] if v['status'] == 'offen']
    paket = {
        'angst': a['angst'], 'zeile': a['zeile'], 'rang': a.get('rang'), 'kategorie': a.get('kategorie'), 'score': a.get('score'),
        'kind': a.get('kind'),
        'videos_gesamt': len(a['videos']),
        'schon_fertig': [{'nr': a['videos'].index(v) + 1, 'winkel': v['winkel'], 'zitat': v['zitat'], 'ordner': v['ordner'],
                          'titel': v.get('titel'), 'cta': v.get('cta'), 'online': v.get('online')} for v in a['videos'] if v['status'] != 'offen'],
        'jetzt_machen': [{'nr': a['videos'].index(v) + 1, 'winkel': v['winkel'], 'zitat': v['zitat']} for v in offen[:max_n]],
        'danach_noch_offen': max(0, len(offen) - max_n),
    }
    print(json.dumps(paket, ensure_ascii=False, indent=1))


def set_kind(zeile, text):
    s = load(); a = get(s, zeile); a['kind'] = text; save(s); print('ok')


def fertig(zeile, winkel, ordner, titel, cta=None):
    s = load(); a = get(s, zeile)
    v = next((v for v in a['videos'] if v['winkel'] == winkel), None)
    if v is None:
        sys.exit(f'Winkel „{winkel}“ gibt es bei „{a["angst"]}“ nicht: {[x["winkel"] for x in a["videos"]]}')
    v['status'] = 'fertig'; v['ordner'] = ordner; v['titel'] = titel or v.get('titel')
    if cta:
        v['cta'] = cta
    v['fertig_am'] = dt.datetime.now(VIENNA).strftime('%Y-%m-%d')
    update_status(a); save(s)
    print(f'ok: {a["angst"]} – {sum(x["status"] != "offen" for x in a["videos"])}/{len(a["videos"])} fertig ({a["status"]})')


def mark_online(ordner, zeit):
    """Von tools/postiz_post.py aufgerufen, wenn ein Video eingeplant ist."""
    s = load()
    for a in s['aengste']:
        for v in a['videos']:
            if v.get('ordner') == ordner:
                v['online'] = zeit; v['status'] = 'geplant'
                update_status(a); save(s)
                return a
    return None


def series_dates(zeile):
    """Tage, an denen Videos dieser Angst schon eingeplant sind (für den 2-Tage-Abstand)."""
    s = load(); a = get(s, zeile)
    out = []
    for v in a['videos']:
        m = re.match(r'(\d{4}-\d{2}-\d{2})', v.get('online') or '')
        if m:
            out.append(dt.date.fromisoformat(m.group(1)))
    return out


def status_text(a):
    n = len(a['videos']); done = sum(v['status'] != 'offen' for v in a['videos'])
    tage = sorted(v['online'][:10] for v in a['videos'] if v.get('online'))
    fmt = lambda d: f'{int(d[8:10])}.{int(d[5:7])}.'
    online = f' · online {fmt(tage[0])}–{fmt(tage[-1])}{tage[-1][:4]}' if tage else ''
    kind = f' · {a["kind"].split(",")[0]}' if a.get('kind') else ''
    if a['status'] == 'erledigt':
        return f'✓ {done}/{n} Videos{kind}{online}'
    if a['status'] == 'in Arbeit':
        return f'{done}/{n} Videos (in Arbeit){kind}{online}'
    return a['status']


def spalte(zeile):
    s = load(); a = get(s, zeile)
    col = s['quelle'].get('statusspalte', 'O')
    print(json.dumps({'range': f'Schulängste!{col}{zeile}', 'wert': status_text(a)}, ensure_ascii=False))


def liste(n):
    s = load()
    order = sorted(s['aengste'], key=rank_key)
    for a in order[:n]:
        print(f"{a.get('rang', '?'):>3}. Z{a['zeile']:<4} {a.get('score', 0):>4.0f}  {a['status']:<14} {a['angst'][:70]}"
              + (f"  [{status_text(a)}]" if a['status'] in ('in Arbeit', 'erledigt') else ''))
    c = {}
    for a in s['aengste']:
        c[a['status']] = c.get(a['status'], 0) + 1
    print('Stand:', ', '.join(f'{k} {v}' for k, v in c.items()))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='cmd', required=True)
    p = sub.add_parser('sync'); p.add_argument('datei')
    p = sub.add_parser('naechste'); p.add_argument('--max', type=int, default=4)
    p = sub.add_parser('kind'); p.add_argument('--zeile', type=int, required=True); p.add_argument('text')
    p = sub.add_parser('fertig'); p.add_argument('--zeile', type=int, required=True); p.add_argument('--winkel', required=True)
    p.add_argument('--ordner', required=True); p.add_argument('--titel'); p.add_argument('--cta')
    p = sub.add_parser('spalte'); p.add_argument('--zeile', type=int, required=True)
    p = sub.add_parser('liste'); p.add_argument('--n', type=int, default=10)
    a = ap.parse_args()
    if a.cmd == 'sync': sync(a.datei)
    elif a.cmd == 'naechste': naechste(a.max)
    elif a.cmd == 'kind': set_kind(a.zeile, a.text)
    elif a.cmd == 'fertig': fertig(a.zeile, a.winkel, a.ordner, a.titel, a.cta)
    elif a.cmd == 'spalte': spalte(a.zeile)
    elif a.cmd == 'liste': liste(a.n)


if __name__ == '__main__':
    main()

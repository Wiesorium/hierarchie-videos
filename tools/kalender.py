#!/usr/bin/env python3
"""Posting-Kalender der Schulangst-Reihe: drei Plätze pro Tag, freie Plätze finden.

Martins Regel (6.12.2026):
- Drei Plätze pro Tag (Wiener Zeit): Vormittag 09:30, Mittag 12:30, Nachmittag 16:30.
- Die Videos einer Angst kommen an verschiedenen Tagen, mindestens zwei Tage auseinander (z. B. Mo, Mi, Fr …).
- Jedes Video nimmt den ersten freien Platz ab dem frühesten erlaubten Tag (frühestens morgen).

Belegt ist ein Platz, wenn dort schon ein Video steht:
- laut state/episodes.json (Feld "postiz" mit typ "geplant"), oder
- laut Postiz: ein Beitrag (QUEUE oder PUBLISHED, keine Entwürfe) auf Instagram hierarchologie, TikTok hierarchologe,
  YouTube Wiesorium oder X Wiesorium im Zeitfenster des Platzes (Vormittag 05–11, Mittag 11–14:30, Nachmittag 14:30–20 Uhr).

Usage:
  python3 tools/kalender.py                 # Belegung der nächsten 21 Tage und der nächste freie Platz
  python3 tools/kalender.py --tage 60       # länger
  python3 tools/kalender.py --offline       # ohne Postiz, nur state/episodes.json
"""
import argparse, datetime as dt, json, re, subprocess
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
API = 'https://api.postiz.com/public/v1'
VIENNA = ZoneInfo('Europe/Vienna')
ABSTAND_TAGE = 2
SLOTS = [  # (Name, Uhrzeit, Fenster von, Fenster bis) – Wiener Zeit
    ('vormittag', (9, 30), (5, 0), (11, 0)),
    ('mittag', (12, 30), (11, 0), (14, 30)),
    ('nachmittag', (16, 30), (14, 30), (20, 0)),
]
SLOT_NAMES = [s[0] for s in SLOTS]
CHANNEL_IDS = {
    'cmvycdtnd0cjqqs07k1rp862v',  # Instagram hierarchologie
    'cmvycakek0cemqs07omz77plx',  # TikTok hierarchologe
    'cmt22f8ms0i31pg0yi6o33l0p',  # YouTube Wiesorium
    'cmvycvhms0dyunk07m8zvgzml',  # X Wiesorium
}


def slot_of(local):
    """Welcher Platz (oder None) zu einer Wiener Uhrzeit gehört."""
    hm = (local.hour, local.minute)
    for name, _, start, end in SLOTS:
        if start <= hm < end:
            return name
    return None


def slot_time(day, name):
    hh, mm = next(s[1] for s in SLOTS if s[0] == name)
    return dt.datetime.combine(day, dt.time(hh, mm), VIENNA)


def parse_zeit(z):
    """'2026-12-08 09:30 Wiener Zeit' → datetime (Wien)."""
    m = re.match(r'(\d{4}-\d{2}-\d{2}) (\d{2}):(\d{2})', z or '')
    if not m:
        return None
    return dt.datetime.combine(dt.date.fromisoformat(m.group(1)), dt.time(int(m.group(2)), int(m.group(3))), VIENNA)


def occupied_from_state():
    occ = {}
    state = json.loads((ROOT / 'state' / 'episodes.json').read_text())
    for v in state['videos']:
        p = v.get('postiz') or {}
        if p.get('typ') != 'geplant':
            continue
        t = parse_zeit(p.get('zeit'))
        if t and slot_of(t):
            occ[(t.date(), slot_of(t))] = f"{v.get('titel', v.get('slug'))} (Repo)"
    return occ


def postiz_posts(start, end):
    url = f"{API}/posts?startDate={start.strftime('%Y-%m-%dT%H:%M:%S.000Z')}&endDate={end.strftime('%Y-%m-%dT%H:%M:%S.000Z')}"
    out = subprocess.run(['curl', '-sS', '-m', '120', '-w', '\n%{http_code}', '-H', 'Authorization: set-by-proxy', url],
                         capture_output=True, text=True)
    body, _, code = out.stdout.rpartition('\n')
    if out.returncode != 0 or not code.startswith('2'):
        raise RuntimeError(f'Postiz-Kalender nicht lesbar ({code or out.stderr.strip()[:200]})')
    return json.loads(body).get('posts', [])


def occupied_from_postiz(days_ahead=400):
    occ = {}
    now = dt.datetime.now(dt.timezone.utc)
    start = now - dt.timedelta(days=1)
    # Postiz liefert lange Zeiträume zuverlässig in Stücken von 90 Tagen
    while start < now + dt.timedelta(days=days_ahead):
        end = min(start + dt.timedelta(days=90), now + dt.timedelta(days=days_ahead))
        for p in postiz_posts(start, end):
            if (p.get('integration') or {}).get('id') not in CHANNEL_IDS or p.get('deletedAt'):
                continue
            if p.get('state') not in ('QUEUE', 'PUBLISHED'):
                continue
            t = dt.datetime.fromisoformat(p['publishDate'].replace('Z', '+00:00')).astimezone(VIENNA)
            s = slot_of(t)
            if s:
                occ.setdefault((t.date(), s), f"Postiz {p['integration'].get('providerIdentifier')} {t:%H:%M}")
        start = end
    return occ


def load_occupied(offline=False):
    occ = occupied_from_state()
    if not offline:
        for k, v in occupied_from_postiz().items():
            occ.setdefault(k, v)
    return occ


def first_free(occ, earliest):
    """Erster freier Platz ab dem Tag `earliest` (date). Gibt (date, slotname, datetime) zurück."""
    day = earliest
    while True:
        for name in SLOT_NAMES:
            if (day, name) not in occ:
                return day, name, slot_time(day, name)
        day += dt.timedelta(days=1)


def earliest_for(series_dates, today=None):
    """Frühester Tag für das nächste Video einer Angst: morgen, und mindestens ABSTAND_TAGE nach dem letzten Video."""
    today = today or dt.datetime.now(VIENNA).date()
    e = today + dt.timedelta(days=1)
    if series_dates:
        e = max(e, max(series_dates) + dt.timedelta(days=ABSTAND_TAGE))
    return e


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--tage', type=int, default=21); ap.add_argument('--offline', action='store_true')
    a = ap.parse_args()
    occ = load_occupied(a.offline)
    today = dt.datetime.now(VIENNA).date()
    print('Tag          ' + '  '.join(f'{n:<11}' for n in SLOT_NAMES))
    for i in range(1, a.tage + 1):
        d = today + dt.timedelta(days=i)
        print(f'{d:%a %d.%m.%Y} ' + '  '.join(f"{'belegt' if (d, n) in occ else 'frei':<11}" for n in SLOT_NAMES))
    d, n, t = first_free(occ, today + dt.timedelta(days=1))
    print(f'\nNächster freier Platz: {t:%a %d.%m.%Y %H:%M} ({n})')
    last = max((k[0] for k in occ), default=None)
    if last:
        print(f'Letzter belegter Tag: {last:%d.%m.%Y}')


if __name__ == '__main__':
    main()

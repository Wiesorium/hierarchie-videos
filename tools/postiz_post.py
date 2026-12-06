#!/usr/bin/env python3
"""Ein fertiges Video über Postiz auf Instagram (hierarchologie), TikTok (hierarchologe), YouTube (Wiesorium) und
X (Wiesorium) einplanen.

Martins Regel (6.12.2026, Schulangst-Reihe): Jedes fertige Video wird eingeplant (keine Entwürfe mehr). Drei Plätze pro
Tag, Wiener Zeit: Vormittag 09:30, Mittag 12:30, Nachmittag 16:30. Die Videos einer Angst (Feld "angst" im Eintrag in
state/episodes.json) kommen an verschiedenen Tagen, mindestens zwei Tage auseinander. Jedes Video nimmt den ersten freien
Platz ab dem frühesten erlaubten Tag (frühestens morgen). Belegte Plätze kommen aus state/episodes.json und aus Postiz
(siehe tools/kalender.py). Die Videos einer Angst in der Reihenfolge der Tabellen-Spalten einplanen.

Usage:
  python3 tools/postiz_post.py EPISODE                   # einplanen: nächster freier Platz nach der Regel oben
  python3 tools/postiz_post.py EPISODE --mode draft      # nur als Entwurf (gleiche Zeitwahl)
  Optionen: --at 2026-12-08T09:30 (Wiener Zeit, statt der Regel), --dry-run (nichts hochladen/anlegen; liest den
  Postiz-Kalender trotzdem), --offline (nur mit --dry-run: Postiz nicht lesen), --force

Braucht Netz zu api.postiz.com; der API-Schlüssel wird vom Proxy der Umgebung eingesetzt (Header Authorization).
Schreibt das Ergebnis in state/episodes.json (Feld "postiz") und in state/schulaengste.json (Feld "online") und bricht ab,
wenn schon ein Eintrag steht (ohne --force).
"""
import argparse, datetime as dt, html, json, re, subprocess, sys
from pathlib import Path
from zoneinfo import ZoneInfo

sys.path.insert(0, str(Path(__file__).resolve().parent))
import kalender  # noqa: E402
import schulaengste  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
API = 'https://api.postiz.com/public/v1'
VIENNA = ZoneInfo('Europe/Vienna')
CHANNELS = {
    'instagram': {'id': 'cmvycdtnd0cjqqs07k1rp862v', 'identifier': 'instagram-standalone', 'profile': 'hierarchologie'},
    'tiktok': {'id': 'cmvycakek0cemqs07omz77plx', 'identifier': 'tiktok-business', 'profile': 'hierarchologe'},
    'youtube': {'id': 'cmt22f8ms0i31pg0yi6o33l0p', 'identifier': 'youtube', 'profile': '@wiesorium'},
    'x': {'id': 'cmvycvhms0dyunk07m8zvgzml', 'identifier': 'x', 'profile': 'Wiesorium'},
}


def curl(args, data=None):
    cmd = ['curl', '-sS', '-m', '300', '-w', '\n%{http_code}', '-H', 'Authorization: set-by-proxy'] + args
    out = subprocess.run(cmd, input=data, capture_output=True, text=True)
    if out.returncode != 0:
        sys.exit(f'curl-Fehler: {out.stderr.strip()}')
    body, _, code = out.stdout.rpartition('\n')
    if not code.startswith('2'):
        sys.exit(f'Postiz antwortet {code}: {body[:500]}')
    return json.loads(body) if body.strip() else None


def to_html(text):
    return ''.join(f'<p>{html.escape(line, quote=False)}</p>' if line.strip() else '<p></p>' for line in text.split('\n'))


def post_time(state, entry, at, offline):
    """Zeit nach Martins Regel: erster freier Platz, frühestens morgen und 2 Tage nach dem letzten Video derselben Angst."""
    if at:
        t = dt.datetime.fromisoformat(at).replace(tzinfo=kalender.VIENNA)
        if t < dt.datetime.now(kalender.VIENNA) + dt.timedelta(minutes=20):
            sys.exit('--at liegt in der Vergangenheit oder zu knapp (weniger als 20 Minuten)')
        return t, kalender.slot_of(t) or 'frei gewählt'
    try:
        occ = kalender.load_occupied(offline)
    except RuntimeError as e:
        sys.exit(f'{e} – ohne Kalender wird nichts eingeplant (sonst drohen Doppelbelegungen)')
    series = []
    if entry.get('angst'):
        for v in state['videos']:
            p = v.get('postiz') or {}
            if v is not entry and v.get('angst') == entry['angst'] and p.get('typ') == 'geplant':
                t = kalender.parse_zeit(p.get('zeit'))
                if t:
                    series.append(t.date())
    day, name, t = kalender.first_free(occ, kalender.earliest_for(series))
    return t, name


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('episode'); ap.add_argument('--mode', choices=['schedule', 'draft'], default='schedule')
    ap.add_argument('--at'); ap.add_argument('--dry-run', action='store_true'); ap.add_argument('--force', action='store_true')
    ap.add_argument('--offline', action='store_true')
    a = ap.parse_args()
    if a.offline and not a.dry_run:
        sys.exit('--offline nur zusammen mit --dry-run')
    ep = Path(a.episode).resolve()
    sb = json.loads((ep / 'storyboard.json').read_text()); cap = json.loads((ep / 'captions.json').read_text())
    videos = sorted((ep / 'out').glob(f"{sb['slug']}-hook-*.mp4"))
    if len(videos) != 1:
        sys.exit(f'Erwarte genau ein MP4 in {ep}/out, gefunden: {[v.name for v in videos]}')
    video = videos[0]

    state_p = ROOT / 'state' / 'episodes.json'; state = json.loads(state_p.read_text())
    rel = str(ep.relative_to(ROOT))
    entry = next((v for v in state['videos'] if v.get('ordner') == rel), None)
    if entry is None:
        sys.exit(f'{rel} steht nicht in state/episodes.json – zuerst den Eintrag anlegen')
    if entry.get('postiz') and not a.force:
        sys.exit(f'{rel} ist schon in Postiz ({entry["postiz"].get("typ")}); nichts doppelt anlegen (--force zum Überschreiben)')

    # Längen prüfen
    problems = []
    if len(cap['instagram']) > 2200: problems.append('Instagram-Caption > 2200 Zeichen')
    if cap['instagram'].count('#') > 30: problems.append('Instagram: mehr als 30 Hashtags')
    if len(cap['tiktok']) > 2200: problems.append('TikTok-Text > 2200 Zeichen')
    if len(cap['youtube_titel']) > 100: problems.append('YouTube-Titel > 100 Zeichen')
    if len(cap['youtube_beschreibung']) > 5000: problems.append('YouTube-Beschreibung > 5000 Zeichen')
    x_text = cap.get('x') or cap['tiktok']
    if len(x_text) > 280: problems.append('X-Text > 280 Zeichen (Feld "x" in captions.json kürzen)')
    if problems:
        sys.exit('Captions anpassen: ' + '; '.join(problems))

    when, slot = post_time(state, entry, a.at, a.offline)
    date_utc = when.astimezone(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
    print(f'{video.name}: {a.mode} für {when:%a %d.%m.%Y %H:%M} Wiener Zeit ({slot}, {date_utc})')

    # Kanäle prüfen
    if not a.dry_run:
        integ = {i['id']: i for i in curl([f'{API}/integrations'])}
        for name, c in CHANNELS.items():
            i = integ.get(c['id'])
            if not i or i.get('disabled'):
                sys.exit(f'Kanal {name} ({c["profile"]}) fehlt oder ist in Postiz deaktiviert')

    media = {'id': 'DRY', 'path': 'https://uploads.postiz.com/DRY.mp4'} if a.dry_run else \
        curl(['-F', f'file=@{video};type=video/mp4', f'{API}/upload'])
    img = [{'id': media['id'], 'path': media['path']}]
    tiktok_title = cap['titel'] if len(cap['titel']) <= 90 else cap['titel'][:87] + '…'
    posts = [
        {'integration': {'id': CHANNELS['instagram']['id']}, 'value': [{'content': to_html(cap['instagram']), 'image': img}],
         'settings': {'__type': 'instagram-standalone', 'post_type': 'post', 'made_with_ai': True}},
        {'integration': {'id': CHANNELS['tiktok']['id']}, 'value': [{'content': to_html(cap['tiktok']), 'image': img}],
         'settings': {'__type': 'tiktok-business', 'title': tiktok_title, 'privacy_level': 'PUBLIC_TO_EVERYONE', 'duet': True,
                      'stitch': True, 'comment': True, 'autoAddMusic': 'no', 'brand_content_toggle': False,
                      'brand_organic_toggle': False, 'video_made_with_ai': True, 'content_posting_method': 'DIRECT_POST'}},
        {'integration': {'id': CHANNELS['youtube']['id']}, 'value': [{'content': to_html(cap['youtube_beschreibung']), 'image': img}],
         'settings': {'__type': 'youtube', 'title': cap['youtube_titel'], 'type': 'public', 'selfDeclaredMadeForKids': 'no',
                      'made_with_ai': True}},
        {'integration': {'id': CHANNELS['x']['id']}, 'value': [{'content': to_html(x_text), 'image': img}],
         'settings': {'__type': 'x', 'who_can_reply_post': 'everyone', 'post_type': 'post', 'made_with_ai': True}},
    ]
    body = {'type': a.mode, 'date': date_utc, 'shortLink': False, 'tags': [], 'posts': posts}
    if a.dry_run:
        for post in posts:
            st = post['settings']
            print(f"- {st['__type']:<21} {post['integration']['id']}  Text {len(post['value'][0]['content'])} Zeichen (HTML)  "
                  f"{ {k: v for k, v in st.items() if k in ('title', 'post_type', 'made_with_ai', 'video_made_with_ai', 'who_can_reply_post')} }")
        print('Trockenlauf: nichts hochgeladen, nichts angelegt'); return
    res = curl(['-H', 'Content-Type: application/json', '-X', 'POST', '--data-binary', '@-', f'{API}/posts'],
               data=json.dumps(body, ensure_ascii=False))
    print(json.dumps(res, ensure_ascii=False))
    entry['postiz'] = {
        'typ': 'geplant' if a.mode == 'schedule' else 'entwurf',
        'zeit': f'{when:%Y-%m-%d %H:%M} Wiener Zeit',
        'slot': slot,
        'kanaele': ['instagram hierarchologie', 'tiktok hierarchologe', 'youtube Wiesorium', 'x Wiesorium'],
        'video': media['path'],
        'antwort': res,
    }
    state_p.write_text(json.dumps(state, ensure_ascii=False, indent=1) + '\n')
    print('ok: in state/episodes.json eingetragen')
    if a.mode == 'schedule' and schulaengste.mark_online(rel, entry['postiz']['zeit']):
        print('ok: in state/schulaengste.json als eingeplant abgehakt')


if __name__ == '__main__':
    main()

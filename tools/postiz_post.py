#!/usr/bin/env python3
"""Ein fertiges Video über Postiz auf Instagram (hierarchologie), TikTok (hierarchologe) und YouTube (Wiesorium) bringen.

Martins Regel (3.12.2026): Pro Lauf wird nur Video a (Kinderzitat) gepostet, b und c landen als Entwurf in Postiz.
Zeiten (Wiener Zeit): Morgenlauf → 11:30 am selben Tag, Abendlauf → 18:30 am nächsten Tag. Liegt die Zeit weniger als
20 Minuten in der Zukunft, wird sie auf jetzt + 20 Minuten geschoben.

Usage:
  python3 tools/postiz_post.py EPISODE --mode schedule   # Video a: einplanen (Zeit aus dem Ordnernamen)
  python3 tools/postiz_post.py EPISODE --mode draft      # Video b, c: Entwurf zur selben Zeit
  Optionen: --at 2026-12-04T11:30 (Wiener Zeit, statt der Regel), --dry-run (nichts hochladen/anlegen), --force

Braucht Netz zu api.postiz.com; der API-Schlüssel wird vom Proxy der Umgebung eingesetzt (Header Authorization).
Schreibt das Ergebnis in state/episodes.json (Feld "postiz") und bricht ab, wenn dort schon ein Eintrag steht (ohne --force).
"""
import argparse, datetime as dt, html, json, re, subprocess, sys
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
API = 'https://api.postiz.com/public/v1'
VIENNA = ZoneInfo('Europe/Vienna')
CHANNELS = {
    'instagram': {'id': 'cmvycdtnd0cjqqs07k1rp862v', 'identifier': 'instagram-standalone', 'profile': 'hierarchologie'},
    'tiktok': {'id': 'cmvycakek0cemqs07omz77plx', 'identifier': 'tiktok-business', 'profile': 'hierarchologe'},
    'youtube': {'id': 'cmt22f8ms0i31pg0yi6o33l0p', 'identifier': 'youtube', 'profile': '@wiesorium'},
}
SLOT_TIME = {'morgen': (0, 11, 30), 'abend': (1, 18, 30)}  # (Tage nach dem Lauf, Stunde, Minute), Wiener Zeit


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


def post_time(ep, at):
    now = dt.datetime.now(VIENNA)
    if at:
        t = dt.datetime.fromisoformat(at).replace(tzinfo=VIENNA)
    else:
        m = re.match(r'(\d{4}-\d{2}-\d{2})-(morgen|abend)-', ep.name)
        if not m:
            sys.exit('Ordnername ohne Datum/Slot (JJJJ-MM-TT-morgen|abend-…): bitte --at angeben')
        days, hh, mm = SLOT_TIME[m.group(2)]
        t = dt.datetime.combine(dt.date.fromisoformat(m.group(1)) + dt.timedelta(days=days), dt.time(hh, mm), VIENNA)
    earliest = now + dt.timedelta(minutes=20)
    if t < earliest:
        t = (earliest + dt.timedelta(minutes=4)).replace(second=0, microsecond=0)
        t = t.replace(minute=t.minute - t.minute % 5)
    return t


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('episode'); ap.add_argument('--mode', choices=['schedule', 'draft'], required=True)
    ap.add_argument('--at'); ap.add_argument('--dry-run', action='store_true'); ap.add_argument('--force', action='store_true')
    a = ap.parse_args()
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
    if problems:
        sys.exit('Captions anpassen: ' + '; '.join(problems))

    when = post_time(ep, a.at)
    date_utc = when.astimezone(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
    print(f'{video.name}: {a.mode} für {when:%d.%m.%Y %H:%M} Wiener Zeit ({date_utc})')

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
    ]
    body = {'type': a.mode, 'date': date_utc, 'shortLink': False, 'tags': [], 'posts': posts}
    if a.dry_run:
        print(json.dumps(body, ensure_ascii=False, indent=1)[:3000]); return
    res = curl(['-H', 'Content-Type: application/json', '-X', 'POST', '--data-binary', '@-', f'{API}/posts'],
               data=json.dumps(body, ensure_ascii=False))
    print(json.dumps(res, ensure_ascii=False))
    entry['postiz'] = {
        'typ': 'geplant' if a.mode == 'schedule' else 'entwurf',
        'zeit': f'{when:%Y-%m-%d %H:%M} Wiener Zeit',
        'kanaele': ['instagram hierarchologie', 'tiktok hierarchologe', 'youtube Wiesorium'],
        'video': media['path'],
        'antwort': res,
    }
    state_p.write_text(json.dumps(state, ensure_ascii=False, indent=1) + '\n')
    print('ok: in state/episodes.json eingetragen')


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Zeiten und Ton für den Fernrohr-Film.
  python3 engine-fernrohr/ton.py zeit ORDNER   -> ORDNER/zeit.json (Wörter, Lippen-Hüllkurve, Dauer)
  python3 engine-fernrohr/ton.py mix  ORDNER   -> ORDNER/work/mix.wav (Stimme + Musik + Geräusche, -14 LUFS)
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'engine'))
import audio as A  # noqa: E402
import build as B  # noqa: E402
SR = A.SR


def laden(ep):
    main = B.decode(ep / 'audio' / 'main.mp3'); hook = B.decode(ep / 'audio' / 'hook-a.mp3')
    words = B.load_words(ep / 'audio' / 'words.json'); hs = B.speech_span(hook)
    off = hs[1] + 0.16 - words[0]['s']
    ms = B.speech_span(main); dur = off + max(ms[1], words[-1]['e']) + 2.1
    return main, hook, words, off, dur


def zeit(ep):
    main, hook, words, off, dur = laden(ep)
    v = np.zeros(int((dur + 1) * SR)); A.place(v, hook, 0); A.place(v, main, off)
    env = B.envelope(v, int(dur * 30) + 2)
    (ep / 'zeit.json').write_text(json.dumps({'off': round(off, 3), 'dur': round(dur, 3), 'words': [{'w': w['w'], 's': w['s'], 'e': w['e']} for w in words], 'env': env}, ensure_ascii=False))
    print('off', round(off, 3), 'dur', round(dur, 2), 'Bilder', int(dur * 30))


def bp(x, lo, hi, o=2):
    return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)


def schieb(rng, d=0.42):  # Fernrohr-Stufe: gleiten, dann einrasten
    n = int(d * SR); t = np.arange(n) / SR; x = A.noise(n, rng); f = np.linspace(0, 1, n)
    y = bp(x, 700, 2600) * (0.3 + 0.7 * f) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7 * 0.5
    m = int(0.35 * SR); u = np.arange(m) / SR
    kl = (np.sin(2 * np.pi * 1870 * u) * np.exp(-u * 38) + 0.6 * np.sin(2 * np.pi * 3120 * u) * np.exp(-u * 55) + 0.8 * np.sin(2 * np.pi * 240 * u) * np.exp(-u * 40)) * 0.8
    out = np.zeros(n + m); out[:n] += y; out[n - 300:n - 300 + m] += kl; return out


def wumm(rng):
    n = int(0.9 * SR); t = np.arange(n) / SR; f = 38 + 60 * np.exp(-t * 16)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.6) + A.onepole_lp(A.noise(n, rng), 320) * np.exp(-t * 9) * 1.6


def glitzer(rng, notes, step=0.07):
    out = np.zeros(int((len(notes) * step + 1.6) * SR))
    for i, m in enumerate(notes): A.place(out, A.pluck(A.midi_hz(m), 1.4, 'musicbox') * (0.8 - 0.04 * i), i * step)
    return out


def kritzel(rng, d=0.36):
    n = int(d * SR); t = np.arange(n) / SR
    return bp(A.noise(n, rng), 1800, 5200) * (0.55 + 0.45 * np.sin(2 * np.pi * 17 * t)) * np.sin(np.pi * t / d) ** 0.6 * 0.4


def motor(rng, d=2.0):
    n = int(d * SR); t = np.arange(n) / SR; f = 62 - 18 * t / d
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + A.noise(n, rng) * 0.25
    y = A.onepole_lp(x, 240) * np.clip(t / 0.4, 0, 1) * np.clip((d - t) / 0.7, 0, 1); m = int(0.5 * SR); u = np.arange(m) / SR
    A.place(y, bp(A.noise(m, rng), 1500, 6000) * np.exp(-u * 7) * 0.35, d - 0.62); return y


def gitarre(f, d=1.2):  # weich gezupft (Karplus-Strong)
    n = int(d * SR); p = max(2, int(SR / f)); r = np.random.default_rng(int(f * 10)); b = A.onepole_lp(r.uniform(-1, 1, p), 3800); y = np.zeros(n); b = b - b.mean()
    from scipy.signal import lfilter
    x = np.zeros(n); x[:p] = b; a = np.zeros(p + 2); a[0] = 1; a[p] = -0.4975; a[p + 1] = -0.4975; y = lfilter([1], a, x)
    return y * np.clip((d - np.arange(n) / SR) / 0.15, 0, 1)


def musik(P, total):
    rng = np.random.default_rng(3); T = P['T']; S = {s[0]: s for s in P['S']}; n = int(total * SR) + SR; bed = np.zeros(n); fx = np.zeros(n); bpm = 96; beat = 60 / bpm
    moll = [(0, S['knaeuel'][1]), (S['riese'][1], S['riese'][2]), (S['frage'][1], T['es'])]
    dur, mol = ['D', 'A', 'Bm', 'G'], ['Bm', 'G', 'Em', 'F#m']
    def ist_moll(t): return any(a <= t < b for a, b in moll)
    bars = int(total / (4 * beat)) + 1
    for k in range(bars):
        t0 = k * 4 * beat; m = ist_moll(t0 + 0.1); ch = (mol if m else dur)[k % 4]; mid = A.chord_midis(ch, 4)
        seg = sum(A.pad_voice(A.midi_hz(q), int((4 * beat + 1.0) * SR), rng) * (0.5 if i == 0 else 0.3) for i, q in enumerate(mid)) * A.adsr(int((4 * beat + 1.0) * SR), 0.5, 1.0)
        A.place(bed, A.onepole_lp(seg, 1300) * 0.19, t0)
        voll = t0 > S['stufe1'][1] - 0.5; pat = [1, 3, 2, 4, 3, 2, 4, 3]
        for e in range(8):
            t = t0 + e * beat / 2
            if t > total - 1.6: break
            if m and e % 2: continue
            v = 0.17 if e % 4 == 0 else 0.11; A.place(bed, gitarre(A.midi_hz(mid[pat[e]] + (12 if not m and e in (3, 6) else 0))), t + rng.uniform(-.006, .006), v * 2.1)
            if voll and not m: A.place(bed, A.sfx('rustle', rng)[: int(0.045 * SR)], t, 0.22 if e % 2 else 0.12)
        for b in (0, 2):
            t = t0 + b * beat
            if t < total - 2: A.place(bed, A.pluck(A.midi_hz(mid[0] - 12), 0.9, 'marimba'), t, 0.34)
            if voll and not m and t < total - 2: A.place(bed, A.sfx('kick', rng), t, 0.32)
            if voll and not m and t < total - 2: A.place(bed, bp(A.noise(int(.09 * SR), rng), 1400, 5200) * np.exp(-np.arange(int(.09 * SR)) / SR * 45), t + beat, 0.12)
    # Geräusche an den Bildern
    for s in P['S'][1:]:
        A.place(fx, A.sfx('whoosh', rng), s[1] - 0.28, 0.42 if s[3] == 'wisch' else 0.3)
        if s[3] == 'iris': A.place(fx, glitzer(rng, [74, 78, 81, 85, 86], 0.06), s[1] - 0.05, 0.12)
    for t in ('lukas', 'donn', 'hin', 'proz', 'rab', 'letzte'): A.place(fx, A.sfx('pop', rng), T[t], 0.26)
    A.place(fx, A.pluck(A.midi_hz(83), 1.2, 'bell'), T['keins'], 0.18); A.place(fx, A.pluck(A.midi_hz(86), 1.2, 'bell'), T['keins'] + .12, 0.16)
    A.place(fx, kritzel(rng, 0.45), T['heute'], 0.5); A.place(fx, A.sfx('boing', rng), T['echt'] + 0.05, 0.36); A.place(fx, A.sfx('pop', rng), T['punkt'] + 0.75, 0.4)
    A.place(fx, glitzer(rng, [81, 86, 90], 0.09), T['nimmt'] + 0.7, 0.2)
    A.place(fx, wumm(rng), T['schul'] + 0.06, 0.62); A.place(fx, wumm(rng), T['riesen'] + 0.05, 0.5)
    for t in (T['zieht'], T['noch']): A.place(fx, schieb(rng), t + 0.5, 0.5)
    for i in range(5): A.place(fx, A.pluck(A.midi_hz([74, 76, 78, 81, 83][i]), 1.0, 'marimba'), T['jetzt5'] + 0.1 + i * 0.12, 0.26)
    A.place(fx, glitzer(rng, [81, 83, 86, 90], 0.13), T['vier'] + 0.1, 0.34); A.place(fx, A.sfx('boing', rng), T['text'], 0.24)
    A.place(fx, kritzel(rng, 0.3), T['fragt'] + 0.9, 0.35); A.place(fx, A.pluck(A.midi_hz(78), 1.6, 'bell'), T['genau'], 0.3); A.place(fx, A.sfx('kick', rng), T['genau'], 0.6)
    for i in range(7): A.place(fx, A.sfx('click', rng), T['scharf'] + 0.35 + i * 0.13, 0.16)
    A.place(fx, A.pluck(A.midi_hz(86), 1.4, 'bell'), T['scharf'] + 1.3, 0.2)
    A.place(fx, A.sfx('boing', rng), T['klein'], 0.32)
    for i in range(4): A.place(fx, A.sfx('click', rng), T['wohnt'] + 0.35 + i * 0.24, 0.3)
    A.place(fx, A.sfx('stamp', rng), P['T']['wohnt'] + 1.2, 0.0); A.place(fx, A.sfx('whoosh', rng), T['es'] - 0.05, 0.3); A.place(fx, A.sfx('kick', rng), T['frage'], 0.55); A.place(fx, A.pluck(A.midi_hz(74), 1.6, 'bell'), T['frage'], 0.26)
    A.place(fx, A.sfx('rustle', rng), T['etwas'] + 0.1, 0.7)
    zw = (T['zuerst'] - T['eins']) / 4
    for i in range(4): A.place(fx, A.pluck(A.midi_hz([74, 78, 81, 86][i]), 1.1, 'marimba'), T['eins'] + i * zw, 0.32); A.place(fx, A.sfx('pop', rng), T['zuerst'] + 0.15 + i * 0.12, 0.2)
    for i in range(2): A.place(fx, kritzel(rng), T['zahlen'] + i * 0.38, 0.75)
    A.place(fx, glitzer(rng, [78, 81, 86, 90, 93], 0.07), T['anfang'], 0.26)
    A.place(fx, glitzer(rng, [86, 83, 81, 78], 0.2), T['kleiner'] + 0.3, 0.16); A.place(fx, A.sfx('pop', rng), T['ganz'] + 0.2, 0.26)
    A.place(fx, motor(rng, 2.2), T['steht'] - 0.35, 0.3)
    A.place(fx, A.pluck(A.midi_hz(78), 1.6, 'bell'), T['q'] + 0.02, 0.2); A.place(fx, schieb(rng), T['cta'] - 0.05, 0.3); A.place(fx, glitzer(rng, [74, 78, 81, 86, 90, 93], 0.08), T['cta'] + 0.45, 0.26); A.place(fx, A.sfx('pop', rng), T['cta'] + 1.4, 0.3)
    return bed, fx


def mix(ep):
    import soundfile as sf, pyloudnorm as pyln
    from scipy.ndimage import maximum_filter1d
    main, hook, words, off, dur = laden(ep); P = json.loads(subprocess.run(['node', str(ROOT / 'engine-fernrohr' / 'film.mjs'), str(ep), '--plan'], capture_output=True, text=True, check=True).stdout)
    n = int(dur * SR) + SR; v = np.zeros(n); A.place(v, hook, 0); A.place(v, main, off); bed, fx = musik(P, dur); bed = np.resize(np.pad(bed, (0, max(0, n - len(bed)))), n); fx = np.pad(fx, (0, max(0, n - len(fx))))[:n]
    d = A.duck_curve(v, n); rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2) + 1e-12)
    bed = bed / rms(bed) * rms(v) * 10 ** (-13 / 20) * (1 - 0.42 * d); fx = fx * (1 - 0.3 * d) * 0.62 * rms(v) / 0.12
    out = v + bed + fx; out[: int(.004 * SR)] *= np.linspace(0, 1, int(.004 * SR)); fo = int(0.9 * SR); e = int(dur * SR); out = out[:e]; out[-fo:] *= np.linspace(1, 0, fo) ** 1.3
    m = pyln.Meter(SR); ceil = 10 ** (-1.2 / 20)
    for _ in range(3): out = out * 10 ** ((-14 - m.integrated_loudness(out)) / 20); out = np.where(np.abs(out) > 0.7 * ceil, np.sign(out) * (0.7 * ceil + 0.3 * ceil * np.tanh((np.abs(out) - 0.7 * ceil) / (0.3 * ceil))), out)
    (ep / 'work').mkdir(exist_ok=True); sf.write(ep / 'work' / 'mix.wav', out.astype(np.float32), SR); print('LUFS', round(m.integrated_loudness(out), 2), 'Spitze', round(20 * np.log10(np.max(np.abs(out))), 2), 'Musik unter Stimme (dB)', round(20 * np.log10(rms(bed) / rms(v)), 1))


if __name__ == '__main__':
    ep = Path(sys.argv[2]).resolve(); {'zeit': zeit, 'mix': mix}[sys.argv[1]](ep)

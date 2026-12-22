#!/usr/bin/env python3
"""Rendert den Fernrohr-Film: python3 engine-fernrohr/rendern.py ORDNER NAME [--ohne-stimme]"""
import json, subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent; ep = Path(sys.argv[1]).resolve(); name = sys.argv[2]
dur = json.loads((ep / 'zeit.json').read_text())['dur']; N = int(dur * 30); (ep / 'work').mkdir(exist_ok=True); (ep / 'out').mkdir(exist_ok=True)
k = 8; step = -(-N // k); parts = [(i, i * step, min(N, (i + 1) * step)) for i in range(k)]
def teil(p):
    i, a, b = p; tmp = ep / 'work' / f'tmp{i}.mp4'; dst = ep / 'work' / f'teil{i}.mp4'
    n = subprocess.Popen(['node', str(ROOT / 'engine-fernrohr' / 'film.mjs'), str(ep), '--from', str(a), '--to', str(b)], stdout=subprocess.PIPE)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1080x1920', '-r', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', str(tmp)], stdin=n.stdout, check=True)
    assert n.wait() == 0; tmp.rename(dst); return dst
with ThreadPoolExecutor(os.cpu_count()) as ex: files = list(ex.map(teil, parts))
lst = ep / 'work' / 'liste.txt'; lst.write_text(''.join(f"file '{f}'\n" for f in files)); out = ep / 'out' / f'{name}.mp4'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-i', str(ep / 'work' / 'mix.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', str(out)], check=True)
print(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size:stream=codec_type,width,height', '-of', 'compact', str(out)], capture_output=True, text=True).stdout)

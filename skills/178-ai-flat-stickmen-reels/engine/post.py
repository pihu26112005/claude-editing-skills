#!/usr/bin/env python3
"""Sound for a reel of this style: a synthesised motivational trap beat that follows the story, plus whooshes and small effects. No files needed.
Usage: post.py <reel dir> <work dir> [ref.mp4]   (needs picture.mp4 in work) -> final.mp4 at -14 LUFS; with ref.mp4 also final_refaudio.mp4 (reference sound, timing test only).
sound.json:
  "bpm": 84.2, "key": [chord roots in Hz, one per bar], "end": seconds where the music stops,
  "sections": [{"from", "to", "kind": "intro" | "sad" (filtered, no drums) | "beat" | "break" (drums out, riser) | "drop" (big)}],
  "hits": [{"synth": whoosh | impact | flash | type | coins | clack | cheer | shutter | rain | laugh, "at", "gain", "len"}]"""
import json, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt
reel, work = sys.argv[1], sys.argv[2]; ref = sys.argv[3] if len(sys.argv) > 3 else None
SR = 48000; R = np.random.default_rng(5); TAU = 2 * np.pi
snd = json.load(open(f'{reel}/sound.json')); D = json.load(open(f'{work}/timeline.json'))['duration']; N = int(D * SR)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'lowpass', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'highpass', fs=SR, output='sos'), x)
def bp(x, a, b): return sosfilt(butter(2, [a, b], 'bandpass', fs=SR, output='sos'), x)
def noise(n): return R.standard_normal(n)
def put(o, a, x):
    a = int(a * SR) if isinstance(a, float) else int(a)
    if a < 0: x = x[-a:]; a = 0
    if a < len(o): x = x[:len(o) - a]; o[a:a + len(x)] += x
def env(n, a=.005, d=None):
    t = np.arange(n) / SR; e = np.minimum(1, t / a)
    return e * (np.exp(-t * d) if d else 1)

# ---------- instruments
def kick(big=False):
    n = int(.5 * SR); t = np.arange(n) / SR; f = 45 + 110 * np.exp(-t * 32); ph = TAU * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * (5 if big else 8)) + .5 * lp(noise(n), 3000) * np.exp(-t * 90); return np.tanh(x * (2.2 if big else 1.6))
def snare():
    n = int(.35 * SR); t = np.arange(n) / SR; return (.6 * np.sin(TAU * 190 * t) * np.exp(-t * 25) + bp(noise(n), 1200, 7000) * np.exp(-t * 14) * 1.3 + hp(noise(n), 5000) * np.exp(-t * 30) * .4)
def clap():
    n = int(.3 * SR); t = np.arange(n) / SR; e = sum(np.exp(-np.maximum(0, t - d) * 60) * (t >= d) for d in (0, .011, .022)) + .6 * np.exp(-t * 12); return bp(noise(n), 900, 5000) * e * .9
def hat(open_=False):
    n = int((.25 if open_ else .05) * SR); t = np.arange(n) / SR; return hp(noise(n), 7000, 4) * np.exp(-t * (14 if open_ else 90)) * .75
def bass808(f, L):
    n = int(L * SR); t = np.arange(n) / SR; g = f * (1 + .6 * np.exp(-t * 40)); x = np.sin(TAU * np.cumsum(g) / SR) * np.exp(-t * .9) * np.minimum(1, t / .004)
    return np.tanh(x * 1.8) * np.minimum(1, (L - t) / .03)
def piano(f, L, vel=1.):
    n = int(L * SR); t = np.arange(n) / SR; x = sum(np.sin(TAU * f * k * t * (1 + .0004 * k * k)) * a * np.exp(-t * (1.6 + k * .9)) for k, a in ((1, 1), (2, .45), (3, .22), (4, .12), (5, .06)))
    return x * np.minimum(1, t / .003) * vel * np.minimum(1, (L - t) / .05)
def pad(fs, L):
    n = int(L * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f in fs:
        for d in (-.004, 0, .005):
            ph = R.uniform(0, TAU); s = 2 * ((f * (1 + d) * t + ph / TAU) % 1) - 1; x += s
    x = lp(x, 2600) / (len(fs) * 3); e = np.minimum(1, t / .4) * np.minimum(1, (L - t) / .4); return x * e
def brass(fs, L):
    n = int(L * SR); t = np.arange(n) / SR; x = sum(np.sign(np.sin(TAU * f * t)) * .5 + (2 * ((f * 1.003 * t) % 1) - 1) for f in fs)
    cut = 600 + 2200 * np.minimum(1, t / .25); x = np.concatenate([lp(x[max(0, i - 2400):i + 4800], c)[-len(x[i:i + 4800]):] for i, c in zip(range(0, n, 4800), cut[::4800])])
    return x / len(fs) * np.minimum(1, t / .03) * np.minimum(1, (L - t) / .08)

# ---------- music
bpm = snd.get('bpm', 84.2); B = 60 / bpm; BAR = 4 * B; roots = snd.get('key', [55.0, 43.65, 65.41, 49.0]); END = snd.get('end', D)
def chord(r, minor): return [r * 4, r * 4 * 2 ** ((3 if minor else 4) / 12), r * 6]
drums, bass, keys, pads = np.zeros(N), np.zeros(N), np.zeros(N), np.zeros(N)
def kind_at(t):
    for s in snd['sections']:
        if s['from'] <= t < s['to']: return s['kind']
    return None
t0 = snd.get('start', 0.0); nb = int((END - t0) / BAR) + 2
MIN, MAJ = [0, 3, 7, 10, 7, 3, 12, 7], [0, 4, 7, 12, 7, 4, 12, 7]  # arpeggio steps (semitones over the chord root): the first chord of the loop is minor, the rest major (i - VI - III - VII)
for b in range(-1, nb):
    bs = t0 + b * BAR; r = roots[b % len(roots)]; mel = MIN if b % len(roots) == 0 else MAJ; th = mel[1]
    for step in range(16):  # 16th grid
        t = bs + step * B / 4
        if t < 0 or t >= END: continue
        k = kind_at(t)
        if k is None: continue
        if step % 4 == 0 and k != 'break':  # piano on beats; arpeggio on 8ths in beat/drop
            put(keys, t, piano(r * 4 * 2 ** ([0, 7, 12, th + 12][step // 4 % 4] / 12), B * 1.5, .5 if k in ('sad',) else .42))
        if step % 2 == 0 and k in ('beat', 'drop', 'intro'): put(keys, t, piano(r * 8 * 2 ** (mel[(step // 2 + b) % 8] / 12), B * .9, .22))
        if k in ('beat', 'drop', 'intro'):
            if step in (0, 6, 10) or (k == 'drop' and step in (3, 8)): put(drums, t, kick(k == 'drop') * (1 if k != 'intro' else .7))
            if step == 8: put(drums, t, snare() * .8); put(drums, t, clap() * .6)
            roll = (b % 2 == 1 and step >= 12)
            if step % 2 == 0 or roll or k == 'drop': put(drums, t, hat(step == 14 and not roll) * (.7 if step % 4 else 1))
            if roll and k != 'intro':
                for q in (1, 2): put(drums, t + q * B / 12, hat() * .5)
            if step in (0, 10): put(bass, t, bass808(r, B * (2.4 if step == 0 else 1.4)) * (.85 if k != 'intro' else .6))
        if step == 0 and k in ('sad', 'beat', 'drop', 'break'): put(pads, t, pad(chord(r, mel is MIN), BAR + .3) * (1.0 if k != 'drop' else 1.2))
        if step == 0 and k == 'drop': put(keys, t, brass([r * 2, r * 3, r * 4], BAR * .95) * .35)
music = drums * .9 + bass * .8 + keys * .55 + pads * .55
# sad = everything through a low-pass (heard as "underwater"); break = filter sweep closing then riser
for s in snd['sections']:
    a, b = int(s['from'] * SR), min(N, int(s['to'] * SR))
    if s['kind'] == 'sad': music[a:b] = lp(music[a:b], 420, 4) * 1.6
    if s['kind'] == 'break':
        seg = music[a:b]; L = len(seg); out = np.zeros(L)
        for i in range(0, L, 2400): c = 3000 * (1 - i / L) + 200; out[i:i + 2400] = lp(seg[max(0, i - 2400):i + 2400], c)[-len(seg[i:i + 2400]):]
        t = np.arange(L) / SR; riser = hp(noise(L), 400) * (t / t[-1]) ** 2.2 * .45 + np.sin(TAU * np.cumsum(200 + 900 * (t / t[-1]) ** 2) / SR) * (t / t[-1]) ** 2 * .15
        music[a:b] = out * 1.2 + riser
e = np.ones(N); i1 = int(END * SR); e[i1:] = 0; music *= e
tail = int(min(N - i1, 1.5 * SR))
if tail > 0: put(music, i1, lp(noise(tail), 300) * 0)

# ---------- effects
def fx(kind, L=None):
    n = int((L or .8) * SR); t = np.arange(n) / SR
    if kind == 'whoosh':
        sw = np.zeros(n); x = noise(n); k = t / t[-1]
        for i in range(0, n, 1200): c = 300 + 3500 * np.sin(np.pi * min(1, i / n)) ** 2; sw[i:i + 1200] = bp(x[max(0, i - 1200):i + 1200], c * .6, c * 1.4)[-len(sw[i:i + 1200]):]
        return sw * np.sin(np.pi * k) ** 1.5 * 1.6
    if kind == 'impact': f = 40 + 60 * np.exp(-t * 6); return np.tanh(2 * np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t * 2.2)) + lp(noise(n), 1200) * np.exp(-t * 5) * .8
    if kind == 'flash': return hp(noise(n), 3000) * np.exp(-t * 6) * .6 + np.sin(TAU * 2400 * t) * np.exp(-t * 30) * .2
    if kind == 'type':  # keyboard-ish ticks, 30 a second
        o = np.zeros(n); c = int(.012 * SR)
        for a in np.arange(0, t[-1], 1 / 26): put(o, int(a * SR), bp(noise(c), 2500, 7000) * np.exp(-np.arange(c) / SR * 400) * R.uniform(.5, 1))
        return o
    if kind == 'coins':
        o = np.zeros(n)
        for a in np.sort(R.uniform(0, t[-1] - .2, 9)): q = np.arange(int(.25 * SR)) / SR; put(o, int(a * SR), sum(np.sin(TAU * f * q) for f in R.uniform(3000, 6500, 3)) * np.exp(-q * 22) * .3)
        return o
    if kind == 'clack': return (bp(noise(n), 800, 4000) * np.exp(-t * 60) + np.sin(TAU * 120 * t) * np.exp(-t * 30) * .6) + lp(noise(n), 200) * np.exp(-t * 4) * .3
    if kind == 'cheer':
        x = bp(noise(n), 400, 3000) * (.6 + .4 * np.sin(TAU * 2.3 * t) * np.sin(TAU * .7 * t)); o = np.zeros(n)
        for f0 in R.uniform(250, 700, 18): a = R.uniform(0, t[-1] * .7); q = np.arange(int(R.uniform(.3, .8) * SR)) / SR; put(o, int(a * SR), np.sin(TAU * np.cumsum(f0 * (1 + .25 * np.sin(TAU * 3 * q))) / SR) * np.sin(np.pi * q / q[-1]) * .08)
        return (x + o) * np.minimum(1, t / .4) * np.minimum(1, (t[-1] - t) / .6)
    if kind == 'shutter':
        o = np.zeros(n); c = int(.04 * SR)
        for a in np.arange(0, t[-1], .37) + R.uniform(0, .2, len(np.arange(0, t[-1], .37))): put(o, int(a * SR), bp(noise(c), 2000, 9000) * np.exp(-np.arange(c) / SR * 120) * .6)
        return o
    if kind == 'rain': return (hp(noise(n), 1500) * .35 + lp(noise(n), 600) * .25) * np.minimum(1, t / .3) * np.minimum(1, (t[-1] - t) / .3)
    if kind == 'laugh':  # a few breathy "ha" pulses
        o = np.zeros(n)
        for j, a in enumerate(np.arange(0, t[-1] - .2, .17)):
            q = np.arange(int(.12 * SR)) / SR; f0 = R.uniform(180, 320); v = sum(np.sin(TAU * f0 * k * q) / k for k in range(1, 8)) * .2 + bp(noise(len(q)), 600, 2500) * .5
            put(o, int(a * SR), v * np.sin(np.pi * q / q[-1]) ** 2 * R.uniform(.5, 1))
        return o
    raise SystemExit('unknown effect ' + kind)
sfx = np.zeros(N)
for h in snd.get('hits', []): put(sfx, float(h['at']), fx(h['synth'], h.get('len')) * h.get('gain', .5))
mix = music * snd.get('music', 1.0) + sfx
mix = np.tanh(mix / (np.abs(mix).max() + 1e-9) * 1.4)
st = np.stack([mix, np.concatenate([mix[int(.008 * SR):], np.zeros(int(.008 * SR))]) * .6 + mix * .4], 1).astype(np.float32)
raw = f'{work}/sound.f32'; st.tofile(raw)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{work}/picture.mp4', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', raw, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', f'{work}/final.mp4'], check=True)
if ref: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{work}/picture.mp4', '-i', ref, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', f'{work}/final_refaudio.mp4'], check=True)
print('wrote', f'{work}/final.mp4', '(and final_refaudio.mp4)' if ref else '')

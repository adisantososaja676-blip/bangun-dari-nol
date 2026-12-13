#!/usr/bin/env python3
"""Efek suara sintetis + campur dengan narasi.

    python3 tools/sfx.py episodes/<ep>

Membaca episodes/<ep>/sfx.json ({duration, events:[{t,type,dur?,gain?,pan?}]})
dan audio.mp3 (narasi), menulis episodes/<ep>/sfx.wav (efek saja) dan
episodes/<ep>/mix.wav (narasi + efek, efek otomatis diredam saat ada suara).
tools/render.mjs memakai mix.wav kalau ada.

Semua bunyi dibuat dari rumus (noise berseed + osilator), deterministik.
Butuh: numpy, scipy, ffmpeg.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
ep = Path(sys.argv[1])
cfg = json.loads((ep / 'sfx.json').read_text())
rng = np.random.default_rng(909)


def T(d):
    return np.arange(int(round(d * SR))) / SR


def noise(d):
    return rng.standard_normal(int(round(d * SR)))


def filt(x, kind, f, order=2):
    if kind == 'band':
        sos = butter(order, [f[0], f[1]], btype='bandpass', fs=SR, output='sos')
    else:
        sos = butter(order, f, btype=kind, fs=SR, output='sos')
    return sosfilt(sos, x)


def env(d, a=0.005, decay=None, hold=0.0):
    t = T(d)
    e = np.minimum(1, t / max(a, 1e-4))
    if decay:
        e = e * np.exp(-np.maximum(0, t - a - hold) / decay)
    else:
        rel = np.clip((d - t) / max(0.05, d * 0.25), 0, 1)
        e = e * rel
    return e


def fit(x, d):
    n = int(round(d * SR))
    return np.pad(x, (0, max(0, n - len(x))))[:n]


def norm(x, peak=1.0):
    m = np.max(np.abs(x)) + 1e-9
    return x / m * peak


# ---------------- bunyi ----------------
def thud(d=0.45):
    t = T(d)
    f = 70 * np.exp(-t * 4) + 38
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12)
    n = filt(noise(d), 'low', 300) * np.exp(-t / 0.05) * 0.6
    return norm(s + n)


def dig():
    d = 0.35
    sc = filt(noise(d), 'band', (900, 3500)) * env(d, 0.01, 0.06) * 0.7
    return norm(sc + 0.8 * fit(np.pad(thud(0.3), (int(0.04 * SR), 0)), d))


def rumble(d=1.6):
    n = filt(noise(d), 'low', 140, 4)
    t = T(d)
    m = 1 + 0.4 * np.sin(2 * np.pi * 7 * t) * np.sin(2 * np.pi * 1.3 * t)
    return norm(n * m * env(d, 0.06))


def crumble(d=0.8):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * 40)):
        i = rng.integers(0, len(x) - 2000)
        L = rng.integers(200, 1400)
        x[i:i + L] += filt(noise(L / SR), 'band', (1500, 6000)) * np.exp(-np.arange(L) / (L / 4)) * rng.uniform(0.2, 1)
    return norm(x * env(d, 0.1))


def creak(d=0.7):
    t = T(d)
    f = 150 + 60 * np.sin(2 * np.pi * 1.7 * t) + 30 * np.sin(2 * np.pi * 11 * t)
    ph = np.cumsum(f) / SR
    saw = 2 * (ph % 1) - 1
    pulse = (np.sin(2 * np.pi * 34 * t) > 0.2).astype(float) * 0.6 + 0.4
    return norm(filt(saw * pulse, 'band', (300, 1800)) * env(d, 0.08))


def snap():
    d = 0.5
    t = T(d)
    cr = filt(noise(d), 'high', 1800) * np.exp(-t / 0.018)
    body = filt(noise(d), 'band', (250, 1200)) * np.exp(-t / 0.09) * 0.7
    return norm(cr * 1.2 + body)


def knock():
    d = 0.25
    t = T(d)
    s = np.sin(2 * np.pi * 260 * t) * np.exp(-t / 0.05) + 0.5 * np.sin(2 * np.pi * 810 * t) * np.exp(-t / 0.02)
    return norm(s + filt(noise(d), 'band', (500, 3000)) * np.exp(-t / 0.008) * 0.6)


def click():
    d = 0.18
    x = np.zeros(int(d * SR))
    for o in (0, 0.07):
        i = int(o * SR)
        L = 400
        x[i:i + L] += filt(noise(L / SR), 'high', 2500) * np.exp(-np.arange(L) / 60)
    return norm(x)


def hum(d=3):
    t = T(d)
    s = sum(np.sin(2 * np.pi * 100 * k * t) / k for k in (1, 2, 3, 5))
    return norm(s * (1 + 0.05 * np.sin(2 * np.pi * 0.7 * t)) * env(d, 0.3)) * 0.6


def drip():
    d = 0.18
    t = T(d)
    f = 1500 * np.exp(-t * 18) + 700
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.04))


def tick():
    d = 0.08
    t = T(d)
    return norm(filt(noise(d), 'band', (1200, 4000)) * np.exp(-t / 0.01) + np.sin(2 * np.pi * 520 * t) * np.exp(-t / 0.02) * 0.4)


def whoomp():
    d = 0.7
    t = T(d)
    f = 120 * np.exp(-t * 3) + 45
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.04, 0.18))


def rockfall():
    d = 0.5
    return norm(thud(d) * 0.8 + fit(crumble(0.35), d) * 0.5)


def hiss(d=3):
    t = T(d)
    n = filt(noise(d), 'band', (1800, 7000), 3)
    fl = 1 + 0.35 * np.sin(2 * np.pi * 9 * t) + 0.2 * np.sin(2 * np.pi * 23 * t)
    return norm(n * fl * env(d, 0.08))


def metal(d, fs_, decays):
    t = T(d)
    return sum(np.sin(2 * np.pi * f * t) * np.exp(-t / dc) / (i + 1) for i, (f, dc) in enumerate(zip(fs_, decays)))


def thunk():
    d = 0.35
    t = T(d)
    return norm(metal(d, (190, 1240, 2710), (0.06, 0.04, 0.02)) + filt(noise(d), 'low', 600) * np.exp(-t / 0.02))


def squelch(d=1.4):
    t = T(d)
    n = noise(d)
    c = 300 + 350 * (0.5 + 0.5 * np.sin(2 * np.pi * 5 * t))
    out = np.zeros_like(n)
    seg = int(0.02 * SR)
    for i in range(0, len(n), seg):  # band bergeser per potongan
        lo = c[i] * 0.6
        out[i:i + seg] = filt(n[i:i + seg + 2000], 'band', (lo, c[i] * 1.8))[:seg][: len(out[i:i + seg])]
    body = rumble(d) * 0.8
    return norm((out * 0.8 + body) * env(d, 0.05, 0.45))


def drill(d=4):
    t = T(d)
    ph = np.cumsum(68 + 3 * np.sin(2 * np.pi * 0.5 * t)) / SR
    motor = (2 * (ph % 1) - 1) * 0.5 + np.sin(2 * np.pi * 136 * t) * 0.3
    grind = filt(noise(d), 'band', (300, 2200)) * (0.6 + 0.4 * np.sin(2 * np.pi * 6 * t) ** 2)
    return norm((filt(motor, 'low', 700) + grind * 0.7) * env(d, 0.25))


def clank():
    d = 0.6
    t = T(d)
    return norm(metal(d, (410, 1130, 2380, 3550), (0.12, 0.08, 0.05, 0.03)) * 0.8 + fit(thud(d), d) * 0.7)


def hydraulic():
    d = 0.9
    t = T(d)
    n = filt(noise(d), 'band', (600, 3000))
    tone = np.sin(2 * np.pi * np.cumsum(90 + 120 * t) / SR) * 0.4
    return norm((n * 0.5 + tone) * env(d, 0.1))


def crash():
    d = 2.2
    r = rumble(d)
    cr = fit(snap(), d)
    de = fit(np.pad(crumble(1.6), (int(0.2 * SR), 0)), d)
    return norm(r * 1.0 + cr * 0.7 + de * 0.5)


def shimmer():
    d = 1.2
    t = T(d)
    s = sum(np.sin(2 * np.pi * f * t) for f in (880, 1320, 1760)) * env(d, 0.15)
    return norm(s) * 0.7


def whoosh():
    d = 0.45
    t = T(d)
    n = noise(d)
    out = np.zeros_like(n)
    seg = int(0.015 * SR)
    for i in range(0, len(n), seg):
        k = np.sin(np.pi * i / len(n))
        c = 300 + 1900 * k
        out[i:i + seg] = filt(n[i:i + seg + 1500], 'band', (c * 0.6, c * 1.6))[:seg][: len(out[i:i + seg])]
    return norm(out * np.sin(np.pi * t / d) ** 2)


def train(d=3):
    t = T(d)
    base = filt(noise(d), 'low', 220, 3) * 0.6
    x = base.copy()
    period = 0.36
    for k in range(int(d / period) + 1):
        for o in (0, 0.07):
            i = int((k * period + o) * SR)
            if i < len(x) - 3000:
                x[i:i + 3000] += filt(noise(3000 / SR), 'band', (400, 2500)) * np.exp(-np.arange(3000) / 500) * 0.9
    return norm(x * env(d, 0.4))


def wind(d=6):
    t = T(d)
    n = filt(noise(d), 'band', (200, 900))
    return norm(n * (0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * t + 1)) * env(d, 0.8))


SYN = dict(thud=thud, dig=dig, rumble=rumble, crumble=crumble, creak=creak, snap=snap, knock=knock, click=click, hum=hum,
           drip=drip, tick=tick, whoomp=whoomp, rockfall=rockfall, hiss=hiss, thunk=thunk, squelch=squelch, drill=drill,
           clank=clank, hydraulic=hydraulic, crash=crash, shimmer=shimmer, whoosh=whoosh, train=train, wind=wind)
LONG = {'rumble', 'crumble', 'creak', 'hum', 'hiss', 'squelch', 'drill', 'train', 'wind'}

# ---------------- susun ----------------
dur = cfg['duration'] + 1.0
N = int(dur * SR)
L = np.zeros(N); R = np.zeros(N)
for ev in cfg['events']:
    fn = SYN[ev['type']]
    x = fn(max(0.2, ev['dur'])) if ev['type'] in LONG and 'dur' in ev else fn()
    g = ev.get('gain', 0.5)
    p = np.clip(ev.get('pan', 0), -1, 1)
    gl, gr = np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)
    i = int(round(max(0, ev['t']) * SR))
    j = min(N, i + len(x))
    L[i:j] += x[: j - i] * g * gl * 1.41
    R[i:j] += x[: j - i] * g * gr * 1.41
sfx = np.stack([L, R], 1) * 0.32  # tingkat efek di bawah narasi


def read_audio(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def write_wav(f, x):
    x = np.clip(x, -1, 1)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', str(f)], input=x.astype(np.float32).tobytes(), check=True)


write_wav(ep / 'sfx.wav', sfx)
voice_f = next((ep / f'audio.{x}' for x in ('mp3', 'wav', 'm4a') if (ep / f'audio.{x}').exists()), None)
if voice_f:
    v = read_audio(voice_f)
    M = max(len(v), N)
    v = np.pad(v, ((0, M - len(v)), (0, 0))); s_ = np.pad(sfx, ((0, M - len(sfx)), (0, 0)))
    # redam efek saat narasi terdengar (envelope RMS 60 ms, dihaluskan)
    w = int(0.06 * SR)
    e = np.sqrt(np.convolve((v ** 2).mean(1), np.ones(w) / w, 'same'))
    e = np.convolve(e, np.ones(w * 3) / (w * 3), 'same')
    duck = 1 - 0.45 * np.clip(e / (np.percentile(e, 90) + 1e-9), 0, 1)
    mix = v + s_ * duck[:, None]
    mix = np.tanh(mix * 1.05) / np.tanh(1.05)  # limiter lembut
    write_wav(ep / 'mix.wav', mix)
    print(f'{ep}/mix.wav ({M / SR:.1f} dtk, {len(cfg["events"])} efek)')
else:
    print(f'{ep}/sfx.wav (tanpa narasi)')

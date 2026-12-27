"""Música original para el vídeo: lo-fi tranquila a 90 BPM, sintetizada aquí. Cada edificio suena como una nota."""
import json, subprocess, wave, os
import numpy as np
SR, BPM = 48000, 90; B = 60 / BPM; BEATS = 38; N = int(BEATS * B * SR); rng = np.random.default_rng(7)
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pulsos = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "import {obra} from './src/tiempos.mjs'; console.log(JSON.stringify(obra.map(p=>p.beat)))"], cwd=raiz))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filtro(x, lo=None, hi=None):
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR); g = np.ones_like(f)
    if hi: g *= 1 / np.sqrt(1 + (f / hi) ** 6)
    if lo: g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** 4)
    return np.fft.irfft(X * (g[:, None] if x.ndim > 1 else g), len(x), axis=0)
def pon(bus, s, beat, vol=1, pan=0.0):
    i = int(beat * B * SR); s = s[: max(0, N - i)]
    bus[i:i + len(s), 0] += s * vol * np.cos((pan + 1) * np.pi / 4); bus[i:i + len(s), 1] += s * vol * np.sin((pan + 1) * np.pi / 4)
def rhodes(m, beats):
    d = beats * B + 0.9; t = np.arange(int(d * SR)) / SR; f = hz(m) * (1 + 0.0012 * np.sin(2 * np.pi * 0.7 * t + m))
    ph = 2 * np.pi * np.cumsum(f) / SR; s = np.sin(ph + 0.9 * np.exp(-t * 3.5) * np.sin(ph)) + 0.12 * np.exp(-t * 9) * np.sin(ph * 7)
    return s * np.minimum(1, t / 0.012) * np.exp(-t * 0.75) * np.clip((d - t) / 0.8, 0, 1)
def mazo(m):
    t = np.arange(int(1.6 * SR)) / SR; f = hz(m)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 4.2) + 0.28 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t * 16)) * np.minimum(1, t / 0.003)
def bajo(m, beats):
    d = beats * B; t = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * hz(m) * t) + 0.22 * np.sin(4 * np.pi * hz(m) * t)) * np.minimum(1, t / 0.015) * np.clip((d - t) / 0.09, 0, 1)
teclas, notas, graves, bat, aire = (np.zeros((N, 2)) for _ in range(5))
# (pulso, duración, acorde, bajo, notas para los edificios)
ac = [(0, 4, [57, 60, 64, 67, 71], 33, [76, 79, 81, 84]), (4, 4, [53, 57, 60, 64, 67], 29, [77, 81, 84, 79]), (8, 4, [52, 55, 59, 62, 67], 36, [76, 79, 74, 83]), (12, 4, [57, 60, 64, 67, 71], 33, [81, 76, 79, 84]),
      (16, 4, [53, 57, 60, 64, 67], 29, [81, 84, 79, 76]), (20, 4, [55, 59, 62, 64, 67], 28, [79, 83, 76, 86]), (24, 2, [53, 57, 60, 64, 65], 38, [81, 84, 86, 81]), (26, 2, [53, 57, 59, 64, 65], 31, [83, 86, 88, 83]), (28, 10, [52, 55, 59, 62, 67], 36, [84, 88, 91, 84])]
for b, d, ch, g, _ in ac:
    for j, m in enumerate(ch): pon(teclas, rhodes(m, d), b + j * 0.035, 0.12, (j - 2) * 0.22)
    if 8 <= b < 28:
        for k in range(0, d, 2): pon(graves, bajo(g, 1.35), b + k, 0.30); pon(graves, bajo(g + (12 if k % 4 else 7), 0.42), b + k + 1.5, 0.17)
    elif b == 28: pon(graves, bajo(g, 5) * np.exp(-np.arange(int(5 * B * SR)) / SR * 0.8), b, 0.3)
for i, p in enumerate(pulsos):
    a = [x for x in ac if x[0] <= p][-1]; m = a[4][int(p - a[0]) % len(a[4])]
    pon(notas, mazo(m), p, 0.23, 0.35 * (-1) ** i)
for k, m in enumerate([76, 79, 83, 86, 91]): pon(notas, mazo(m), 30 + k * 0.25, 0.15, -0.5 + k * 0.25)  # la ola del final
def bombo():
    t = np.arange(int(0.34 * SR)) / SR; return np.sin(2 * np.pi * (46 * t + 60 / 28 * (1 - np.exp(-t * 28)))) * np.exp(-t * 11)
def ruido(d, k, lo, hi): t = np.arange(int(d * SR)) / SR; return filtro(rng.standard_normal(len(t)), lo, hi) * np.exp(-t * k) * np.minimum(1, t / 0.002)
for b in range(8, 28):
    r = (b - 8) % 4
    if r in (0, 2): pon(bat, bombo(), b, 0.55)
    if r == 2: pon(bat, bombo(), b + 0.62, 0.3)
    if r in (1, 3): pon(bat, ruido(0.2, 22, 900, 5200), b + 0.02, 0.30)
    pon(bat, ruido(0.05, 80, 6500, 12000), b, 0.09, 0.2); pon(bat, ruido(0.07, 60, 6500, 12000), b + 0.6, 0.13, 0.2)
pon(bat, bombo(), 28, 0.55)
aire += filtro(rng.standard_normal((N, 2)), 500, 4500) * 0.0028
for _ in range(150): pon(aire, ruido(0.006, 500, 1500, 7000), rng.uniform(0, 37.5), rng.uniform(0.01, 0.035), rng.uniform(-0.7, 0.7))
def reverb(x, seg=2.2):
    n = int(seg * SR); ir = filtro(rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 3.2)[:, None], 250, 4200); ir /= np.sqrt((ir ** 2).sum(0)); L = N + n
    return np.fft.irfft(np.fft.rfft(x, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:N]
eco = np.zeros_like(notas); dl = int(0.75 * B * SR)
for k in range(1, 4): eco[dl * k:] += notas[:-dl * k][:, ::(-1) ** k] * 0.34 ** k
teclas = filtro(teclas, 110, 2600); mix = teclas + graves + bat + aire + notas + eco + 0.22 * reverb(teclas) + 0.32 * reverb(notas + eco)
t = np.arange(N) / SR; mix *= (np.minimum(1, t / 0.05) * np.clip((N / SR - t) / 2.4, 0, 1) ** 1.3)[:, None]
mix = np.tanh(mix / np.abs(mix).max() * 1.5); mix *= 0.8 / np.abs(mix).max()
crudo = raiz + '/public/crudo.wav'
with wave.open(crudo, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', crudo, '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '48000', raiz + '/public/musica.wav']); os.remove(crudo)

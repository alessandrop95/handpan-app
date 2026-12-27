#!/usr/bin/env python3
"""Ricrea i suoni dei tamburi (assets/*.ogg e assets/colpi.js) dalle registrazioni libere.

Uso: python3 suoni.py CARTELLA_TAIKO_DRUMS CARTELLA_WADAWKO
  git clone https://github.com/floe-audio/Taiko-Drums   (CC BY-SA 4.0)
  git clone https://github.com/aqilputi/wadawko         (i colpi di shime e okedo sono CC BY 3.0)
Servono numpy, scipy e ffmpeg. Autori e licenze: assets/licenza-suoni.txt

I colpi sono registrazioni vere: qui si taglia, si allinea, si pulisce e si bilancia.
Dai colpi doppi si tiene il secondo; dallo shime e dall'okedo si tolgono i colpi che seguono;
la coda dell'okedo, coperta nella registrazione, prosegue con i modi di vibrazione della sua pelle.
"""
import json, os, subprocess, sys
from fractions import Fraction
import numpy as np
from scipy.signal import butter, firwin, istft, resample_poly, sosfilt, sosfiltfilt, stft

SR = 48000
QUI = os.path.dirname(os.path.abspath(__file__))
BANDE = [(35, 95), (85, 175), (165, 275), (265, 395), (385, 555), (545, 745), (735, 985), (975, 1300)]


def leggi(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-f', 'f32le', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)
    e = np.sqrt((x ** 2).sum(0))
    return x * np.sqrt(e[0] * e[1]) / np.maximum(e, 1e-9)  # al centro


def filtro(tipo, f, g=0, q=.707):
    A = 10 ** (g / 40); w = 2 * np.pi * f / SR; c, s = np.cos(w), np.sin(w); a = s / (2 * q)
    if tipo == 'pk': b = [1 + a * A, -2 * c, 1 - a * A]; d = [1 + a / A, -2 * c, 1 - a / A]
    elif tipo == 'hs':
        r = 2 * np.sqrt(A) * a
        b = [A * ((A + 1) + (A - 1) * c + r), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - r)]
        d = [(A + 1) - (A - 1) * c + r, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - r]
    elif tipo == 'hp': b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; d = [1 + a, -2 * c, 1 - a]
    else: b = [(1 - c) / 2, 1 - c, (1 - c) / 2]; d = [1 + a, -2 * c, 1 - a]
    return np.concatenate([np.array(b) / d[0], np.array(d) / d[0]])[None]


def eq(x, *fs):
    for f in fs: x = sosfilt(filtro(*f), x, axis=0)
    return x


def tocco(x, da=0, a=None, lo=700, hi=7000):
    """Istante in cui la bacchetta tocca: la banda alta sale al 12% del suo massimo."""
    b = sosfiltfilt(butter(2, (lo, hi), 'band', fs=SR, output='sos'), x.mean(1)); h = 12; n = len(b) // h
    e = np.sqrt((b[:n * h].reshape(n, h) ** 2).mean(1)); i0 = int(da * SR / h); p = e[i0:int((a or da + .05) * SR / h)]
    return (i0 + int(np.argmax(p > p.max() * .12))) * h


def taglia(x, i, pre=.0012):
    a = i - int(pre * SR); y = x[max(0, a):].copy()
    if a < 0: y = np.vstack([np.zeros((-a, 2)), y])
    n = int(.0008 * SR); y[:n] *= (.5 - .5 * np.cos(np.pi * np.arange(n) / n))[:, None]
    return y


def chiudi(x, dur, coda):
    n = int(dur * SR); y = np.zeros((n, 2)); k = min(n, len(x)); y[:k] = x[:k]; c = min(int(coda * SR), k)
    y[k - c:k] *= (np.cos(np.pi / 2 * np.arange(c) / c) ** 2)[:, None]
    return y


def passo(x, r):
    q = Fraction(r).limit_denominator(400); return resample_poly(x, q.denominator, q.numerator, axis=0)


def pulisci(x, te, cala, larg=1.26, margine=3):
    """Dopo te secondi ogni banda può solo scendere (cala: dB al secondo): via il colpo seguente e il brusio della sala."""
    N, H = 1024, 256; f, t, Z0 = stft(x[:, 0], SR, nperseg=N, noverlap=N - H); Z1 = stft(x[:, 1], SR, nperseg=N, noverlap=N - H)[2]
    P = (np.abs(Z0) ** 2 + np.abs(Z1) ** 2) / 2; W = np.zeros_like(P); A = np.zeros_like(P); fc = 90.
    while fc < 16000:
        w = np.clip(1 - np.abs(np.log(np.maximum(f, 1) / fc)) / np.log(larg), 0, 1)
        if w.sum() < .2: w[np.argmin(np.abs(f - fc))] = 1
        E = 10 * np.log10((P * w[:, None]).sum(0) / w.sum() + 1e-14); E = np.convolve(np.pad(E, 2, 'edge'), np.ones(5) / 5, 'valid')
        k = np.searchsorted(t, te); T = E.copy(); ref = np.median(E[max(0, k - 2):k + 3]) + margine; r = cala(fc)
        for j in range(k, len(t)): T[j] = min(E[j], ref - r * (t[j] - t[k]))
        A += w[:, None] * np.clip(T - E, -60, 0); W += w[:, None]; fc *= larg ** .5
    G = 10 ** (np.where(W > 0, A / np.maximum(W, 1e-9), 0) / 20)
    y = np.stack([istft(Z * G, SR, nperseg=N, noverlap=N - H)[1][:len(x)] for Z in (Z0, Z1)], 1)
    k = int((te - .02) * SR); r = int(.02 * SR); m = np.zeros(len(x)); m[k + r:] = 1; m[k:k + r] = np.linspace(0, 1, r)
    return x * (1 - m)[:, None] + y * m[:, None]


def esprit(y, p):
    N = len(y); L = N // 2; H = np.array([y[i:i + L] for i in range(N - L)]); V = np.linalg.svd(H, full_matrices=False)[2].conj().T[:, :p]
    z = np.linalg.eigvals(np.linalg.pinv(V[:-1]) @ V[1:]).conj(); z = z[np.abs(z) > 1e-3]
    return z, np.linalg.lstsq(np.vander(z, N, increasing=True).T, y, rcond=None)[0]


def prolunga(x, t0, t1, tot, p=6):
    """Prosegue la coda con i modi (frequenza, smorzamento, fase) che la pelle ha tra t0 e t1."""
    n = int(tot * SR); y = np.zeros((n, 2)); n0 = int(t0 * SR); t = np.arange(n) / SR
    for c in (0, 1):
        for lo, hi in BANDE:
            fc = (lo + hi) / 2; bw = hi - lo; D = max(1, int(SR / (bw * 2.2))); i = np.arange(len(x)); fs = SR / D
            b = np.convolve(x[:, c] * np.exp(-2j * np.pi * fc * i / SR), firwin(8 * D + 1, bw / 2, fs=SR), 'same')[::D]; a0 = int(t0 * fs); s = b[a0:int(t1 * fs)]
            if len(s) < 20: continue
            for q, k in zip(*esprit(s, min(p, len(s) // 4))):
                f = np.angle(q) * fs / 2 / np.pi + fc; tau = -1 / (np.log(np.abs(q)) * fs) if abs(q) < .99999 else .3
                if not (lo - 8 < f < hi + 8) or tau < .01: continue
                u = t - a0 / fs; v = 2 * np.real(k * np.exp(2j * np.pi * fc * (a0 / fs)) * np.exp(2j * np.pi * f * u)) * np.exp(-np.maximum(u, 0) / min(tau, .32)); v[:n0] = 0; y[:, c] += v
    r0, r1 = int((t1 - .07) * SR), int((t1 - .005) * SR); m = np.zeros(n); m[r1:] = 1; m[r0:r1] = .5 - .5 * np.cos(np.pi * np.arange(r1 - r0) / (r1 - r0))
    o = np.zeros((n, 2)); k = min(n, len(x)); o[:k] = x[:k]
    return o * (1 - m)[:, None] + y * m[:, None]


def innesta(x, don, t, w=.06):
    """Un colpo corto finisce con la coda di un altro colpo dello stesso tamburo, allo stesso livello."""
    a, b = int((t - w) * SR), int(t * SR); y = np.zeros_like(don); m = min(len(y), len(x)); y[:m] = x[:m]
    f, g = eq(x[a:b], ('hp', 60)), eq(don[a:b], ('hp', 60)); k = np.clip(np.sqrt((f ** 2).mean() / ((g ** 2).mean() + 1e-12)), .3, 3); c = np.linspace(0, 1, b - a)[:, None]
    o = y.copy(); o[a:b] = y[a:b] * np.cos(np.pi / 2 * c) + don[a:b] * k * np.sin(np.pi / 2 * c); o[b:] = don[b:] * k
    return o


def asciuga(x, curva, su=3, giu=-14, w=18):
    """Porta la caduta del colpo su una curva (ms, dB): toglie un po' di sala, non cambia il timbro."""
    n = int(w * SR / 1000); h = np.hanning(n); e = 10 * np.log10(np.convolve((x ** 2).mean(1), h / h.sum(), 'same') + 1e-12)
    T = np.interp(np.arange(len(x)) / SR * 1000, *zip(*curva)) + e[:int(.012 * SR) * 2].max(); g = np.clip(T - e, giu, su); g[:int(.006 * SR)] = 0
    n = int(.012 * SR); h = np.hanning(n); g = np.convolve(np.pad(g, n, 'edge'), h / h.sum(), 'same')[n:-n]
    return x * 10 ** (g / 20)[:, None]


def forza(x):
    """I 50 millesimi più forti del colpo, pesati come l'orecchio, in dB."""
    e = (eq(x, ('hs', 1500, 4, .707), ('hp', 38, 0, .5)) ** 2).sum(1); n = int(.05 * SR)
    return 10 * np.log10(np.convolve(e, np.ones(n) / n, 'valid').max() + 1e-12)


def don(f, dur, coda, *e, r=1):
    x = leggi(f); x = eq(taglia(x, tocco(x, 0, .04)), ('hp', 28, 0, .707), *e)
    return chiudi(passo(x, r) if r != 1 else x, dur, coda)


def colpi(TD, WA):
    S = os.path.join(TD, 'library', 'Samples', ''); W = os.path.join(WA, 'assets', 'samples', ''); Q = {}
    # nagado: quattro colpi veri, più tre varianti che spostano di poco il punto in cui cade la bacchetta
    T = S + 'taiko1-'; a = (1.75, .75); b = (1.5, .7)
    Q['N.D'] = [don(T + 'f1.flac', *a), don(T + 'f2.flac', *a), don(T + 'm.flac', *a, ('hs', 1200, 1.5)),
                don(T + 'f1.flac', *a, ('pk', 222, 2.2, 3), ('pk', 107, -1.2, 3), ('hs', 1500, -1.5), r=1.0045),
                don(T + 'f2.flac', *a, ('pk', 330, -2, 3), ('pk', 160, 2.5, 3), ('hs', 1500, 1.5), r=.9955),
                don(T + 'm.flac', *a, ('pk', 222, -2.5, 3), ('pk', 107, 1, 3), ('hs', 1200, 2.5), r=1.003)]
    Q['N.d'] = [don(T + 'p.flac', *b, ('hs', 1800, -2)), don(T + 'p.flac', *b, ('pk', 222, -2.5, 3), ('pk', 102, 1.5, 3), ('hs', 1800, -3.5), r=.9965),
                don(T + 'm.flac', *b, ('hs', 900, -5)), don(T + 'f2.flac', *b, ('hs', 700, -7), r=1.004)]
    # odaiko: cinque colpi forti, simili tra loro, e tre morbidi dello stesso grande tamburo
    Q['G.D'] = [don(S + f'Taiko Drum Hit {k}.flac', 3.4, 1.7) for k in ('2-0', '1-19', '2-5', '2-1', '1-17')]
    Q['G.d'] = [don(S + f'Taiko Drum Hit {k}.flac', 3.0, 1.5) for k in ('3-0', '3-1', '3-2')]
    # shime
    cala = lambda f: 52 + 16 * np.clip(np.log2(f / 400), 0, 4); curva = ((0, 0), (12, 0), (45, -9), (100, -18), (200, -29), (320, -41), (500, -62)); sh = []
    for n, t in (('2-0', .44), ('2-1', .5), ('2-2', .45), ('2-3', .42), ('1-2', .5), ('0-2', .5)):
        x = leggi(W + f'shime-head-{n}.ogg'); x = eq(pulisci(taglia(x, tocco(x, 0, .03)), .13, cala), ('hp', 150, 0, .707), ('hs', 1700, 5, .6)); sh.append(chiudi(asciuga(x, curva), t, .16))
    Q['S.D'] = sh; Q['S.d'] = [eq(sh[i], ('hs', 1100, -7), ('pk', 670, -2, 2)) for i in (5, 4, 1)]
    # okedo
    def ok(n):
        x = leggi(W + f'okedo-head-{n}.ogg'); return pulisci(taglia(x, tocco(x, 0, .03)), .09, lambda f: 55 + 25 * np.clip(np.log2(f / 200), 0, 4))
    def spegni(x, t):  # gli acuti finiscono prima che la coda ricostruita prenda il posto della registrazione
        lo = sosfiltfilt(butter(2, 520, 'low', fs=SR, output='sos'), x, axis=0); return lo + (x - lo) * (np.cos(np.pi / 2 * np.clip((np.arange(len(x)) / SR - .12) / (t - .14), 0, 1)) ** 2)[:, None]
    lun = {n: chiudi(prolunga(spegni(ok(n), t), t - .22, t, 1.05), 1.05, .4) for n, t in (('2-1', .40), ('2-2', .395))}; o = list(lun.values())
    for n, t, q in (('2-0', .225, '2-1'), ('1-1', .225, '2-2'), ('0-0', .235, '2-1'), ('1-2', .25, '2-2')): o.append(innesta(ok(n), lun[q], t))
    o = [eq(x, ('hp', 45, 0, .707), ('hs', 1800, 2, .7)) for x in o]; Q['O.D'] = [o[i] for i in (0, 1, 2, 3, 5, 4)]; Q['O.d'] = [eq(o[i], ('hs', 900, -7)) for i in (4, 3, 1)]
    # bordo: legno vero
    rk = lambda f: 90 + 30 * np.clip(np.log2(f / 400), 0, 4)
    def bordo(f, da, a): x = leggi(f); return taglia(x, tocco(x, da, a, 900, 9000))
    st = [bordo(S + f'Taiko Drum Sticks-{k}.flac', *q) for k, *q in ((5, 0, .004), (4, 0, .004), (3, .009, .018), (6, 0, .02), (2, .021, .03), (1, .0145, .024), (0, .0205, .03))]
    st = [pulisci(chiudi(x, 1.2, .3), .08, lambda f: 18 if f < 450 else 62 + 14 * np.log2(f / 450)) for x in st]
    Q['G.K'] = [chiudi(x, .9, .5) for x in st[:5]]; Q['G.k'] = [chiudi(eq(x, ('hs', 1300, -6)), .7, .35) for x in (st[6], st[5])]
    pelle = eq(don(T + 'p.flac', .8, .4), ('lp', 420, 0, .707))  # la pelle del nagado che risponde piano al colpo sul bordo
    def kn(x):
        y = pulisci(chiudi(eq(passo(x, 1.09), ('hp', 330, 0, .6), ('hp', 200, 0, .7)), .6, .3), .05, rk); z = chiudi(asciuga(y, ((0, 0), (8, 0), (35, -12), (85, -24), (200, -38), (420, -58)), 2, -14, 10), .55, .25)
        m = min(len(z), len(pelle)); z[:m] += pelle[:m] * 10 ** ((forza(z) - forza(pelle) - 15) / 20); return z
    Q['N.K'] = [kn(x) for x in st[:5]]; Q['N.k'] = [eq(kn(x), ('hs', 1300, -6)) for x in (st[6], st[5])]
    l = [bordo(S + f'Taiko Lt Sticks-{k}.flac', *q) for k, *q in ((0, 0, .01), (1, 0, .01), (2, 0, .01), (3, .0125, .022))]
    Q['S.K'] = [chiudi(eq(asciuga(x, ((0, 0), (6, 0), (25, -14), (60, -27), (150, -45), (300, -65)), 2, -16, 8), ('hp', 400)), .3, .15) for x in l]; Q['S.k'] = [eq(Q['S.K'][i], ('hs', 1800, -7)) for i in (1, 3)]
    ro = []
    for n in (0, 1, 2): x = leggi(W + f'okedo-rim-0-{n}.ogg'); ro.append(pulisci(taglia(x, tocco(x, .004, .03, 1000, 9000), .0007), .035, rk))
    b0 = chiudi(ro[0], .36, .2); Q['O.K'] = [eq(x, ('hp', 120)) for x in (b0, innesta(ro[1], b0, .115, .04), innesta(ro[2], b0, .115, .04))]; Q['O.k'] = [eq(x, ('hs', 1500, -7)) for x in Q['O.K'][1:]]
    return {k: [x * 10 ** ((-20 - forza(x)) / 20) for x in l] for k, l in Q.items()}


def scrivi(Q):
    NOME = {'N': 'nagado', 'S': 'shime', 'O': 'okedo', 'G': 'odaiko'}; gap = int(.03 * SR); righe = []
    for p in 'NSOG':
        o = [np.zeros((gap, 2))]; t = gap; M = {}
        for k in 'DdKk':
            M[k] = []
            for x in Q[f'{p}.{k}']: M[k].append([round(t / SR, 5), round(len(x) / SR, 4)]); o += [x, np.zeros((gap, 2))]; t += len(x) + gap
        x = np.vstack(o); g = .89 / np.abs(x).max()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libvorbis', '-q:a', '7', os.path.join(QUI, 'assets', NOME[p] + '.ogg')], input=(x * g).astype(np.float32).tobytes(), check=True)
        righe.append(f"{p}:{{f:'{NOME[p]}',g:{round(1 / 10 ** (round(20 * np.log10(g), 2) / 20), 4)}," + ','.join(f"{k}:{json.dumps(M[k], separators=(',', ':'))}" for k in 'DdKk') + '}')
    open(os.path.join(QUI, 'assets', 'colpi.js'), 'w').write("'use strict';\n// Scritto da suoni.py: dove comincia e quanto dura ogni colpo nel file del suo tamburo, in secondi.\n// D centro, d centro leggero, K bordo, k bordo leggero; g porta i quattro file alla stessa forza.\nconst TS={" + ',\n'.join(righe) + '};\n')


if __name__ == '__main__':
    if len(sys.argv) != 3: sys.exit(__doc__)
    scrivi(colpi(*sys.argv[1:]))

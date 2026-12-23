"""Quiet leather grain for the page background: assets/textures/grain-{dark,light}.png
Seamless 240 px tiles, see-through, so the page colour stays as it is.
Usage: python tools/make-textures.py"""
from pathlib import Path
import numpy as np
from PIL import Image
N = 240; rng = np.random.default_rng(7)
yy, xx = np.mgrid[0:N, 0:N].astype(float)
def cells(step):  # pebbles: distance to the nearest and second-nearest point, wrapping at the edges
    g = N // step; f1 = np.full((N, N), 1e9); f2 = f1.copy()
    for i in range(g):
        for j in range(g):
            px, py = (i + rng.uniform(.1, .9)) * step, (j + rng.uniform(.1, .9)) * step
            dx = np.abs(xx - px); dx = np.minimum(dx, N - dx); dy = np.abs(yy - py); dy = np.minimum(dy, N - dy)
            d = np.hypot(dx, dy * 1.25); f2 = np.minimum(f2, np.maximum(d, f1)); f1 = np.minimum(f1, d)
    return np.clip((f2 - f1) / (step * .55), 0, 1)
def smooth(a, r):
    k = np.fft.fftfreq(N) * N; kx, ky = np.meshgrid(k, k)
    return np.real(np.fft.ifft2(np.fft.fft2(a) * np.exp(-(kx**2 + ky**2) * (np.pi * r / N) ** 2)))
h = smooth(cells(10) ** .55, 1.1) + .35 * smooth(cells(20) ** .5, 1.4)
light = (np.roll(h, 1, 0) - np.roll(h, -1, 0)) + (np.roll(h, 1, 1) - np.roll(h, -1, 1))   # lit from the top left
light = light / light.std() + .35 * smooth(rng.normal(size=(N, N)), .8) / .4
light -= light.mean(); light = np.clip(light, -2.6, 2.6) / 2.6
def save(name, up, down):  # 13 shades in a small palette: a few KB instead of 90
    q = np.round(light * 6).astype(int) + 6
    im = Image.fromarray(q.astype('uint8'), 'P')
    im.putpalette([c for i in range(13) for c in ([255] * 3 if i > 6 else [0] * 3)])
    alpha = bytes(int(round(abs(i - 6) / 6 * (up if i > 6 else down) * 255)) for i in range(13))
    p = Path(__file__).resolve().parents[1] / 'assets' / 'textures'; p.mkdir(exist_ok=True)
    im.save(p / f'grain-{name}.png', transparency=alpha, optimize=True, bits=4); print(name, (p / f'grain-{name}.png').stat().st_size)
save('dark', .050, .32)
save('light', .55, .030)

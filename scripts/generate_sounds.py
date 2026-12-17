"""Synthesizes the client voice and the sliding paper; the others come from import_sounds.py.

Usage: python scripts/generate_sounds.py   (needs numpy)
"""

import wave
from pathlib import Path

import numpy as np

RATE = 22050
OUT = Path(__file__).parent.parent / "src" / "assets" / "sounds"
rng = np.random.default_rng(1994)


def time(seconds):
    return np.arange(int(RATE * seconds)) / RATE


def noise(seconds, low=20, high=11000):
    """Band-limited noise. Its ends meet, so long stretches loop cleanly."""
    n = int(RATE * seconds)
    spectrum = np.fft.rfft(rng.standard_normal(n))
    freqs = np.fft.rfftfreq(n, 1 / RATE)
    spectrum *= 1 / (1 + (freqs / high) ** 6) * (freqs > low)
    signal = np.fft.irfft(spectrum, n)
    return signal / np.abs(signal).max()


def square(freq, t, duty=0.5):
    return np.where((freq * t) % 1 < duty, 1.0, -1.0)


def triangle(freq, t):
    return 2 * np.abs(2 * ((freq * t) % 1) - 1) - 1


def swish(seconds, low, high, peak=0.35):
    x = np.linspace(0, 1, int(RATE * seconds))
    envelope = np.where(x < peak, x / peak, (1 - x) / (1 - peak)) ** 1.6
    return noise(seconds, low, high) * envelope


def voice():
    t = time(0.055)
    return (triangle(210, t) * 0.8 + square(210, t, 0.25) * 0.2) * np.sin(np.pi * t / 0.055) ** 0.7


# Peak level of each file, so the mix is balanced before any volume setting.
SOUNDS = {
    "paper-drag": (0.4, lambda: swish(0.26, 500, 5000, 0.55)),
    "voice": (0.3, voice),
}

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (peak, build) in SOUNDS.items():
        samples = build()
        samples = samples / np.abs(samples).max() * peak
        fade = min(60, len(samples))
        samples[-fade:] *= np.linspace(1, 0, fade)
        with wave.open(str(OUT / f"{name}.wav"), "wb") as file:
            file.setnchannels(1)
            file.setsampwidth(2)
            file.setframerate(RATE)
            file.writeframes((samples * 32767).astype("<i2").tobytes())
        rms = np.sqrt(np.mean(samples**2))
        print(f"{name:11} {len(samples) / RATE:6.2f}s  rms {rms:.3f}  seam {abs(samples[0] - samples[-1]):.3f}")

"""Synthesizes every sound in src/assets/sounds. Run: python scripts/generate_sounds.py (needs numpy)."""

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


def decay(t, speed, attack=0.002):
    return np.minimum(1, t / attack) * np.exp(-t * speed)


def square(freq, t, duty=0.5):
    return np.where((freq * t) % 1 < duty, 1.0, -1.0)


def triangle(freq, t):
    return 2 * np.abs(2 * ((freq * t) % 1) - 1) - 1


def mix(seconds, *parts):
    """Each part is (start in seconds, gain, samples)."""
    out = np.zeros(int(RATE * seconds))
    for start, gain, samples in parts:
        i = int(start * RATE)
        samples = samples[: len(out) - i]
        out[i : i + len(samples)] += gain * samples
    return out


def click(freq, speed=160):
    t = time(0.05)
    return (np.sin(2 * np.pi * freq * t) * 0.6 + noise(0.05, 1500) * 0.5) * decay(t, speed, 0.0005)


def bell(freq, speed, seconds):
    t = time(seconds)
    partials = [(1, 1), (2.76, 0.5), (5.4, 0.25), (8.9, 0.1)]
    return sum(g * np.sin(2 * np.pi * freq * r * t) * np.exp(-t * speed * r**0.5) for r, g in partials)


def swish(seconds, low, high, peak=0.35):
    x = np.linspace(0, 1, int(RATE * seconds))
    envelope = np.where(x < peak, x / peak, (1 - x) / (1 - peak)) ** 1.6
    return noise(seconds, low, high) * envelope


def stamp():
    t = time(0.32)
    thud = np.sin(2 * np.pi * (58 * t + 70 * (1 - np.exp(-t * 38)) / 38)) * decay(t, 15)
    slap = noise(0.32, 150, 2600) * decay(t, 45, 0.0005)
    return mix(0.36, (0, 1, thud), (0, 0.75, slap), (0.11, 0.16, click(900)))


def intercom():
    t = time(0.2)
    buzz = (square(190, t) * 0.5 + square(194, t) * 0.5) * np.minimum(1, (0.2 - t) / 0.01)
    static = noise(0.28, 900, 4500) * np.exp(-time(0.28) * 7)
    return mix(0.62, (0, 0.2, click(700)), (0.03, 0.6, buzz), (0.29, 0.3, static), (0.56, 0.4, click(600)))


def error():
    """A dot-matrix printer spitting out the boss's slip, then a flat buzz."""
    ticks = [(i * 0.026, 0.3 + 0.1 * (i % 3), click(1500 + 220 * (i % 4), 230)) for i in range(13)]
    t = time(0.3)
    buzz = (square(116, t) + square(123, t)) / 2 * np.minimum(1, (0.3 - t) / 0.04)
    return mix(0.72, *ticks, (0.38, 0.5, buzz))


def alarm():
    t = time(0.9)
    phase = np.cumsum(np.where((t * 4.4) % 1 < 0.5, 780, 590)) / RATE
    siren = triangle(1, phase) * 0.7 + np.sign(np.sin(2 * np.pi * phase)) * 0.15
    return siren * np.minimum(1, t / 0.01) * np.clip((0.9 - t) / 0.25, 0, 1)


def cash():
    drawer = swish(0.2, 200, 2500, 0.7)
    return mix(1.1, (0, 0.5, click(1100)), (0.07, 0.5, click(1400)), (0.14, 0.5, drawer), (0.3, 0.5, bell(2100, 5, 0.8)), (0.32, 0.3, bell(2650, 6, 0.7)))


def newspaper():
    t = time(0.22)
    thump = np.sin(2 * np.pi * 85 * t) * decay(t, 26) + noise(0.22, 100, 1500) * decay(t, 35) * 0.7
    return mix(0.6, (0, 0.5, swish(0.32, 700, 6000, 0.6)), (0.28, 1, thump))


def eviction():
    notes = [(0, 220), (0.34, 207.7), (0.68, 196), (1.02, 146.8)]
    parts = []
    for start, freq in notes:
        t = time(1.0 if freq < 150 else 0.36)
        parts.append((start, 0.5, (triangle(freq, t) + square(freq / 2, t, 0.3) * 0.25) * decay(t, 2.6, 0.01)))
    return mix(2.1, *parts) * np.clip((2.1 - time(2.1)) / 0.3, 0, 1)


def voice():
    t = time(0.055)
    return (triangle(210, t) * 0.8 + square(210, t, 0.25) * 0.2) * np.sin(np.pi * t / 0.055) ** 0.7


def ambience():
    """Empty-hour office: tube hum, air, and somebody typing two rooms away."""
    seconds = 12
    t = time(seconds)
    hum = np.sin(2 * np.pi * 60 * t) * 0.5 + np.sin(2 * np.pi * 120 * t) * 0.35 + np.sin(2 * np.pi * 240 * t) * 0.08
    air = noise(seconds, 40, 420)
    murmur = noise(seconds, 180, 700) * (0.5 + 0.5 * np.sin(2 * np.pi * t * 5 / seconds)) ** 2
    typing = []
    for start in (1.1, 4.6, 8.3):
        moment = start
        for _ in range(int(rng.integers(6, 13))):
            typing.append((moment, 0.1 + rng.random() * 0.07, click(700 + rng.random() * 300, 140)))
            moment += 0.09 + rng.random() * 0.14
    return hum * 0.16 + air * 0.34 + murmur * 0.16 + mix(seconds, *typing)


NOTES = {name: i for i, name in enumerate("C C# D D# E F F# G G# A A# B".split())}


def pitch(note):
    return 440 * 2 ** ((NOTES[note[:-1]] - 9) / 12 + int(note[-1]) - 4)


def theme():
    """Bureaucratic march in D minor: eight bars of 4/4."""
    beat = 60 / 88
    total = int(RATE * beat * 32)
    out = np.zeros(total)

    def play(at, length, gain, freq, wave_fn, speed):
        t = time(length * beat)
        sound = wave_fn(freq, t) * decay(t, speed, 0.008) * np.clip((length * beat - t) / 0.02, 0, 1)
        i = int(at * beat * RATE)
        out[np.arange(i, i + len(sound)) % total] += gain * sound

    chords = [
        ("D2", "A2", ["F3", "A3"]), ("D2", "A2", ["F3", "A3"]),
        ("G2", "D2", ["G3", "A#3"]), ("A2", "E2", ["G3", "C#4"]),
        ("D2", "A2", ["F3", "A3"]), ("A#2", "F2", ["F3", "D4"]),
        ("G2", "A2", ["E3", "A#3"]), ("D2", "D2", ["F3", "A3"]),
    ]
    for bar, (low, alternate, upper) in enumerate(chords):
        for step in range(4):
            at = bar * 4 + step
            if step % 2 == 0:
                play(at, 0.9, 0.5, pitch(low if step == 0 else alternate), triangle, 3)
            else:
                for note in upper:
                    play(at, 0.35, 0.11, pitch(note), square, 9)
    melody = [
        (0, 1.5, "D4"), (1.5, 0.5, "E4"), (2, 1, "F4"), (3, 1, "A4"),
        (4, 1.5, "G#4"), (5.5, 0.5, "A4"), (6, 2, "D4"),
        (8, 1.5, "A#4"), (9.5, 0.5, "A4"), (10, 1, "G4"), (11, 1, "D4"),
        (12, 1, "E4"), (13, 1, "C#4"), (14, 2, "A3"),
        (16, 1.5, "D4"), (17.5, 0.5, "E4"), (18, 1, "F4"), (19, 1, "A4"),
        (20, 1.5, "D5"), (21.5, 0.5, "C5"), (22, 2, "A#4"),
        (24, 1, "G4"), (25, 0.5, "A4"), (25.5, 0.5, "G4"), (26, 1, "E4"), (27, 1, "C#4"),
        (28, 2.5, "D4"),
    ]
    quarter = lambda freq, t: square(freq * (1 + 0.004 * np.sin(2 * np.pi * 5 * t)), t, 0.25)
    for at, length, note in melody:
        play(at, length, 0.2, pitch(note), quarter, 1.6)
    for beat_index in range(32):
        t = time(0.06)
        tick = noise(0.06, 2500) * decay(t, 70)
        i = int(beat_index * beat * RATE)
        out[i : i + len(tick)] += tick * (0.07 if beat_index % 2 else 0.035)
    return out


# Peak level of each file, so the mix is balanced before any volume setting.
SOUNDS = {
    "click": (0.35, lambda: click(820)),
    "toggle": (0.45, lambda: mix(0.14, (0, 0.8, click(480)), (0.06, 0.6, click(760)))),
    "page": (0.4, lambda: swish(0.2, 900, 7000, 0.3)),
    "paper": (0.4, lambda: swish(0.26, 500, 5000, 0.55)),
    "stamp-grab": (0.4, lambda: mix(0.12, (0, 1, click(340, 90)))),
    "stamp": (0.95, stamp),
    "intercom": (0.5, intercom),
    "error": (0.55, error),
    "alarm": (0.4, alarm),
    "cash": (0.55, cash),
    "newspaper": (0.7, newspaper),
    "eviction": (0.6, eviction),
    "voice": (0.3, voice),
    "ambience": (0.4, ambience),
    "theme": (0.55, theme),
}

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (peak, build) in SOUNDS.items():
        samples = build()
        samples = samples / np.abs(samples).max() * peak
        if name not in ("ambience", "theme"):
            fade = min(60, len(samples))
            samples[-fade:] *= np.linspace(1, 0, fade)
        with wave.open(str(OUT / f"{name}.wav"), "wb") as file:
            file.setnchannels(1)
            file.setsampwidth(2)
            file.setframerate(RATE)
            file.writeframes((samples * 32767).astype("<i2").tobytes())
        rms = np.sqrt(np.mean(samples**2))
        print(f"{name:11} {len(samples) / RATE:6.2f}s  rms {rms:.3f}  seam {abs(samples[0] - samples[-1]):.3f}")

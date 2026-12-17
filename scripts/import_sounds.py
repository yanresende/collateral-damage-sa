"""Cuts and levels the recordings in sons/ into src/assets/sounds (see D-037).

Usage: python scripts/import_sounds.py   (needs numpy and ffmpeg)
"""

import json
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "sons"
OUT = ROOT / "src" / "assets" / "sounds"
LOOP_BLEND = 1.5
PEAK_LIMIT = 0.95

# sound: (recording, start, end, loudness). Times in seconds: most recordings open with silence,
# which would make the sound late. Loudness is the loudest 100 ms, in A-weighted dB.
CLIPS = {
    "alarm": ("alarme-seguranca.mp3", 0.0, 0.9, -17),
    "cash": ("cash.mp3", 0.0, 1.3, -18),
    "click": ("botao-mecanico-antigo.mp3", 0.39, 0.6, -27),
    "error": ("error.mp3", 0.0, 0.9, -19),
    "eviction": ("eviction.mp3", 0.15, 1.7, -20),
    "intercom": ("intercom.mp3", 0.525, 0.835, -18),
    "newspaper": ("newspaper.mp3", 0.235, 0.6, -20),
    "page": ("virando-pagina-papel.mp3", 0.2, 0.94, -22),
    "paper": ("papel-colocado-na-mesa.mp3", 0.375, 0.65, -23),
    # The recording has a second, weaker hit at 0.45 s: it would sound like two stamps.
    "stamp": ("som-carimbo.mp3", 0.13, 0.42, -17),
    "stamp-grab": ("stamp-grab.mp3", 0.17, 0.35, -25),
    "toggle": ("trava-metalica-gaveta.mp3", 0.79, 1.0, -24),
}
AMBIENCE = ("som-ambiente-escritorio.mp3", -31)

# song: (recording, start, end, blend). The main theme is cut off at the end, so it goes back to
# the beginning after 16 whole bars (91 bpm); the other one has an ending of its own.
SONGS = {
    "theme": ("Collateral Damage Theme Principal.mp3", 0.0, 42.214, 0.03),
    "closing-theme": ("Collateral Damage Theme Second.mp3", 0.06, 168.4, 0.0),
}
SONG_RMS = 0.11
# MP3 decoders add silence around the audio. The loop sits between two pads that continue it,
# so the repetition stays seamless wherever the decoder puts it.
SONG_PAD = 0.25


def read(name, rate):
    command = ["ffmpeg", "-v", "error", "-i", SOURCE / name, "-ac", "1", "-ar", str(rate), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(command, capture_output=True, check=True).stdout, np.float32).astype(float)


def loudness(samples, rate, window=0.1):
    """Loudest window in A-weighted dB, close to how loud it seems to the ear."""
    f2 = np.fft.rfftfreq(len(samples), 1 / rate) ** 2
    weight = 12194**2 * f2**2 / ((f2 + 20.6**2) * np.sqrt((f2 + 107.7**2) * (f2 + 737.9**2)) * (f2 + 12194**2))
    power = np.fft.irfft(np.fft.rfft(samples) * weight * 1.2589, len(samples)) ** 2
    size = int(rate * window)
    total = np.convolve(np.pad(power, (0, size)), np.ones(size) / size)
    return 10 * np.log10(total.max() + 1e-12)


def level(samples, rate, target):
    samples = samples * 10 ** ((target - loudness(samples, rate)) / 20)
    # Soft limit: only touches peaks above 70% of the ceiling.
    knee = PEAK_LIMIT * 0.7
    over = np.abs(samples) > knee
    room = PEAK_LIMIT - knee
    samples[over] = np.sign(samples[over]) * (knee + room * np.tanh((np.abs(samples[over]) - knee) / room))
    return samples


def clip(name, start, end, target, rate=44100):
    samples = read(name, rate)[int(start * rate) : int(end * rate)].copy()
    fade_in, fade_out = int(0.003 * rate), int(0.06 * rate)
    samples[:fade_in] *= np.linspace(0, 1, fade_in)
    samples[-fade_out:] *= np.linspace(1, 0, fade_out) ** 2
    return level(samples, rate, target)


def loop(name, target, rate=22050):
    """Blends the end into the beginning, so that the repetition has no seam."""
    samples = read(name, rate)
    blend = int(LOOP_BLEND * rate)
    x = np.linspace(0, np.pi / 2, blend)
    body = samples[:-blend].copy()
    body[:blend] = body[:blend] * np.sin(x) + samples[-blend:] * np.cos(x)
    return level(body, rate, target)


def write(name, samples, rate):
    with wave.open(str(OUT / f"{name}.wav"), "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(rate)
        file.writeframes((samples * 32767).astype("<i2").tobytes())
    print(f"{name:9} {len(samples) / rate:5.2f}s  peak {np.abs(samples).max():.2f}  {loudness(samples, rate):.1f} dB")


def song(name, recording, start, end, blend, rate=44100):
    """Writes the song as MP3 and returns where its loop is, in milliseconds."""
    command = ["ffmpeg", "-v", "error", "-i", SOURCE / recording, "-ac", "2", "-ar", str(rate), "-f", "f32le", "-"]
    raw = subprocess.run(command, capture_output=True, check=True).stdout
    samples = np.frombuffer(raw, np.float32).astype(float).reshape(-1, 2)
    first, last, size, pad = (round(x * rate) for x in (start, end, blend, SONG_PAD))
    body = samples[first:last].copy()
    if size:
        x = np.linspace(0, np.pi / 2, size)[:, None]
        body[:size] = body[:size] * np.sin(x) + samples[last : last + size] * np.cos(x)
    body *= SONG_RMS / np.sqrt(np.mean(body**2))
    padded = np.clip(np.concatenate([body[-pad:], body, body[:pad]]), -PEAK_LIMIT, PEAK_LIMIT)
    with tempfile.TemporaryDirectory() as folder:
        raw_file = Path(folder) / "song.f32"
        raw_file.write_bytes(padded.astype(np.float32).tobytes())
        command = ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(rate), "-ac", "2", "-i", raw_file]
        subprocess.run([*command, "-b:a", "160k", OUT / f"{name}.mp3"], check=True)
    print(f"{name:13} {len(body) / rate:.2f}s  peak {np.abs(body).max():.2f}")
    return {"start": SONG_PAD * 1000, "duration": round(len(body) / rate * 1000, 2)}


if __name__ == "__main__":
    for sound, recording in CLIPS.items():
        write(sound, clip(*recording), 44100)
    write("ambience", loop(*AMBIENCE), 22050)
    loops = {name: song(name, *recording) for name, recording in SONGS.items()}
    (OUT / "songLoops.json").write_text(json.dumps(loops, indent=2) + "\n", encoding="utf-8")

"""Side A, the music of the record in the hero. Every note is written here and every sound is computed, so nobody else holds a right to it.

    python3 scripts/side-a.py side-a.wav
    ffmpeg -i side-a.wav -codec:a libmp3lame -b:a 128k public/music/side-a.mp3

24 bars at 72 beats per minute. The file holds a needle drop, the 24 bars, and the first bar once more, so a player can jump
from the end of that bar back to the end of the first one without a seam. It prints both points for components/record/music.ts.
Needs numpy.
"""

import sys
import wave

import numpy as np

RATE = 44100
BPM = 72
BEAT = 60 / BPM
BAR = 4 * BEAT
BARS = 24
LOOP = BARS * BAR
DROP = 1.1  # seconds of needle and crackle before the first note
SWING = 0.08  # how late the second half of a beat comes, in beats
TOTAL = DROP + LOOP + BAR + 1

rng = np.random.default_rng(33)
size = int(TOTAL * RATE)


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def lowpass(x, cut, order=2):
    """A gentle filter without phase shift, done on the spectrum."""
    f = np.fft.rfftfreq(len(x), 1 / RATE)
    return np.fft.irfft(np.fft.rfft(x) / np.sqrt(1 + (f / cut) ** (2 * order)), len(x))


def highpass(x, cut, order=2):
    return x - lowpass(x, cut, order)


# --- Instruments. Each returns one note as mono samples. ---


def electric_piano(note, length, loud):
    """Two sines that bend each other, and a bright tine at the start."""
    f = hz(note)
    t = np.arange(int((length + 1.2) * RATE)) / RATE
    fade = np.exp(-t * (0.55 + f / 520))
    body = np.sin(2 * np.pi * f * t + (0.5 + 2.1 * loud) * np.exp(-t * 2.6) * np.sin(2 * np.pi * f * t))
    tine = np.sin(2 * np.pi * f * t + 0.7 * np.exp(-t * 11) * np.sin(2 * np.pi * f * 7 * t))
    under = np.sin(2 * np.pi * f * 1.0018 * t)
    x = (0.62 * body + 0.26 * tine + 0.28 * under) * fade
    x *= np.minimum(1, t / 0.006)
    x *= np.where(t > length, np.exp(-(t - length) * 7), 1)
    return x * loud


def bass(note, length, loud):
    f = hz(note)
    t = np.arange(int((length + 0.25) * RATE)) / RATE
    x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) * np.exp(-t * 1.8) + 0.08 * np.sin(6 * np.pi * f * t) * np.exp(-t * 6)
    x *= np.minimum(1, t / 0.014) * np.exp(-t * 0.7)
    x *= np.where(t > length, np.exp(-(t - length) * 22), 1)
    return x * loud


def guitar(note, length, loud):
    """A plucked nylon string: its shape runs round a loop and loses its edge each time."""
    f = hz(note)
    n = int((length + 1.4) * RATE)
    period = RATE / f - 0.5
    whole = int(period)
    part = period - whole
    # Pulled up at a fifth of its length, with a little of the finger in it.
    along = np.arange(whole + 1) / (whole + 1)
    shape = np.where(along < 0.2, along / 0.2, (1 - along) / 0.8)
    shape = shape - shape.mean() + lowpass(rng.uniform(-1, 1, whole + 1), 3200, 1) * 0.16
    line = list(shape / np.abs(shape).max())
    out = [0.0] * n
    at, last, held = 0, 0.0, 0.9965 ** (f / 220)
    span = len(line)
    for i in range(n):
        now = line[at]
        after = line[(at + 1) % span]
        out[i] = now
        soft = (now + last) * 0.5
        last = now
        line[at] = held * (part * soft + (1 - part) * (now + after) * 0.5)
        at = (at + 1) % span
    t = np.arange(n) / RATE
    x = np.array(out) * np.minimum(1, t / 0.003) * np.where(t > length, np.exp(-(t - length) * 6), 1)
    return x * loud


def bell(note, length, loud):
    """A soft vibraphone."""
    f = hz(note)
    t = np.arange(int((length + 1.5) * RATE)) / RATE
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 1.1) + 0.16 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t * 5)
    x *= (1 + 0.16 * np.sin(2 * np.pi * 4.2 * t)) * np.minimum(1, t / 0.008)
    return x * loud


def pad(note, length, loud):
    f = hz(note)
    t = np.arange(int((length + 1.2) * RATE)) / RATE
    x = sum(np.sin(2 * np.pi * f * h * (1 + d) * t + h) / h**2 for h in (1, 2, 3) for d in (-0.0021, 0.0016))
    return x * np.minimum(1, t / 1.1) * np.where(t > length, np.exp(-(t - length) * 3), 1) * loud


def kick(loud):
    t = np.arange(int(0.34 * RATE)) / RATE
    return np.sin(2 * np.pi * (46 * t + 58 / 34 * (1 - np.exp(-34 * t)))) * np.exp(-t * 12) * np.minimum(1, t / 0.003) * loud


def noise_hit(noise, low, high, decay, loud, attack=0.001):
    n = int(0.3 * RATE)
    t = np.arange(n) / RATE
    x = lowpass(highpass(noise[:n], low), high)
    return x / np.abs(x).max() * np.exp(-t * decay) * np.minimum(1, t / attack) * loud


# --- The song. Chords are the notes of the right hand, then the bass. ---

F9 = ([57, 60, 64, 67], 41)
EM = ([55, 58, 62, 64], 40)
A7 = ([55, 58, 61, 64], 33)
DM = ([53, 57, 60, 64], 38)
CM = ([51, 55, 58, 62], 36)
F13 = ([51, 57, 62, 67], 41)
BB = ([57, 60, 62, 65], 34)
AM = ([55, 59, 60, 64], 45)
D9 = ([54, 57, 60, 64], 38)
GM = ([53, 57, 58, 62], 43)
GM_HIGH = ([58, 62, 65, 69], 43)
C13 = ([52, 57, 58, 62], 36)
SUS = ([58, 62, 65, 67], 36)
C7 = ([58, 61, 64, 67], 36)

VERSE = [[F9], [EM, A7], [DM], [CM, F13], [BB], [AM, D9], [GM], [SUS, C7]]
BRIDGE = [[BB], [AM], [GM], [C13], [F9], [DM], [GM_HIGH], [SUS, C7]]
SONG = VERSE + VERSE + BRIDGE

# Bar, beat, note, length in beats, loudness.
MELODY = [
    (8, 1, 72, 0.5, 0.75), (8, 1.5, 74, 0.5, 0.7), (8, 2, 72, 1, 0.8), (8, 3, 69, 1.4, 0.7),
    (9, 0.5, 67, 1.3, 0.6), (9, 2, 70, 0.5, 0.75), (9, 2.5, 69, 1, 0.7), (9, 3.5, 67, 0.5, 0.55),
    (10, 0, 69, 1.4, 0.8), (10, 1.5, 65, 0.5, 0.6), (10, 2, 64, 2, 0.7),
    (11, 1, 67, 0.5, 0.65), (11, 1.5, 70, 0.5, 0.7), (11, 2, 69, 2, 0.75),
    (12, 0, 74, 1.4, 0.85), (12, 1.5, 72, 1, 0.7), (12, 2.5, 69, 1.5, 0.65),
    (13, 0.5, 67, 0.5, 0.55), (13, 1, 69, 1, 0.7), (13, 2, 72, 1, 0.75), (13, 3, 64, 1, 0.6),
    (14, 0, 70, 1, 0.75), (14, 1, 69, 1, 0.65), (14, 2, 65, 1, 0.65), (14, 3, 62, 1, 0.6),
    (15, 0, 67, 2.3, 0.75), (15, 2.5, 65, 0.5, 0.55), (15, 3, 64, 1, 0.6),
]  # fmt: skip
BELLS = [
    (1, 3, 76, 1, 0.5), (3, 2, 74, 2, 0.55), (5, 2, 76, 2, 0.5), (7, 0, 79, 2, 0.5), (7, 2, 77, 2, 0.4),
    (16, 0, 77, 3, 0.7), (17, 1, 76, 3, 0.6), (18, 0, 74, 3, 0.65), (19, 1, 69, 1, 0.5), (19, 2, 72, 2, 0.55),
    (20, 0, 76, 3, 0.7), (21, 1, 72, 1, 0.5), (21, 2, 74, 2, 0.55), (22, 0, 77, 2, 0.6), (22, 2, 74, 2, 0.5),
    (23, 0, 72, 3, 0.55),
]  # fmt: skip


def swung(beat):
    return beat + (SWING if beat % 1 == 0.5 else 0)


def place(track, x, start, pan=0.0):
    """Adds a note to the first time through, and to the bar after it. The same samples, so the seam cannot be heard."""
    for turn in (0, LOOP):
        a = int(round((DROP + start + turn) * RATE))
        if a >= size:
            continue
        cut = x[: size - a]
        track[0, a : a + len(cut)] += cut * np.cos((pan + 1) * np.pi / 4) * 1.414
        track[1, a : a + len(cut)] += cut * np.sin((pan + 1) * np.pi / 4) * 1.414


def track():
    return np.zeros((2, size))


keys, low, lead, bells, strings, drums = (track() for _ in range(6))

for bar, chords in enumerate(SONG):
    span = 4 / len(chords)
    for i, (notes, root) in enumerate(chords):
        at = bar * 4 + i * span
        hits = [(0, span, 0.5)]
        if span == 4:
            hits = [(0, 2.4, 0.5), (2.5, 1.5, 0.3)] if bar % 2 == 0 else [(0, 1.4, 0.48), (1.5, 2.5, 0.34)]
        for beat, length, loud in hits:
            for k, note in enumerate(notes):
                late = k * 0.011 + rng.uniform(0, 0.007)
                x = electric_piano(note, length * BEAT, loud * rng.uniform(0.85, 1.05))
                place(keys, x, (at + swung(beat)) * BEAT + late, (k - 1.5) * 0.16)
        for k, note in enumerate(notes):
            place(strings, pad(note, span * BEAT, 0.3), at * BEAT, (-0.6, 0.6, -0.3, 0.3)[k])
        place(low, bass(root, min(span, 2.4) * BEAT, 0.8), at * BEAT + 0.012)
        if span == 4 and bar >= 4:
            place(low, bass(root + (7 if root < 40 else 0), 1.1 * BEAT, 0.5), (at + swung(2.5)) * BEAT)

for bar, beat, note, length, loud in MELODY:
    place(lead, guitar(note, length * BEAT, loud), (bar * 4 + swung(beat)) * BEAT + rng.uniform(0.004, 0.02), 0.22)
for bar, beat, note, length, loud in BELLS:
    place(bells, bell(note, length * BEAT, loud), (bar * 4 + swung(beat)) * BEAT + rng.uniform(0, 0.012), -0.28)

noise = rng.normal(size=RATE)
for bar in range(4, BARS):
    full = 8 <= bar < 22
    for beat, loud in ((0, 0.8), (swung(2.5), 0.55)):
        place(drums, kick(loud * (1 if full else 0.7)), (bar * 4 + beat) * BEAT)
    if full:
        for beat in (1, 3):
            place(drums, noise_hit(np.roll(noise, bar * 311 + beat), 900, 5200, 17, 0.4, 0.005), (bar * 4 + beat) * BEAT + 0.016, 0.1)
    for half in range(8):
        beat = swung(half / 2)
        place(drums, noise_hit(np.roll(noise, bar * 97 + half * 13), 6500, 11000, 60 if half % 2 else 85, (0.17, 0.11)[half % 2] * rng.uniform(0.7, 1.1)), (bar * 4 + beat) * BEAT + rng.uniform(0, 0.006), -0.15)  # fmt: skip

# The left and right side of the piano breathe against each other.
t = np.arange(size) / RATE - DROP
sway = 0.13 * np.sin(2 * np.pi * round(LOOP * 0.9) / LOOP * t)
keys[0] *= 1 + sway
keys[1] *= 1 - sway

for one in (0, 1):
    keys[one] = lowpass(np.tanh(keys[one] * 1.1) / 1.1, 4800, 1)
    strings[one] = lowpass(strings[one], 700, 1)
    low[one] = lowpass(low[one], 520, 1)
    lead[one] = lowpass(highpass(lead[one], 160, 1), 5200, 1)

dry = 0.5 * keys + 0.31 * low + 0.7 * lead + 0.3 * bells + 0.06 * strings + 0.62 * drums
send = 0.4 * keys + 0.5 * lead + 0.45 * bells + 0.1 * strings + 0.1 * drums

# A small wooden room.
n = int(2.4 * RATE)
fall = np.exp(-np.arange(n) / RATE * 3.1)
wide = 2 ** int(np.ceil(np.log2(size + n)))
wet = track()
for one in (0, 1):
    room = lowpass(highpass(rng.normal(size=n), 220), 3200, 1) * fall
    room[: int(0.012 * RATE)] = 0
    room /= np.sqrt((room**2).sum())
    wet[one] = np.fft.irfft(np.fft.rfft(send[one], wide) * np.fft.rfft(room, wide), wide)[:size]
mix = dry + 0.3 * wet

# The motor of a record player is never quite even. Whole turns per loop, so the seam stays in tune.
wow = 0.00055 * np.sin(2 * np.pi * round(LOOP * 0.55) / LOOP * t) + 0.00006 * np.sin(2 * np.pi * round(LOOP * 6.3) / LOOP * t)
where = np.arange(size) + wow * RATE
mix = np.stack([np.interp(where, np.arange(size), one) for one in mix])


# Dust in the groove: a few soft clicks, the same ones each time around, and the needle that comes down.
def dust(seconds, each_second):
    x = np.zeros((2, int(seconds * RATE)))
    for _ in range(int(seconds * each_second)):
        a, n = rng.integers(0, x.shape[1] - 400), rng.integers(12, 60)
        tick = rng.normal(size=n) * np.exp(-np.arange(n) / (n / 5)) * rng.exponential(0.02)
        side = rng.uniform(0.3, 1)
        x[0, a : a + n] += tick * side
        x[1, a : a + n] += tick * (1.3 - side)
    return x


groove = track()
first = int(DROP * RATE)
around = dust(LOOP, 7)
for one in (0, 1):
    around[one] += lowpass(highpass(rng.normal(size=around.shape[1]), 500), 5200, 1) * 0.002
    groove[one, first:] = np.resize(around[one], size - first)
start = dust(DROP, 26)
landing = np.arange(int(0.22 * RATE)) / RATE
thump = np.sin(2 * np.pi * 62 * landing) * np.exp(-landing * 26) * 0.11
start[:, int(0.1 * RATE) : int(0.1 * RATE) + len(thump)] += thump
groove[:, :first] = start
mix += np.stack([lowpass(one, 6500, 1) for one in groove]) * 1.1

# Warm, a little pressed together, nothing below what speakers can move.
mix = np.stack([highpass(lowpass(one + 0.75 * highpass(one, 900, 1), 9500, 1), 32) for one in mix])
mix /= np.abs(mix).max()
mix = np.tanh(mix * 1.3) * 0.5

end = int((DROP + LOOP + BAR + 0.4) * RATE)
with wave.open(sys.argv[1], "wb") as file:
    file.setnchannels(2)
    file.setsampwidth(2)
    file.setframerate(RATE)
    file.writeframes((mix[:, :end].T * 32767).astype("<i2").tobytes())
print(f"LOOP = {{ from: {DROP + BAR:.4f}, to: {DROP + BAR + LOOP:.4f} }}")

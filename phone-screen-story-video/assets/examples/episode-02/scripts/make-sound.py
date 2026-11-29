import json
import subprocess
import wave
from pathlib import Path
import numpy as np


ROOT = Path(__file__).resolve().parents[1]
FILM = json.loads((ROOT / 'timeline.json').read_text(encoding='utf-8'))
RATE = 48000
mix = np.zeros(int(RATE * FILM['duration']), dtype=np.float32)
rng = np.random.default_rng(1472)


def read_effect(asset):
    with wave.open(str(ROOT / asset), 'rb') as audio:
        if (audio.getframerate(), audio.getnchannels(), audio.getsampwidth()) != (RATE, 1, 2):
            raise ValueError(f'{asset} must be mono 48 kHz PCM.')
        return np.frombuffer(audio.readframes(audio.getnframes()), dtype='<i2').astype(np.float32) / 32768


dice = read_effect('assets/ui/dice/shake.wav')
dice /= max(float(np.max(np.abs(dice))), .01)
sigh = read_effect('assets/sfx/我了叹-叹气音效.wav')


def seconds(length):
    return np.arange(round(RATE * length), dtype=float) / RATE


def sine(t, frequency):
    return np.sin(2 * np.pi * frequency * t)


def place(at, signal):
    i = round(at * RATE)
    mix[i:i + len(signal)] += signal


def chirp(at, tones, level):
    for offset, pitch, weight in tones:
        t = seconds(.16)
        env = np.minimum(t / .004, 1) * np.exp(-t / .051)
        signal = (.81 * sine(t, pitch) + .19 * sine(t, pitch * 2.01)) * env
        place(at + offset, weight * level * signal)


def impact(at, type_, strength=None):
    t = seconds(.16 if type_ == 'door' else .060)
    attack = np.minimum(t / .0023, 1)
    decay = np.exp(-t / (.042 if type_ == 'door' else .013))
    grit = rng.uniform(-1.0, 1.0, len(t))
    modes = {
        'key': (510, .025, .40),
        'tap': (270, .039, .32),
        'send': (370, .052, .37),
        'swipe': (167, .030, .28),
        'door': (97, .19, .58),
        'count': (605, .060, .25),
        'settle': (302, .08, .59),
    }
    frequency, level, edge = modes[type_]
    tone = .66 * sine(t, frequency) + .22 * sine(t, frequency * 2.2)
    place(at, (strength or level) * attack * decay * (tone + edge * grit))


for cue in FILM['sound']:
    at = cue['at']
    type_ = cue['type']
    strength = cue.get('strength')
    if type_ == 'bank':
        chirp(at, [(0, 690, .82), (.105, 923, 1)], strength or .093)
    elif type_ == 'incoming':
        chirp(at, [(0, 620, .85), (.072, 496, .53)], strength or .055)
    elif type_ == 'school':
        chirp(at, [(0, 574, 1), (.108, 764, .6)], strength or .07)
    elif type_ == 'sticker':
        chirp(at, [(0, 515, .75), (.044, 718, .60)], strength or .046)
    elif type_ == 'dice':
        place(at, (strength or .12) * dice)
    elif type_ == 'sigh':
        place(at, strength * sigh)
    elif type_ == 'ring':
        natural = .68
        length = min(natural, cue.get('stop', at + natural) - at)
        t = seconds(length)
        release = .008 if length < natural - .01 else .07
        env = np.minimum(t / .025, 1) * np.minimum((length - t) / release, 1)
        beat = .6 + .35 * sine(t, 7)
        place(at, (strength or .084) * (sine(t, 483) + .32 * sine(t, 724)) * beat * env)
    elif type_ == 'vibration':
        t = seconds(.20)
        env = np.minimum(t / .02, 1) * np.minimum((.20 - t) / .056, 1)
        place(at, (strength or .05) * env * (.74 * sine(t, 103) + .18 * sine(t, 217)))
    else:
        impact(at, type_, strength)

music = FILM['music']
length = music['pause'] - music['start']
decoded = subprocess.check_output([
    'ffmpeg', '-v', 'error', '-xerror', '-i', str(ROOT / 'assets' / music['source']),
    '-map', '0:a:0', '-t', str(length), '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'
])
song = np.frombuffer(decoded, dtype='<f4').copy()
if abs(len(song) - round(length * RATE)) > 1:
    raise ValueError('Music asset is shorter than the scheduled playback.')
fade_in = round(.12 * RATE)
fade_out = round(.026 * RATE)
song[:fade_in] *= np.linspace(0, 1, fade_in, dtype=np.float32)
song[-fade_out:] *= np.linspace(1, 0, fade_out, dtype=np.float32)
for cue in FILM['sound']:
    if cue['type'] != 'sigh' or not music['start'] <= cue['at'] < music['pause']:
        continue
    onset = round((cue['at'] - music['start']) * RATE)
    end = onset + len(sigh)
    attack, release = round(.12 * RATE), round(.20 * RATE)
    first, last = max(0, onset - attack), min(len(song), end + release)
    gain = np.interp(np.arange(first, last), [onset - attack, onset, end, end + release], [1, .62, .62, 1])
    song[first:last] *= gain
place(music['start'], song * .34)

with wave.open(str(ROOT / 'assets/sound.wav'), 'wb') as audio:
    audio.setnchannels(1)
    audio.setsampwidth(2)
    audio.setframerate(RATE)
    audio.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
print(f'{FILM["duration"]:.0f}s, {len(FILM["sound"])} sound cues, peak {np.max(np.abs(mix)):.3f}')

# Makes the clips of Say It Backwards: each word spoken, and the same clip in reverse, as small MP3 files in assets/words,
# plus src/games/backwards/clips.ts, which lists them. Runs on this computer and costs nothing.
#   pip install kokoro-onnx soundfile numpy
#   python scripts/words.py kokoro.onnx voices.bin
# The voice is Kokoro 82M (Apache 2.0, free to use in an app), files at https://github.com/thewh1teagle/kokoro-onnx/releases.
# Needs ffmpeg. Clips that exist are kept, so delete one to make it again.
import re, subprocess, sys, tempfile
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets/words'
GAME = ROOT / 'src/games/backwards'
# The other Kokoro voices start short words with a little "uh", which would end up in the reversed clip.
VOICE, SPEED = 'am_michael', 0.85
# Average level while speaking, close to the loudest of the app's own effects, so a word is heard across a table.
LEVEL, PEAK = 0.16, 0.89

words = [w for block in re.findall(r'= `\n(.*?)\n`;', (GAME / 'words.ts').read_text(), re.S) for w in block.split('\n')]
slug = lambda w: re.sub(r'[^a-z]+', '-', w.lower())


def trim(x, rate):
    """Cuts the silence at both ends, leaving a few hundredths of a second, and softens the edges."""
    n = int(rate * 0.01)
    loud = np.sqrt(np.convolve(x**2, np.ones(n) / n, 'same')) > 0.012
    at = np.flatnonzero(loud)
    x = x[max(0, at[0] - 2 * n) : at[-1] + 4 * n].copy()
    fade = np.linspace(0, 1, n)
    x[:n] *= fade
    x[-n:] *= fade[::-1]
    return x


def level(x):
    x = x * LEVEL / np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2))
    return np.tanh(x / PEAK) * PEAK


def save(x, rate, path):
    import soundfile

    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        soundfile.write(f.name, x, rate)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f.name, '-ac', '1', '-b:a', '56k', '-map_metadata', '-1', str(path)], check=True)


OUT.mkdir(exist_ok=True)
todo = [w for w in words if not (OUT / f'{slug(w)}.mp3').exists() or not (OUT / f'{slug(w)}.back.mp3').exists()]
if todo:
    from kokoro_onnx import Kokoro

    voice = Kokoro(sys.argv[1], sys.argv[2])
    for w in todo:
        x, rate = voice.create(f'{w[0].upper()}{w[1:]}.', voice=VOICE, speed=SPEED, lang='en-us')
        x = level(trim(x, rate))
        save(x, rate, OUT / f'{slug(w)}.mp3')
        save(x[::-1], rate, OUT / f'{slug(w)}.back.mp3')

keep = {f'{slug(w)}{end}' for w in words for end in ('.mp3', '.back.mp3')}
for f in OUT.glob('*.mp3'):
    if f.name not in keep:
        f.unlink()

def ms(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)], check=True, capture_output=True, text=True)
    return round(float(out.stdout) * 1000)


lines = [f"  '{w}': [require('../../../assets/words/{slug(w)}.mp3'), require('../../../assets/words/{slug(w)}.back.mp3'), {ms(OUT / f'{slug(w)}.mp3')}]," for w in words]
(GAME / 'clips.ts').write_text(
    '// Made by scripts/words.py. Each word: spoken, the same clip in reverse, and how long they are in milliseconds.\n'
    'export const CLIPS: Record<string, readonly [number, number, number]> = {\n' + '\n'.join(lines) + '\n};\n'
)
print(len(words), 'words,', len(todo), 'new')

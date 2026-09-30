"""Print a 50 ms loudness bar chart of <audio16k.f32> between two times, to place
words whisper got wrong (e.g. a shouted "ماما!" merged into the next phrase).

usage: energy.py <audio16k.f32> <from_sec> <to_sec>
"""
import sys

import numpy as np

audio = np.fromfile(sys.argv[1], dtype="float32")
start, end, win = float(sys.argv[2]), float(sys.argv[3]), 800
for i in range(int(start * 16000) // win, int(end * 16000) // win):
    chunk = audio[i * win:(i + 1) * win]
    print(f"{i * win / 16000:6.2f} {'#' * int(np.sqrt(np.mean(chunk ** 2)) * 300)}")

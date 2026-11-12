"""Word timings for an Arabic voiceover, snapped to real speech onsets.

usage: transcribe.py <audio16k.f32> <silences.txt> <out.tsv> [model]
Whisper word starts drift into the preceding silence; each start is snapped
to the nearest unused silence end within 0.35 s, which is where the voice actually begins.
"""
import os
import sys

import numpy as np
from faster_whisper import WhisperModel

raw, silences_path, out_path = sys.argv[1:4]
model = sys.argv[4] if len(sys.argv) > 4 else "medium"

ends = []
for line in open(silences_path):
    if "silence_end:" in line:
        ends.append(float(line.split("silence_end:")[1].split("|")[0]))

# Passing the array (not the path) sidesteps a PyAV/faster-whisper open() incompatibility.
audio = np.fromfile(raw, dtype="float32")
segments, _ = WhisperModel(model, device="cpu", compute_type="int8").transcribe(
    audio, language=os.environ.get("VO_LANG", "ar"), word_timestamps=True, vad_filter=False
)

rows, used = [], set()
for seg in segments:
    print(f"[{seg.start:6.2f}-{seg.end:6.2f}] {seg.text}")
    for w in seg.words:
        # each silence end starts one word only, or a pause would be claimed by two
        near = [e for e in ends if abs(e - w.start) <= 0.35 and e not in used]
        onset = min(near, key=lambda e: abs(e - w.start)) if near else w.start
        used.add(onset)
        rows.append((w.word.strip(), w.start, w.end, onset))

with open(out_path, "w") as f:
    f.write("word\twhisper_start\twhisper_end\tonset\tframe30\n")
    for word, start, end, onset in rows:
        f.write(f"{word}\t{start:.2f}\t{end:.2f}\t{onset:.2f}\t{round(onset * 30)}\n")
print(f"\n{len(rows)} words -> {out_path}")

#!/usr/bin/env python3
"""Transcribe un audio con faster-whisper (es). Uso: transcribe.py <audio.wav> <out.txt>
Corre con el intérprete /opt/whisper-env/bin/python en vps-ai (faster-whisper 1.2.1)."""
import sys

def main():
    if len(sys.argv) < 3:
        print("uso: transcribe.py <audio> <out.txt>", file=sys.stderr)
        sys.exit(2)
    audio, out = sys.argv[1], sys.argv[2]
    from faster_whisper import WhisperModel
    # 'small' es rápido y suficiente para reuniones en español; 'medium' si se requiere más precisión.
    model = WhisperModel("small", device="cpu", compute_type="int8")
    segments, info = model.transcribe(audio, language="es", vad_filter=True)
    lines = []
    for seg in segments:
        lines.append(seg.text.strip())
    text = "\n".join(lines).strip()
    with open(out, "w", encoding="utf-8") as f:
        f.write(text)
    print(f"ok: {len(text)} chars, duracion {info.duration:.0f}s")

if __name__ == "__main__":
    main()

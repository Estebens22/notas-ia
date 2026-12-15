#!/usr/bin/env python3
"""Transcribe un audio con faster-whisper (es). Uso: transcribe.py <audio.wav> <out.txt>
Corre con el intérprete /opt/whisper-env/bin/python en vps-ai (faster-whisper 1.2.1)."""
import sys

def main():
    if len(sys.argv) < 3:
        print("uso: transcribe.py <audio> <out.txt>", file=sys.stderr)
        sys.exit(2)
    audio, out = sys.argv[1], sys.argv[2]
    # out.json (si se pasa) guarda segmentos con tiempos para diarización.
    out_json = sys.argv[3] if len(sys.argv) > 3 else None
    from faster_whisper import WhisperModel
    model = WhisperModel("small", device="cpu", compute_type="int8")
    segments, info = model.transcribe(audio, language="es", vad_filter=True)
    import json
    lines, segs = [], []
    for seg in segments:
        t = seg.text.strip()
        lines.append(t)
        segs.append({"start": round(seg.start, 2), "end": round(seg.end, 2), "text": t})
    text = "\n".join(lines).strip()
    with open(out, "w", encoding="utf-8") as f:
        f.write(text)
    if out_json:
        with open(out_json, "w", encoding="utf-8") as f:
            json.dump(segs, f, ensure_ascii=False)
    print(f"ok: {len(text)} chars, duracion {info.duration:.0f}s, {len(segs)} segmentos")

if __name__ == "__main__":
    main()

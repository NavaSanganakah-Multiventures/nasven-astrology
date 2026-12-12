#!/usr/bin/env python3
"""
Voice Prompt — boliye, text banega, clipboard me aayega. (2026-12)

Kyun: OpenCode me apna voice-dictation nahi hai (feature request band ho chuka).
Ye chhota system usi khaali jagah ko bharta hai hamare free model se:
  mic (sounddevice) -> record wav -> transcribe-2-pro (CheaperInference, $0)
  -> saaf text -> Windows clipboard
Phir OpenCode ke prompt box me Ctrl+V + Enter — agent poora kaam karega.

Chalana:
  python scripts/voice-prompt.py            # interactive: Enter dabakar bolna shuru, Enter dabakar stop
  python scripts/voice-prompt.py --file x.wav   # pehle se record ki hui file transcribe karo
  python scripts/voice-prompt.py --list     # audio devices dikhao
  python scripts/voice-prompt.py --lang hi  # zabaan bandho (hi/en/...); default auto-detect (Hinglish bhi chalti hai)

Zaroori: CHEAPERINFERENCE_API_KEY env var set hona chahiye (wahi key jo provider use karta hai).
        pip install sounddevice  (ek baar; requests pehle se hai)
"""
import argparse
import io
import os
import re
import subprocess
import sys
import wave

import requests
import sounddevice as sd

# Windows console cp1252 par emoji/Hindi print crash hota tha — UTF-8 par karo
for _stream in (sys.stdout, sys.stderr):
    try:
        _stream.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

API_URL = "https://api.cheaperinference.com/v1/audio/transcriptions"
MODEL = "transcribe-2-pro"  # CheaperInference catalog: type=transcription, is_free=True
SAMPLE_RATE = 16000


def record_wav() -> bytes:
    print("🎙  Sun raha hoon... boliye. Rokne ke liye Enter dabaiye.")
    frames = []

    def callback(indata, _frames, _time, _status):
        frames.append(bytes(indata))

    with sd.RawInputStream(samplerate=SAMPLE_RATE, channels=1, dtype="int16", callback=callback):
        try:
            input()
        except (EOFError, KeyboardInterrupt):
            pass
    raw = b"".join(frames)
    if not raw:
        raise RuntimeError("kuchh record nahi hua (mic check karo: --list)")
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(raw)
    return buf.getvalue()


def transcribe(wav_bytes: bytes, filename: str, language: str | None) -> str:
    key = os.environ.get("CHEAPERINFERENCE_API_KEY", "")
    if not key:
        raise RuntimeError("CHEAPERINFERENCE_API_KEY env var nahi mili — provider wali key set karo")
    files = {"file": (filename, wav_bytes, "audio/wav")}
    data = {"model": MODEL, "response_format": "json"}
    if language:
        data["language"] = language
    resp = requests.post(API_URL, headers={"Authorization": f"Bearer {key}"}, files=files, data=data, timeout=120)
    if resp.status_code != 200:
        raise RuntimeError(f"transcription HTTP {resp.status_code}: {resp.text[:300]}")
    text = resp.json().get("text", "")
    # model kabhi-kabhi "<|speaker:0|>" tag jod deta hai — saaf karo
    text = re.sub(r"<\|speaker:\d+\|>", "", text).strip()
    return text


def copy_to_clipboard(text: str) -> None:
    # PowerShell Set-Clipboard ko stdin se dena quoting-janjhat se bachata hai
    subprocess.run(
        ["powershell", "-NoProfile", "-Command", "$input | Set-Clipboard"],
        input=text, text=True, check=True, timeout=30,
    )


def main() -> int:
    ap = argparse.ArgumentParser(description="Bolkar prompt banao: record -> transcribe -> clipboard")
    ap.add_argument("--file", help="record karne ke bajay ye wav file transcribe karo")
    ap.add_argument("--lang", help="zabaan bandho (jaise hi, en); default auto-detect")
    ap.add_argument("--list", action="store_true", help="audio devices dikhao aur niklo")
    args = ap.parse_args()

    if args.list:
        print(sd.query_devices())
        return 0

    if args.file:
        with open(args.file, "rb") as f:
            wav_bytes = f.read()
        filename = os.path.basename(args.file)
    else:
        wav_bytes = record_wav()
        filename = "voice-prompt.wav"

    print("✍️  Transcribe ho raha hai (free model)...")
    text = transcribe(wav_bytes, filename, args.lang)
    if not text:
        print("Khaali jawab aaya — dobara bolkar try karo.")
        return 1
    print("\n--- Aapka text ---")
    print(text)
    print("------------------")
    copy_to_clipboard(text)
    print("📋 Clipboard me copy ho gaya. Ab OpenCode prompt box me Ctrl+V dabakar Enter karo —")
    print("   agent poora kaam karega. (Dobara bolne ke liye script chalta rahe to Enter dabakar naya record shuru hoga.)")
    # Interactive mode me loop: Enter = naya record, Ctrl+C = band
    if not args.file:
        while True:
            try:
                input("\nEnter = naya recording, Ctrl+C = band\n")
            except (EOFError, KeyboardInterrupt):
                break
            wav_bytes = record_wav()
            text = transcribe(wav_bytes, "voice-prompt.wav", args.lang)
            if text:
                print("\n--- Aapka text ---")
                print(text)
                print("------------------")
                copy_to_clipboard(text)
                print("📋 Clipboard me copy ho gaya — Ctrl+V karke bhej dijiye.")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as e:  # noqa: BLE001 - CLI tool hai, saaf error dikhao
        print(f"Galti: {e}", file=sys.stderr)
        sys.exit(1)

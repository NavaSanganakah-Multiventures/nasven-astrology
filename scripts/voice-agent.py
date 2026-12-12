#!/usr/bin/env python3
"""
Voice Agent — automatic baat-cheet (2026-12)

Jaise insaan baat karte hain, waisa loop:
    sunna (chup hote hi auto-band) -> transcribe -> OpenCode agent se kaam -> bol kar jawab
    -> phir sunna ... jab tak aap "band karo" na bolo.

Hisse (sab verified free / local):
  * Kaan   : mic + VAD auto-stop        (sounddevice, local)
  * Samajh : transcribe-2-pro           (CheaperInference, $0)
  * Dimaag : OpenCode session (agent)   (service API, CLI binary se)
  * Zubaan : s3-pro-free TTS            (CheaperInference, $0; SAPI fallback)

Chalana:
  scripts\\voice-agent.bat                        (double-click)
  python scripts/voice-agent.py                 (interactive mic loop)
  python scripts/voice-agent.py --file test.wav --once --speak-wav out.wav   (test mode)
  python scripts/voice-agent.py --agent plan    (build ki jagah plan/architect se baat)
  python scripts/voice-agent.py --no-speak      (jawab sirf screen par)

Band karna: boliye "band karo" / "exit" / "ruk jao", ya Ctrl+C.
Session is repo par khulta hai aur baat-cheet ki history OpenCode app me dikhegi.
zaroori: CHEAPERINFERENCE_API_KEY env (provider wali), pip install sounddevice numpy requests
"""
import argparse
import glob
import io
import json
import os
import re
import subprocess
import sys
import time
import wave

import numpy as np
import requests
import sounddevice as sd

for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TRANSCRIBE_URL = "https://api.cheaperinference.com/v1/audio/transcriptions"
SPEECH_URL = "https://api.cheaperinference.com/v1/audio/speech"
SAMPLE_RATE = 16000
BLOCK = 1024
EXIT_WORDS = ("band karo", "band kar do", "ruk jao", "exit", "quit", "bas karo", "band ho jao")
VOICE_SUFFIX = ("\n\n[Voice baat-cheet hai: jawab Hinglish (Roman) me poori baat saaf-saaf samjha kar do — "
                "sirf chhota saar nahi, bada jawab bhi bolna hai; code-block ki jagah batao ki code screen par likh diya hai.]")


def api_key() -> str:
    key = os.environ.get("CHEAPERINFERENCE_API_KEY", "")
    if not key:
        raise RuntimeError("CHEAPERINFERENCE_API_KEY env var nahi mili")
    return key


# ---------------- Mic: VAD auto-stop ----------------

def record_until_silence(silence_sec: float = 1.5, max_sec: float = 60.0, wait_sec: float = 20.0) -> bytes | None:
    """Bolna shuru hone par record, chup hone par auto-band. Sirf shor ho to None."""
    frames: list[bytes] = []
    calib: list[float] = []
    speech_started = False
    silence_run = 0.0
    loud_run = 0
    waited = 0.0
    threshold = None
    t0 = time.time()
    block_sec = BLOCK / SAMPLE_RATE

    def callback(indata, _n, _t, _status):
        frames.append(bytes(indata))

    with sd.RawInputStream(samplerate=SAMPLE_RATE, channels=1, dtype="int16",
                            blocksize=BLOCK, callback=callback):
        while True:
            time.sleep(block_sec)
            elapsed = time.time() - t0
            # pichhle block ki urja
            chunk = np.frombuffer(frames[-1], dtype=np.int16) if frames else np.array([], dtype=np.int16)
            rms = float(np.sqrt(np.mean(chunk.astype(np.float64) ** 2))) if chunk.size else 0.0
            if threshold is None:
                calib.append(rms)
                if elapsed >= 0.8:  # ambient map lo
                    ambient = float(np.percentile(calib, 80)) if calib else 0.0
                    threshold = max(ambient * 3.0, 250.0)
                continue
            if not speech_started:
                if rms > threshold:
                    loud_run += 1
                    if loud_run >= 3:
                        speech_started = True
                        silence_run = 0.0
                else:
                    loud_run = 0
                    waited += block_sec
                    if waited > wait_sec:
                        return None
            else:
                if rms <= threshold:
                    silence_run += block_sec
                    if silence_run >= silence_sec:
                        break
                else:
                    silence_run = 0.0
            if elapsed > max_sec:
                break
    if not speech_started or not frames:
        return None
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(b"".join(frames))
    return buf.getvalue()


# ---------------- Kaan: transcribe ----------------

def transcribe(wav_bytes: bytes, filename: str = "voice.wav", language: str | None = None) -> str:
    data = {"model": "transcribe-2-pro", "response_format": "json"}
    if language:
        data["language"] = language
    resp = requests.post(
        TRANSCRIBE_URL,
        headers={"Authorization": f"Bearer {api_key()}"},
        files={"file": (filename, wav_bytes, "audio/wav")},
        data=data, timeout=180,
    )
    if resp.status_code != 200:
        raise RuntimeError(f"transcription HTTP {resp.status_code}: {resp.text[:250]}")
    return re.sub(r"<\|speaker:\d+\|>", "", resp.json().get("text", "")).strip()


# ---------------- Zubaan: bolna ----------------

def _sapi_speak(text: str) -> None:
    """Fallback: Windows SAPI awaaz (en-US; Hindi voice installed ho to wahi chunege)."""
    ps = (
        "Add-Type -AssemblyName System.Speech;"
        "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer;"
        "$v = $s.GetInstalledVoices() | Where-Object { $_.VoiceInfo.Culture.Name -like 'hi*' } | Select-Object -First 1;"
        "if ($v) { $s.SelectVoice($v.VoiceInfo.Name) };"
        "$s.Speak([Console]::In.ReadToEnd())"
    )
    subprocess.run(["powershell", "-NoProfile", "-Command", ps], input=text, text=True, timeout=300, check=False)


def speak(text: str, tts_model: str = "s3-pro-free", save_wav: str | None = None) -> None:
    """s3-pro-free se awaaz banao; wav mile to sounddevice se bajao, warna SAPI fallback."""
    text = text.strip()
    if not text:
        return
    try:
        resp = requests.post(
            SPEECH_URL,
            headers={"Authorization": f"Bearer {api_key()}", "Content-Type": "application/json"},
            json={"model": tts_model, "input": text, "response_format": "wav"},
            timeout=180,
        )
        if resp.status_code == 200 and resp.content[:4] == b"RIFF":
            if save_wav:
                with open(save_wav, "wb") as f:
                    f.write(resp.content)
                return
            with wave.open(io.BytesIO(resp.content)) as wf:
                audio = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16)
                sd.play(audio, samplerate=wf.getframerate())
                sd.wait()
            return
        raise RuntimeError(f"TTS HTTP {resp.status_code} ya wav nahi mila")
    except Exception as e:
        print(f"(TTS free model fail [{e}] — Windows awaaz se bol raha hoon)")
        if save_wav:
            # file-mode test ke liye bhi kuchh hona chahiye: SAPI se wav file banao
            ps = (
                "Add-Type -AssemblyName System.Speech;"
                "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer;"
                f"$s.SetOutputToWaveFile('{save_wav.replace(chr(39), chr(39)+chr(39))}');"
                "$s.Speak([Console]::In.ReadToEnd()); $s.Dispose()"
            )
            subprocess.run(["powershell", "-NoProfile", "-Command", ps], input=text, text=True, timeout=300, check=False)
        else:
            _sapi_speak(text)


def clean_for_speech(markdown: str, max_chars: int = 3500) -> str:
    text = re.sub(r"```.*?```", " [code screen par likh diya hai] ", markdown, flags=re.S)
    text = re.sub(r"`([^`]+)`", r"\1", text)
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    text = re.sub(r"^#{1,6}\s*", "", text, flags=re.M)
    text = re.sub(r"[*_>#]+", "", text)
    text = re.sub(r"\s+", " ", text).strip()
    if len(text) > max_chars:
        text = text[:max_chars].rsplit(" ", 1)[0] + "... Poora jawab screen par hai."
    return text


# ---------------- Dimaag: OpenCode session (CLI api) ----------------

def find_cli() -> str:
    pat = os.path.join(os.environ.get("APPDATA", ""), "ai.opencode.desktop", "cli", "*", "opencode-cli.exe")
    cands = glob.glob(pat)
    if cands:
        return max(cands, key=os.path.getmtime)
    import shutil
    found = shutil.which("opencode")
    if found:
        return found
    raise RuntimeError("opencode-cli.exe nahi mila (desktop app ke saath aata hai)")


CLI = find_cli()


def api(method: str, path: str, data: dict | None = None, timeout: int = 300):
    args = [CLI, "api", method, path]
    if data is not None:
        args += ["--data", json.dumps(data, ensure_ascii=False)]
    proc = subprocess.run(args, cwd=REPO, capture_output=True, text=True, timeout=timeout)
    out = (proc.stdout or "").strip()
    if not out:
        return None
    try:
        parsed = json.loads(out)
    except json.JSONDecodeError:
        return {"_raw": out[:500]}
    return parsed.get("data", parsed) if isinstance(parsed, dict) else parsed


def make_session(agent: str) -> str:
    created = api("post", "/api/session", {"title": "Voice Agent (auto baat-cheet)", "agent": agent})
    sid = created.get("id") if isinstance(created, dict) else None
    if not sid:
        raise RuntimeError(f"session nahi bana: {str(created)[:300]}")
    api("post", f"/api/session/{sid}/move", {"directory": REPO})
    return sid


def ask_agent(session_id: str, user_text: str) -> str:
    api("post", f"/api/session/{session_id}/prompt", {"text": user_text + VOICE_SUFFIX}, timeout=300)
    api("post", f"/api/experimental/session/{session_id}/wait", {}, timeout=1800)
    msgs = api("get", f"/api/session/{session_id}/message?limit=30")
    items = msgs if isinstance(msgs, list) else []

    def msg_text(msg: dict) -> str:
        # V2 me assistant text m.content[] me hota hai (purane rehearsal me parts[] tha) — dono sambhalo
        chunks: list[str] = []
        for container in (msg.get("content"), msg.get("parts")):
            if isinstance(container, list):
                chunks += [p.get("text", "") for p in container
                           if isinstance(p, dict) and p.get("type") == "text"]
        return " ".join(chunks).strip()

    # Sabse naya assistant-jawab (time.created sabse bada) — user/system messages chhod kar
    best_time = -1.0
    best_text = ""
    for msg in items:
        if not isinstance(msg, dict) or msg.get("type") != "assistant":
            continue
        text = msg_text(msg)
        t = float((msg.get("time") or {}).get("created") or 0)
        if text and t >= best_time:
            best_time, best_text = t, text
    if best_text:
        return best_text
    # Fallback: koi bhi text jo humne bheja usse alag ho
    for msg in reversed(items):
        if isinstance(msg, dict):
            text = msg_text(msg)
            if text and not text.startswith(user_text):
                return text
    return ""


def is_exit(text: str) -> bool:
    t = text.strip().lower()
    return any(w in t for w in EXIT_WORDS)


# ---------------- Loop ----------------

def one_turn(session_id: str, user_text: str, args) -> str:
    print(f"\n🧑 Aap: {user_text}")
    print("🤖 Agent soch raha hai / kaam kar raha hai...")
    reply = ask_agent(session_id, user_text)
    if not reply:
        reply = "Jawab nahi mila. Dobara bol dijiye."
    print(f"\n🤖 Agent: {reply}\n")
    spoken = clean_for_speech(reply)
    if not args.no_speak:
        speak(spoken, save_wav=args.speak_wav)
    return reply


def main() -> int:
    ap = argparse.ArgumentParser(description="Automatic voice baat-cheet with OpenCode agent")
    ap.add_argument("--agent", default="build", help="agent: build | plan | architect | vision | researcher (default build)")
    ap.add_argument("--file", help="test mode: is wav file ko ek baar ka prompt samjho")
    ap.add_argument("--once", action="store_true", help="ek hi turn chalao (test mode)")
    ap.add_argument("--no-speak", action="store_true", help="jawab bolna mat, sirf screen par")
    ap.add_argument("--speak-wav", help="jawab ki awaaz is wav file me save karo (bajane ke bajay)")
    ap.add_argument("--lang", help="transcription ki zabaan bandho (default auto)")
    ap.add_argument("--mic-test", type=float, metavar="SEC",
                    help="sirf mic/VAD test: itne second suno, debug dikhao, niklo")
    args = ap.parse_args()

    if args.mic_test:
        print(f"Mic test {args.mic_test}s (kuchh bolkar dekho)...")
        wav_bytes = record_until_silence(silence_sec=1.2, max_sec=args.mic_test, wait_sec=args.mic_test)
        print("sunai diya:" , bool(wav_bytes), "bytes:", len(wav_bytes or b""))
        return 0

    print("🍀 Voice Agent session khol raha hai (agent:", args.agent, ")...")
    session_id = make_session(args.agent)
    print(f"Session: {session_id} (OpenCode app me dikhega — band karne par bhi history rahegi)")

    if args.file:
        with open(args.file, "rb") as f:
            wav_bytes = f.read()
        text = transcribe(wav_bytes, os.path.basename(args.file), args.lang)
        print(f"🎧 Suna: {text}")
        if text and not is_exit(text):
            one_turn(session_id, text, args)
        return 0

    speak("Namaste! Main sun raha hoon. Boliye, kya kaam karna hai? Band karne ke liye bol dijiye — band karo.")
    try:
        while True:
            print("\n🎙  Sun raha hoon... (boliye, chup hote hi aage badhunga)")
            wav_bytes = record_until_silence()
            if wav_bytes is None:
                print("(aawaz nahi aayi — main sun raha hoon, boliye)")
                continue
            try:
                text = transcribe(wav_bytes, "voice-agent.wav", args.lang)
            except Exception as e:
                print(f"Samajh nahi aaya ({e}). Dobara boliye.")
                continue
            if not text:
                print("(khaali suna — dobara boliye)")
                continue
            if is_exit(text):
                print(f"🧑 Aap: {text}")
                speak("Theek hai, band karta hoon. Dhanyavaad!")
                break
            one_turn(session_id, text, args)
            time.sleep(0.7)  # speaker ki goonj ko mic se bachne ka samay
    except KeyboardInterrupt:
        print("\nBand kiya gaya (Ctrl+C).")
    print(f"\n✅ Baat-cheet khatm. Session history OpenCode app me hai: {session_id}")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as e:  # noqa: BLE001
        print(f"Galti: {e}", file=sys.stderr)
        sys.exit(1)

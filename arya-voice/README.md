# Arya — browser voice agent

Browser me **"Hello Arya"** bolte hi sunti hai, agent se kaam karwati hai, aur jawab
**summary me bol kar** deti hai. Subagent kaam kare to uska natija bhi saar me aata hai.

## Chalana
```
arya-voice\run.bat          (ya: node arya-voice/server.mjs)
```
Phir browser me kholiye: **http://127.0.0.1:8765** — mic ki ijazat dijiye, bolo **"Hello Arya"**.

- Chrome / Edge sabse achha (Web Speech Recognition). Zabaan chunein: Hindi/Hinglish ya English.
- Wake-word bina bhi chalega: orb ya "Sunna shuru karo" button dabakar seedha bol sakte hain.
- Band karne ko bolo: **"band karo"** — ya Stop button.

## Hissay
| Hissa | Kaam | Model/Code |
|---|---|---|
| Kaan | Wake-word "Hello Arya" + command sunna | Browser Web Speech API |
| Samajh/kaam | Agent session (repo par, history ke saath) | OpenCode service API via CLI |
| Zubaan | Jawab ki awaaz | `s3-pro-free` TTS ($0); na mile to browser awaaz |
| Dimaag | build/flint (default), plan/architect=beam, vision=muse, researcher=subq | `ARYA_AGENT` env se badlein |

## Env
`CHEAPERINFERENCE_API_KEY` (agent + awaaz ke liye), `ARYA_AGENT`, `ARYA_PORT` (default 8765).
Sirf `127.0.0.1` par sunta hai — bahar se access nahi.

## Abhi ke vishesh (2026-12 upgrade)
- **Turant ack**: bolte hi *"Theek hai, main check karti hoon"* — agent ke jawab ka wait nahi.
- **Progress narration**: server agent ki asal activity (file dekhna, code likhna, test chalana,
  subagent se kaam) SSE par bhejta hai; Arya beech-beech me bol kar batati hai.
- **Bada jawab awaaz me**: jawab tukdo me bolta hai (code screen par batata hai).
- **Barge-in**: bolte waqt beech me bolne par turant ruk kar sunti hai; sochte waqt boli baat
  note karke jawab ke baad bhej deti hai; "band karo" har haal me turant band.
- **Chhoti baaton ka turant jawab** (namaste/dhanyavaad/"kya kar sakti ho") bina agent ke.
- Server restart par bhi wahi session aage badhta hai (`.session.json`).

## Aage ka raasta (dheere-dheere)
1. Server-side bhi wake-word (browser band ho tab bhi sun sake) — `picovoice`/whisper streaming.
2. Apni Hindi awaaz (SAPI Hindi voice ya behtar TTS model) / orb animation me naam ki ghanti.
3. Recording mode me bhi barge-in (abhi bolte waqt recording rukti hai, SR mode me barge-in hai).

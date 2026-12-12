// Arya — browser voice agent (wake-word "Hello Arya")
// State machine: idle (wake sunna) -> listening (command) -> thinking (agent) -> speaking (jawab bolna) -> idle
'use strict';

const orb = document.getElementById('orb');
const statusEl = document.getElementById('status');
const liveEl = document.getElementById('live');
const chatEl = document.getElementById('chat');
const micBtn = document.getElementById('micBtn');
const stopBtn = document.getElementById('stopBtn');
const langSel = document.getElementById('langSel');
const activityEl = document.getElementById('activity');
const soundBtn = document.getElementById('soundBtn');

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const modeBtn = document.getElementById('modeBtn');
// Recording mode: jahan browser-STT na chale (in-app browser aadi) wahan mic-record karke
// server (transcribe-2-pro) se text aata hai. ?mode=record se zabardasti bhi chalu hota hai.
let recorderMode = !SR || new URLSearchParams(location.search).get('mode') === 'record';
function refreshModeBtn() {
  modeBtn.textContent = recorderMode ? 'Mode: Recording' : 'Mode: Recognition';
}
refreshModeBtn();
if (!SR) {
  statusEl.innerHTML = 'Is browser me speech-recognition nahi hai — <b>Recording mode</b> chalega. 🎙 dabakar boliye.';
}

let rec = null;
let state = 'off';            // off | idle | listening | thinking | speaking
let expectCommand = false;    // wake-word mil gaya, ab agla utterance command hai
let currentAudio = null;
let aborter = null;
let audioQueue = [];          // jawab ke awaaz-tukde (barge-in inhe beech me rok sakta hai)
let chunkTexts = [];
let audioIndex = 0;
let currentChunkText = '';    // abhi jo tukda bol rahi hai (apni awaaz pehchanne ke liye)
let pendingCommand = null;    // thinking ke dauraan boli gayi agli baat (jawab ke baad bhejegi)
let statusTimer = null;       // lambe kaam me har 25s par halka sa status bolna
let lastBrowserSpoken = '';   // browser-awaaz (ack/status) — uski goonj ko command na samjho
let ackCount = 0;
let chunkPlaying = false;     // abhi awaaz-tukda baj raha hai?
let finalTurnDone = false;    // server ka final jawab aa gaya (streaming khatm)?
let awaitingAnswer = false;   // agent ne sawal poocha hai — agli awaaz usi ka jawab hai
let followupTimer = null;     // bolne ke baad 20s tak bina wake-word sunna (Gemini-jaisa follow-up)
let soundOn = true;
let turnSeq = 0;              // purana fetch-jawab naye turn par na bole (interrupt ke baad)
let bgBubble = null;          // background natije ka chat-bubble (sentences judte hain)

const WAKE_RE = /(hello|hey|hi|helo|हेलो|हैलो|हाय)\s*[-,:]?\s*(aarya|arya|aria|area|aaria|आर्या|आरिया|अरिया|आर्य|अर्या|आरया)/i;
const WAKE2_RE = /(aarya|arya|aria|आर्या|आरिया)\s+(suno|sun|sunti ho|sun rahi ho)/i;
const EXIT_WORDS = ['band karo', 'band kar do', 'ruk jao', 'exit karo', 'bas karo', 'band ho jao', 'बंद करो', 'रुक जाओ'];
const norm = (t) => t.toLowerCase().replace(/[.,!?।]/g, ' ').replace(/\s+/g, ' ').trim();
const isExit = (t) => EXIT_WORDS.some((w) => norm(t).includes(norm(w)));
const wordsOf = (t) => norm(t).split(' ').filter(w => w.length > 1);
// Apni hi boli hui baat (mic me goonj) vs user ki nayi baat alag karne ka overlap
function overlapCoeff(a, b) {
  const A = new Set(wordsOf(a)), B = new Set(wordsOf(b));
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const w of A) if (B.has(w)) inter++;
  return inter / Math.min(A.size, B.size);
}
const stripWake = (t) => t.replace(WAKE_RE, '').replace(/^[\s,.:-]+/, '').trim();

// Foran wala jawab — insaano jaisa acknowledgement, agent ke jawab se PEHLE hi bol deti hai
function instantAck(command) {
  const c = norm(command);
  const lines = [
    'Theek hai, samajh gayi. Main abhi karti hoon.',
    'Haan bilkul, main dekh rahi hoon — bas ek pal.',
    'Theek hai, main ispar kaam karti hoon.',
    'Samajh gayi, abhi karti hoon.',
  ];
  let line = lines[ackCount++ % lines.length];
  if (/(check|dekho|test|bug|galti)/.test(c)) line = 'Theek hai, main abhi check karti hoon.';
  else if (/(banao|likho|code|file)/.test(c)) line = 'Theek hai, main abhi banati hoon.';
  else if (/(kya|kaun|kab|kaise|batao)/.test(c)) line = 'Haan, bata rahi hoon — ek pal dijiye.';
  browserSpeak(line);
  return line;
}
// Server progress (agent asal me kya kar raha hai) — throlltle karke bolti hai
let lastProgressAt = 0;
let pendingProgress = null;
function speakProgress(text) {
  const now = Date.now();
  if (now - lastProgressAt < 7000) { pendingProgress = text; return; }
  lastProgressAt = now;
  pendingProgress = null;
  browserSpeak(text);
}
try {
  const evs = new EventSource('/api/events');
  evs.onmessage = (e) => {
    try {
      const d = JSON.parse(e.data);
      if (d.type === 'progress' && d.text) {
        if (activityEl) activityEl.textContent = '• ' + d.text;
        if (state === 'thinking') speakProgress(d.text);
      }
      // Agent ka sawal: screen par dikhao + bol kar poochho (jawab awaaz se aayega)
      if (d.type === 'question' && d.fields && d.fields.length) {
        awaitingAnswer = true;
        const f = d.fields[0];
        const qText = (f.title || 'Sawal') + (f.description ? '\n' + f.description : '')
          + (f.options && f.options.length ? '\nVikalp: ' + f.options.join(' | ') : '');
        addMsg('Arya (sawal)', qText, 'arya');
        setState('thinking', '❓ Agent sawal pooch raha hai — jawab boliye…');
        browserSpeak((f.title || 'Ek sawal hai') + '. ' + (f.description || '').slice(0, 400));
      }
      // Streaming sentence: jawab bante hi bolna shuru (poora wait nahi)
      if (d.type === 'sentence' && d.audioBase64) {
        if (state === 'thinking') {
          stopStatusReminders();
          try { speechSynthesis.cancel(); } catch { /* ignore */ }
          audioQueue = []; chunkTexts = []; audioIndex = 0;
          setState('speaking', '🔊 Arya bol rahi hai… (beech me bolenge to turant rukegi)');
        }
        if (state === 'idle' || state === 'followup') {
          // Background/subagent natija: bina maange khud bol kar batane ke liye
          if (!bgBubble) bgBubble = addMsg('Arya (background natija)', '', 'arya');
          const span = document.createElement('div');
          span.textContent = d.text || '';
          bgBubble.appendChild(span);
          bgBubble.scrollIntoView({ behavior: 'smooth', block: 'end' });
          audioQueue = []; chunkTexts = []; audioIndex = 0;
          setState('speaking', '🔊 Background ka natija bata rahi hai…');
        }
        if (state === 'speaking') {
          audioQueue.push(d.audioBase64);
          chunkTexts.push(d.text || '');
          if (!chunkPlaying) playNextChunk();
        }
      }
    } catch { /* ignore */ }
  };
} catch { /* EventSource nahi to progress bina chalega */ }

function startStatusReminders() {
  stopStatusReminders();
  const lines = ['Abhi bhi kaam chal raha hai, bas ek pal.', 'Agent kaam kar raha hai — jawab aate hi bataungi.'];
  let i = 0;
  statusTimer = setInterval(() => {
    if (state !== 'thinking') return;
    if (pendingProgress) { const t = pendingProgress; pendingProgress = null; lastProgressAt = Date.now(); browserSpeak(t); }
    else if (Date.now() - lastProgressAt > 20000) browserSpeak(lines[i++ % lines.length]);
  }, 8000);
}
function stopStatusReminders() {
  if (statusTimer) { clearInterval(statusTimer); statusTimer = null; }
}

function setState(next, statusText) {
  state = next;
  orb.className = 'orb ' + (next === 'off' ? 'idle' : next === 'followup' ? 'listening' : next);
  if (statusText) statusEl.innerHTML = statusText;
  micBtn.disabled = !(next === 'off' || next === 'idle' || next === 'followup');
  micBtn.textContent = next === 'off' ? '🎙 Sunna shuru karo' : '🎙 Sun rahi hai...';
  stopBtn.disabled = next === 'off';
  if (next === 'followup') {
    clearTimeout(followupTimer);
    followupTimer = setTimeout(() => {
      if (state === 'followup') {
        setState('idle', 'Bolo: <b>“Hello Arya”</b>');
        liveEl.textContent = '';
      }
    }, 20000);
  } else {
    clearTimeout(followupTimer);
  }
}

function addMsg(who, text, cls) {
  const div = document.createElement('div');
  div.className = 'msg ' + cls;
  if (who) {
    const w = document.createElement('span');
    w.className = 'who';
    w.textContent = who;
    div.appendChild(w);
  }
  div.appendChild(document.createTextNode(text));
  chatEl.appendChild(div);
  div.scrollIntoView({ behavior: 'smooth', block: 'end' });
  return div;
}
const sysMsg = (t) => addMsg('', t, 'sys');

function beep(freq = 880, ms = 120) {
  try {
    const ctx = beep._ctx || (beep._ctx = new (window.AudioContext || window.webkitAudioContext)());
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = freq; g.gain.value = 0.06;
    o.connect(g); g.connect(ctx.destination); o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + ms / 1000);
    o.stop(ctx.currentTime + ms / 1000);
  } catch { /* ignore */ }
}

function browserSpeak(text, done) {
  if (!soundOn) { done && done(); return; }
  lastBrowserSpoken = text; // apni goonj pehchanne ke liye
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = langSel.value;
    u.rate = 1.05;
    u.onend = () => done && done();
    u.onerror = () => done && done();
    speechSynthesis.speak(u);
  } catch { done && done(); }
}

function makeRecognition() {
  const r = new SR();
  r.lang = langSel.value;
  r.continuous = true;
  r.interimResults = true;
  r.maxAlternatives = 1;

  r.onresult = (ev) => {
    let interim = '', finalText = '';
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      const res = ev.results[i];
      const txt = res[0].transcript;
      if (res.isFinal) finalText += txt; else interim += txt;
    }
    if (interim) liveEl.textContent = interim.trim();

    // --- Barge-in: bolte/sochte waqt user beech me bole to turant ruko ---
    if (state === 'speaking') {
      const cand = (finalText || interim).trim();
      if (cand && isExit(cand)) { bargeIn(cand, true); return; }
      if (finalText.trim()) {
        // apni hi awaaz ki goonj ho to ignore; nayi baat ho to turant roko aur use command banao
        if (overlapCoeff(cand, currentChunkText) < 0.5 && wordsOf(cand).length >= 2) bargeIn(stripWake(cand), true);
        return;
      }
      // interim par foran roko (insaan ki tarah beech me tokna) — apni awaaz se alag hone par hi
      if (cand && wordsOf(cand).length >= 4 && overlapCoeff(cand, currentChunkText) < 0.35) {
        stopSpeechOnly();
        expectCommand = true;
        setState('listening', 'Haan, boliye… main sun rahi hoon.');
        liveEl.textContent = interim.trim();
      }
      return;
    }
    if (state === 'thinking') {
      if (finalText.trim()) {
        const cand = stripWake(finalText.trim());
        if (cand && isExit(cand)) { exitNow(); return; }  // sochte waqt bhi turant band
        // Lamba naya hukum beech me aaye to purana kaam roko aur naya shuru karo (turant wala andaaz)
        if (cand && !awaitingAnswer && wordsOf(cand).length >= 6 && overlapCoeff(cand, lastBrowserSpoken) < 0.5) {
          pendingCommand = null;
          turnSeq++;
          if (aborter) aborter.abort();
          fetch('/api/interrupt', { method: 'POST' }).catch(() => {});
          sysMsg('Purana kaam roka — naya hukum liya: "' + cand + '"');
          startCommand(cand);
          return;
        }
        if (cand && awaitingAnswer && overlapCoeff(cand, lastBrowserSpoken) < 0.5) {
          // Agent ke sawal ka jawab awaaz se seedha form ko bhejo
          awaitingAnswer = false;
          addMsg('Aap (jawab)', cand, 'user');
          liveEl.textContent = '📨 Jawab bhej diya — agent aage badhega…';
          fetch('/api/answer', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: cand }),
          }).catch(() => { liveEl.textContent = 'Jawab bhejne me galti hui — dobara boliye.'; awaitingAnswer = true; });
          return;
        }
        if (cand && overlapCoeff(cand, lastBrowserSpoken) < 0.5) {
          pendingCommand = cand; // jawab aate hi bhej denge — note kar liya
          liveEl.textContent = '📝 Note kar liya: "' + cand + '" — jawab ke baad bhejungi.';
        }
      }
      return;
    }

    // Interim par hi jag jao (final ka wait nahi) — turant wala ehsaas
    if (state === 'idle' && interim && WAKE_RE.test(interim)) {
      beep(990, 140);
      expectCommand = true;
      setState('listening', 'Haan, boliye… kya kaam karna hai?');
      liveEl.textContent = '';
    }
    if (!finalText.trim()) return;
    liveEl.textContent = '';

    const raw = finalText.trim();

    if (state === 'idle') {
      const wake = raw.match(WAKE_RE) || raw.match(WAKE2_RE);
      const loneName = !wake && /(aarya|arya|aria|आर्या)/i.test(raw) && norm(raw).split(' ').length <= 3;
      if (wake || loneName) {
        beep(990, 140);
        const after = wake ? raw.slice(wake.index + wake[0].length).replace(/^[\s,.:-]+/, '').trim() : '';
        if (after.split(/\s+/).filter(Boolean).length >= 2) {
          startCommand(after);
        } else {
          expectCommand = true;
          setState('listening', 'Haan, boliye… kya kaam karna hai?');
          browserSpeak('Haan, boliye. Kya kaam karna hai?');
        }
      }
      return;
    }

    if (state === 'listening' || state === 'followup') {
      // doosra wake-word aaya to use hata kar baaki ko command samjho
      const stripped = raw.replace(WAKE_RE, '').replace(/^[\s,.:-]+/, '').trim();
      if (!stripped) return; // sirf "hello arya" tha — sunte raho, command agla hoga
      startCommand(stripped);
    }
  };

  r.onerror = (ev) => {
    if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
      stopAll();
      setState('off', 'Mic ki ijazat nahi mili — browser settings me mic allow kijiye.');
    } else if (ev.error === 'network') {
      liveEl.textContent = 'Network error — recognition dobara chalegi…';
    }
  };

  r.onend = () => {
    // Chrome chup rehne par recognition rok deta hai — har "sunne wali" state me khud chalu karo
    // (thinking/speaking me bhi, taaki beech me bolne par barge-in kaam kare)
    if (['idle', 'listening', 'thinking', 'speaking', 'followup'].includes(state)) {
      try { r.start(); } catch { /* pehle se chal raha */ }
    }
  };
  return r;
}

function startRecognition() {
  if (!SR || recorderMode) return;
  if (!rec) rec = makeRecognition();
  rec.lang = langSel.value;
  try { rec.start(); } catch { /* already started */ }
}

function stopRecognition() {
  if (rec) { try { rec.stop(); } catch { /* ignore */ } }
}

function startListeningDirect() {
  expectCommand = true;
  setState('listening', '🎙 Sun rahi hoon… boliye, phir chup ho jaiye.');
  beep(990, 120);
  if (recorderMode) ensureRecorderLoop(); else startRecognition();
}

async function startCommand(text) {
  const command = text.trim();
  if (!command) return;
  // recognition chalti rehti hai — beech me bolne par barge-in kaam karega
  if (isExit(command)) {
    addMsg('Aap', command, 'user');
    exitNow();
    return;
  }
  // Chhoti baaton ka turant local jawab — agent tak bhejne ki zaroorat nahi, instant lagta hai
  const n = norm(command);
  const wcount = wordsOf(command).length;
  let localReply = null;
  if (/^(namaste|namaskar|hello|hi|hey|good morning|good evening|good afternoon)/.test(n) && wcount <= 4) {
    localReply = 'Namaste! Main Arya hoon. Boliye, kya kaam karna hai?';
  } else if (/(dhanyavaad|shukriya|thank)/.test(n) && wcount <= 6) {
    localReply = 'Koi baat nahi. Aur kuch chahiye to bol dijiye.';
  } else if (/(kya kar sakti ho|tum kaun ho|tum kya ho|kaun ho tum)/.test(n)) {
    localReply = 'Main Arya hoon, aapki voice assistant. Main code likh sakti hoon, files badal sakti hoon, bug dhoondh sakti hoon, test chala sakti hoon aur poora project padh kar bata sakti hoon. Bas kaam bol dijiye.';
  } else if (/(kya kar rahi ho|status batao|kya chal raha hai)/.test(n)) {
    try {
      const st = await (await fetch('/api/status')).json();
      localReply = st.busy
        ? 'Abhi main ' + (st.lastActivity || 'kaam kar rahi hoon') + '. Jawab aate hi bataungi.'
        : 'Abhi main khaali hoon, aapke hukum ka intezaar kar rahi hoon.';
    } catch { localReply = 'Main yahin hoon, sun rahi hoon. Boliye kya kaam hai.'; }
  }
  if (localReply) {
    addMsg('Aap', command, 'user');
    addMsg('Arya', localReply, 'arya');
    setState('speaking', '🔊 Arya bol rahi hai…');
    browserSpeak(localReply, finishSpeaking);
    return;
  }
  expectCommand = false;
  addMsg('Aap', command, 'user');
  setState('thinking', '🤔 Arya soch rahi hai / agent kaam kar raha hai…');
  liveEl.textContent = 'Agent kaam kar raha hai — jawab aate hi bolungi.';
  finalTurnDone = false;
  const myTurn = ++turnSeq;
  instantAck(command);          // foran jawab: "Theek hai, main check karti hoon"
  startStatusReminders();       // lambe kaam me halka status batati rahegi

  aborter = new AbortController();
  try {
    const resp = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: command }),
      signal: aborter.signal,
    });
    const data = await resp.json();
    if (myTurn !== turnSeq) return; // purana turn hai (beech me roka gaya) — iska jawab mat bolo
    if (!resp.ok) throw new Error(data.error || ('HTTP ' + resp.status));
    const reply = data.reply || data.spoken || '';
    const spoken = data.spoken || reply;
    stopStatusReminders();
    try { speechSynthesis.cancel(); } catch { /* ack band */ }
    addMsg('Arya', reply, 'arya');
    setState('speaking', '🔊 Arya bol rahi hai… (beech me bolenge to turant rukegi)');
    speakReply(spoken, data.audios, data.spokenChunks, data.audioBase64);
  } catch (e) {
    stopStatusReminders();
    if (e.name === 'AbortError') return;
    sysMsg('Galti: ' + e.message + ' — dobara boliye.');
    setState('idle', 'Bolo: <b>“Hello Arya”</b>');
    startRecognition();
  }
}

function stopSpeechOnly() {
  audioQueue = [];
  chunkTexts = [];
  audioIndex = 0;
  currentChunkText = '';
  chunkPlaying = false;
  finalTurnDone = false;
  if (currentAudio) { try { currentAudio.pause(); } catch { /* ignore */ } currentAudio = null; }
  try { speechSynthesis.cancel(); } catch { /* ignore */ }
}

function finishSpeaking() {
  stopStatusReminders();
  bgBubble = null;
  if (state !== 'speaking') return; // beech me roka gaya to nahi jagna
  if (pendingCommand) {
    const next = pendingCommand;
    pendingCommand = null;
    startCommand(next);
    return;
  }
  // Follow-up window: 20 second tak bina "Hello Arya" bole agla sawal chalega (Gemini-jaisa)
  setTimeout(() => {
    if (state !== 'speaking') return;
    setState('followup', 'Boliye, sun rahi hoon… (bina “Hello Arya” bole bhi chalega)');
    liveEl.textContent = '';
    if (recorderMode) ensureRecorderLoop(); else startRecognition();
  }, 600);
}

function playNextChunk() {
  if (state !== 'speaking') return;
  if (!soundOn) { // awaaz band hai to tukde chup-chaap aage badhao (text screen par hai)
    if (audioIndex < audioQueue.length) { audioIndex++; playNextChunk(); }
    else if (finalTurnDone) finishSpeaking();
    return;
  }
  if (audioIndex >= audioQueue.length) {
    chunkPlaying = false;
    if (finalTurnDone) finishSpeaking();
    // warna: streaming abhi chal raha hai — agli awaaz aane par yahin se bajegi
    return;
  }
  chunkPlaying = true;
  currentChunkText = chunkTexts[audioIndex] || '';
  currentAudio = new Audio('data:audio/mpeg;base64,' + audioQueue[audioIndex]);
  let advanced = false;
  const advance = () => { if (advanced) return; advanced = true; chunkPlaying = false; audioIndex++; playNextChunk(); };
  currentAudio.onended = advance;
  currentAudio.onerror = advance;
  // Autoplay roke to awaaz gayab mat karo — browser ki awaaz se wahi tukda bologe
  currentAudio.play().catch(() => { if (!advanced) { advanced = true; chunkPlaying = false; browserSpeak(currentChunkText, () => { audioIndex++; playNextChunk(); }); } });
}

// Jawab tukdo me bolti hai (streaming sentences pahle, baaki hissa aakhir me append);
// beech me user bole to turant ruk kar uski sunti hai (barge-in)
function speakReply(spoken, audios, chunks, audioBase64) {
  stopStatusReminders();
  try { speechSynthesis.cancel(); } catch { /* ack band */ }
  finalTurnDone = true;
  const moreAudios = (audios && audios.length) ? audios : (audioBase64 ? [audioBase64] : []);
  const moreChunks = (chunks && chunks.length) ? chunks : (moreAudios.length ? [spoken] : []);
  if (state === 'speaking' && (audioQueue.length > audioIndex || chunkPlaying)) {
    audioQueue.push(...moreAudios);
    chunkTexts.push(...moreChunks);
    if (!chunkPlaying) playNextChunk();
    return;
  }
  audioQueue = moreAudios;
  chunkTexts = moreChunks;
  audioIndex = 0;
  if (!audioQueue.length) {
    currentChunkText = spoken;
    browserSpeak(spoken, finishSpeaking);
    return;
  }
  playNextChunk();
}

// User beech me bola — turant ruko, uski baat suno
function bargeIn(text, isFinal) {
  const cmd = stripWake(text).trim();
  stopSpeechOnly();
  stopStatusReminders();
  if (!cmd) return;
  if (!isFinal) {
    // interim par roka — recognition chalti rahegi, final utterance listening state me aayegi
    expectCommand = true;
    setState('listening', 'Haan, boliye… main sun rahi hoon.');
    return;
  }
  if (isExit(cmd)) {
    addMsg('Aap', cmd, 'user');
    setState('off', 'Band kar diya. Phir jagane ke liye mic button dabaiye.');
    browserSpeak('Theek hai, band karti hoon.');
    sysMsg('Baatchit band. "🎙 Sunna shuru karo" dabakar phir shuru karein.');
    return;
  }
  startCommand(cmd);
}

function exitNow() {
  awaitingAnswer = false;
  turnSeq++;
  bgBubble = null;
  if (aborter) aborter.abort();
  fetch('/api/interrupt', { method: 'POST' }).catch(() => {}); // chal raha agent-kaam bhi turant roko
  stopRecorder();
  stopSpeechOnly();
  stopStatusReminders();
  pendingCommand = null;
  stopRecognition();
  expectCommand = false;
  setState('off', 'Band kar diya. Phir jagane ke liye mic button dabaiye.');
  liveEl.textContent = '';
  browserSpeak('Theek hai, band karti hoon.');
  sysMsg('Baatchit band. "🎙 Sunna shuru karo" dabakar phir shuru karein.');
}

function stopAll() {
  if (aborter) aborter.abort();
  stopRecorder();
  stopSpeechOnly();
  stopStatusReminders();
  pendingCommand = null;
  stopRecognition();
  expectCommand = false;
  setState('off', 'Ruka hua hai. Phir shuru karne ke liye mic button dabaiye.');
  liveEl.textContent = '';
}

// ---------- Recording mode (bina browser-STT ke browseron ke liye) ----------
// Mic record -> chup hone par auto-band (VAD) -> server transcribe (free) -> wahi command pipeline
let mediaStream = null;
let activeRecorder = null;
let recWanted = false;
let recGen = 0;
let recLoopRunning = false;

async function ensureStream() {
  if (mediaStream) return mediaStream;
  mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  return mediaStream;
}

function recordSegment() {
  return new Promise(async (resolve) => {
    let stream;
    try { stream = await ensureStream(); } catch { return resolve(null); }
    const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', ''].find(m => !m || (window.MediaRecorder && MediaRecorder.isTypeSupported(m))) || '';
    let rec;
    try { rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined); }
    catch { return resolve(null); }
    activeRecorder = rec;
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = () => resolve(chunks.length ? new Blob(chunks, { type: mime || 'audio/webm' }) : null);
    // VAD: aawaz sunai de to "heard", 1.4s chup -> band; 15s tak aawaz na aaye to band (bekaar segment)
    let actx = null, analyser = null;
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      const src = actx.createMediaStreamSource(stream);
      analyser = actx.createAnalyser();
      analyser.fftSize = 512;
      src.connect(analyser);
    } catch { /* bina VAD ke bhi chalega (neeche sirf samay par band hoga) */ }
    const data = analyser ? new Uint8Array(analyser.fftSize) : null;
    const t0 = Date.now();
    let heard = false, lastLoud = t0;
    const calib = [];
    const tick = () => {
      if (rec.state === 'inactive') { if (actx) actx.close().catch(() => {}); return; }
      const now = Date.now();
      if (analyser && data) {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) { const d = data[i] - 128; sum += d * d; }
        const rms = Math.sqrt(sum / data.length) / 128;
        if (now - t0 < 600) calib.push(rms);
        const thr = Math.max(0.025, (calib.length ? Math.max(...calib) * 2.2 : 0.02));
        if (rms > thr) { heard = true; lastLoud = now; }
      }
      if (!recWanted) { try { rec.stop(); } catch { /* ignore */ } return; }
      if (heard && now - lastLoud > 1400) { try { rec.stop(); } catch { /* ignore */ } return; }
      if (!heard && now - t0 > 15000) { try { rec.stop(); } catch { /* ignore */ } return; }
      if (now - t0 > 90000) { try { rec.stop(); } catch { /* ignore */ } return; }
      requestAnimationFrame(tick);
    };
    rec.start(200);
    tick();
  });
}

async function transcribeBlob(blob) {
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  const r = await fetch('/api/transcribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ audioBase64: btoa(bin), mime: blob.type || 'audio/webm' }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || ('HTTP ' + r.status));
  return String(j.text || '').trim();
}

function ensureRecorderLoop() {
  if (recLoopRunning) return;
  recLoopRunning = true;
  const gen = ++recGen;
  recWanted = true;
  (async () => {
    try {
      try { await ensureStream(); }
      catch {
        setState('off', 'Mic ijazat nahi mili — browser settings me mic allow kijiye.');
        return;
      }
      while (recWanted && gen === recGen) {
        if (state === 'thinking' || state === 'speaking' || state === 'off') {
          await new Promise(r => setTimeout(r, 450));
          continue;
        }
        const blob = await recordSegment();
        if (!recWanted || gen !== recGen) break;
        if (!blob) continue;
        const text = await transcribeBlob(blob).catch(() => '');
        if (!recWanted || gen !== recGen || !text) continue;
        liveEl.textContent = '“' + text + '”';
        if (state === 'idle') {
          const wake = text.match(WAKE_RE) || text.match(WAKE2_RE);
          const lone = !wake && /(aarya|arya|aria|आर्या|आरिया)/i.test(text) && norm(text).split(' ').length <= 3;
          if (wake || lone) {
            beep(990, 140);
            const after = wake ? text.slice(wake.index + wake[0].length).replace(/^[\s,.:-]+/, '').trim() : '';
            if (after.split(/\s+/).filter(Boolean).length >= 2) { startCommand(after); continue; }
            setState('listening', 'Haan, boliye… kya kaam karna hai?');
          }
          continue;
        }
        if (state === 'listening' || state === 'followup') {
          const stripped = stripWake(text);
          if (!stripped) continue; // sirf wake-word tha
          if (isExit(stripped)) { addMsg('Aap', stripped, 'user'); exitNow(); break; }
          startCommand(stripped);
        }
      }
    } finally {
      recLoopRunning = false;
    }
  })();
}

function stopRecorder() {
  recWanted = false;
  recGen++;
  if (activeRecorder && activeRecorder.state !== 'inactive') { try { activeRecorder.stop(); } catch { /* ignore */ } }
  activeRecorder = null;
}

// --- Controls ---
micBtn.addEventListener('click', () => {
  if (state === 'off') {
    addMsg('', recorderMode
      ? 'Arya jaag gayi (recording mode). Bolo: "Hello Arya" — ya seedha mic dabakar bolo.'
      : 'Arya jaag gayi. Bolo: "Hello Arya" — ya seedha mic button se bolo.', 'sys');
    setState('idle', 'Bolo: <b>“Hello Arya”</b>');
    if (recorderMode) ensureRecorderLoop(); else startRecognition();
  } else {
    startListeningDirect();
  }
});
soundBtn.addEventListener('click', () => {
  soundOn = !soundOn;
  soundBtn.textContent = soundOn ? '🔊 Awaaz' : '🔇 Awaaz band';
  if (!soundOn) { stopSpeechOnly(); if (state === 'speaking') finishSpeaking(); }
  else if (state === 'speaking') playNextChunk();
});
modeBtn.addEventListener('click', async () => {
  recorderMode = !recorderMode;
  refreshModeBtn();
  stopRecorder();
  stopRecognition();
  if (state === 'idle' || state === 'listening' || state === 'followup') {
    if (recorderMode) { setState('idle', 'Bolo: <b>“Hello Arya”</b> (recording mode)'); ensureRecorderLoop(); }
    else { setState('idle', 'Bolo: <b>“Hello Arya”</b>'); startRecognition(); }
  } else {
    sysMsg(recorderMode ? 'Recording mode ON — mic record karke server se samjhegi.' : 'Recognition mode ON — browser ki speech-service se sunegi.');
  }
});
stopBtn.addEventListener('click', stopAll);
orb.addEventListener('click', () => {
  if (state === 'off' || state === 'idle') micBtn.click();
  else if (state === 'listening') startListeningDirect();
  else stopAll();
});
orb.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); orb.click(); }
});
langSel.addEventListener('change', () => {
  if (rec) { const was = state; stopRecognition(); rec = makeRecognition(); if (was === 'idle' || was === 'listening') startRecognition(); }
});

// Health check server se
fetch('/api/health').then(r => r.json()).then(h => {
  if (!h.ok) throw new Error('server down');
  sysMsg('Arya server taiyaar hai (agent: ' + h.agent + '). "🎙 Sunna shuru karo" dabakar shuru kijiye.');
}).catch(() => {
  statusEl.textContent = 'Server nahi mila — pehle node arya-voice/server.mjs chalaiye.';
});

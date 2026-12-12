// Arya — browser voice agent server (no dependencies, Node built-in http)
// Browser: wake-word "hello aarya" sunta hai -> text bhejta hai
// Server : OpenCode agent session (CLI api se) -> jawab ka summary -> s3-pro-free TTS awaaz
// Browser: awaaz bajata hai, phir wake-word par wapas sunne lagta hai.
//
// Chalana:  node arya-voice/server.mjs        (http://127.0.0.1:8765)
// Env:      CHEAPERINFERENCE_API_KEY (lazmi), ARYA_AGENT (build|plan|architect|vision|researcher, default build), ARYA_PORT
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve, extname } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const exec = promisify(execFile);
const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '..');
const PUBLIC_DIR = join(HERE, 'public');
const PORT = Number(process.env.ARYA_PORT || 8765);
const AGENT = process.env.ARYA_AGENT || 'arya';   // 'arya' agent = muse-ember (flint lambe tool-context par 400 reject hota dekha gaya, debug 2026-12)
const KEY = process.env.CHEAPERINFERENCE_API_KEY || '';

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json' };

// ---------- OpenCode CLI api ----------
function findCli() {
  const base = join(process.env.APPDATA || '', 'ai.opencode.desktop', 'cli');
  if (existsSync(base)) {
    const dirs = readdirSync(base).map(d => join(base, d, 'opencode-cli.exe')).filter(existsSync);
    if (dirs.length) return dirs.sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
  }
  return 'opencode';
}
const CLI = findCli();

async function api(method, path, data, timeoutMs = 300000) {
  const args = ['api', method, path];
  if (data !== undefined) args.push('--data', JSON.stringify(data));
  const { stdout } = await exec(CLI, args, { cwd: REPO, timeout: timeoutMs, maxBuffer: 20 * 1024 * 1024 });
  const out = (stdout || '').trim();
  if (!out) return null;
  const parsed = JSON.parse(out);
  return parsed && typeof parsed === 'object' && 'data' in parsed ? parsed.data : parsed;
}

// Session-id file me save — server restart par bhi wahi baat-cheet aage badhegi
const SESSION_FILE = join(HERE, '.session.json');
let sessionId = null;
try { sessionId = JSON.parse(readFileSync(SESSION_FILE, 'utf8')).sessionId || null; } catch { sessionId = null; }
async function ensureSession() {
  if (sessionId) return sessionId;
  const created = await api('post', '/api/session', { title: 'Arya Voice Agent', agent: AGENT });
  sessionId = created.id;
  await api('post', `/api/session/${sessionId}/move`, { directory: REPO });
  try { writeFileSync(SESSION_FILE, JSON.stringify({ sessionId })); } catch { /* ignore */ }
  return sessionId;
}

function extractReply(messages, sentText) {
  const items = Array.isArray(messages) ? messages : [];
  const textOf = (m) => {
    const chunks = [];
    for (const box of [m.content, m.parts]) {
      if (Array.isArray(box)) for (const p of box) if (p && p.type === 'text' && p.text) chunks.push(p.text);
    }
    return chunks.join(' ').trim();
  };
  let best = '', bestTime = -1;
  for (const m of items) {
    if (!m || m.type !== 'assistant') continue;
    const t = textOf(m);
    const time = Number(m.time?.created || 0);
    if (t && time >= bestTime) { bestTime = time; best = t; }
  }
  if (best) return best;
  for (const m of [...items].reverse()) {
    const t = m && textOf(m);
    if (t && !t.startsWith(sentText)) return t;
  }
  return '';
}

// Jawab ka BOLA jane wala roop: poori baat bolni hai (sirf chhota saar nahi) —
// markdown/code/link/poore path saaf karke lambe jawab ko awaaz ke tukdo me baant dete hain.
function spokenSummary(md) {
  let t = String(md || '');
  t = t.replace(/```[\s\S]*?```/g, ' [code screen par likh diya hai] ');
  t = t.replace(/`([^`]+)`/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  t = t.replace(/https?:\/\/\S+/g, ' [link screen par hai] ');
  t = t.replace(/[A-Za-z]:\\[\S\\]+/g, (p) => ' ' + p.split('\\').pop() + ' ');
  t = t.replace(/^#{1,6}\s*/gm, '').replace(/[*_>#|]+/g, '');
  t = t.replace(/\s+/g, ' ').trim();
  const MAX = 3500; // pehle 900 tha — user ko bada jawab chahiye, sirf saar nahi
  if (t.length > MAX) t = t.slice(0, MAX).replace(/\s+\S*$/, '') + '... Baaki poora jawab screen par dekh sakte hain.';
  return t;
}

function splitForSpeech(text, maxChunk = 700) {
  const sentences = String(text).match(/[^.!?।\n]+[.!?।]?[\s]*/g) || [String(text)];
  const chunks = [];
  let cur = '';
  for (const s of sentences) {
    if (s.length > maxChunk) {
      if (cur.trim()) { chunks.push(cur.trim()); cur = ''; }
      for (let i = 0; i < s.length; i += maxChunk) chunks.push(s.slice(i, i + maxChunk).trim());
    } else if ((cur + s).length > maxChunk) {
      chunks.push(cur.trim()); cur = s;
    } else cur += s;
  }
  if (cur.trim()) chunks.push(cur.trim());
  return chunks.filter(Boolean);
}

// ---------- Progress: agent asal me kya kar raha hai (browser ko turant batane ke liye) ----------
let busy = false;
let lastActivity = 'khaali hoon, hukum ka intezaar hai';
let lastActivityAt = 0;
const sseClients = new Set();
function broadcast(obj) {
  const line = `data: ${JSON.stringify(obj)}\n\n`;
  for (const res of sseClients) { try { res.write(line); } catch { /* ignore */ } }
}
function toolLabel(part) {
  const name = String(part.name || '').toLowerCase();
  const input = JSON.stringify(part.state?.input || {});
  if (/subagent|task|agent/.test(name) || /subagent_type/.test(input)) return 'subagent se kaam karwa rahi hoon';
  if (/edit|write|patch/.test(name)) return 'code likh rahi hoon';
  if (/shell|bash|terminal/.test(name)) return /test|check|run|npm|node/.test(input.toLowerCase()) ? 'command chala kar test kar rahi hoon' : 'command chala rahi hoon';
  if (/web|search|fetch|browser/.test(name)) return 'internet par khoj rahi hoon';
  if (/question|ask/.test(name)) return 'aapse poochne wali hoon';
  if (/read|grep|glob|search|find|list/.test(name)) return 'files dekh rahi hoon';
  return 'kaam kar rahi hoon';
}
function latestActivity(msgs) {
  const items = (Array.isArray(msgs) ? msgs : []).filter(m => m && m.type === 'assistant')
    .sort((a, b) => Number(b.time?.created || 0) - Number(a.time?.created || 0));
  for (const m of items) {
    const tools = (m.content || []).filter(p => p.type === 'tool');
    if (tools.length) {
      const last = tools[tools.length - 1];
      return { sig: last.id || (last.name + ':' + (m.time?.created || '')), label: toolLabel(last) };
    }
  }
  return null;
}
// ---------- Question-form: agent ka poocha sawal awaaz se jawab pane ke liye ----------
const seenFormIds = new Set();
async function pendingForms(sid) {
  try {
    const r = await api('get', `/api/session/${sid}/form`);
    return Array.isArray(r) ? r : [];
  } catch { return []; }
}
function formToQuestion(form) {
  return {
    type: 'question',
    formId: form.id,
    title: form.title || 'Sawal',
    fields: (form.fields || []).map(f => ({
      key: f.key,
      title: f.title || '',
      description: f.description || '',
      options: (f.options || []).map(o => (o.label || o.value || '')).filter(Boolean),
    })),
  };
}
async function checkForms(sid) {
  const forms = await pendingForms(sid);
  for (const f of forms) {
    if (!seenFormIds.has(f.id)) {
      seenFormIds.add(f.id);
      broadcast(formToQuestion(f));
    }
  }
  return forms;
}

function turnDone(msgs, promptAt) {
  const items = Array.isArray(msgs) ? msgs : [];
  let lastAssistantTime = 0;
  for (const m of items) {
    if (!m || m.type !== 'assistant') continue;
    const t = Number(m.time?.created || 0);
    if (t < promptAt - 2000) continue;
    lastAssistantTime = Math.max(lastAssistantTime, t);
    if (m.error) return true;
    const hasText = (m.content || []).some(p => p.type === 'text' && p.text);
    if (hasText && m.finish && m.finish !== 'tool-calls') return true;
  }
  // idle-sandesh assistant ke baad aaya to turn khatm
  return items.some(m => m && m.type === 'idle' && Number(m.time?.created || 0) > lastAssistantTime && lastAssistantTime > 0);
}

// Streaming ke liye: assistant ka abhi tak ka text (sabse naye assistant message ka)
function assistantTextSoFar(msgs, promptAt = 0) {
  const items = (Array.isArray(msgs) ? msgs : []).filter(m => m && m.type === 'assistant' && Number(m.time?.created || 0) >= promptAt - 2000)
    .sort((a, b) => Number(b.time?.created || 0) - Number(a.time?.created || 0));
  for (const m of items) {
    const chunks = [];
    for (const box of [m.content, m.parts]) {
      if (Array.isArray(box)) for (const p of box) if (p.type === 'text' && p.text) chunks.push(p.text);
    }
    const t = chunks.join(' ').trim();
    if (t) return { id: m.id, text: t };
  }
  return null;
}
// Adhoore code-fence ko roko, poore fence ki jagah placeholder lagao (streaming ke liye saaf text)
function cleanPartial(text) {
  let t = String(text || '');
  const fenceStart = t.indexOf('```');
  if (fenceStart >= 0 && (t.match(/```/g) || []).length % 2 === 1) t = t.slice(0, fenceStart); // fence band nahi hua — rok do
  t = t.replace(/```[\s\S]*?```/g, ' [code screen par likh diya hai] ');
  return t;
}
function completeSentences(text) {
  const out = [];
  let idx = 0;
  const re = /[^.!?।\n]+[.!?।]+[\s]*/g;
  let m;
  while ((m = re.exec(text)) !== null) { if (m[0].trim()) out.push(m[0].trim()); idx = m.index + m[0].length; }
  return { sentences: out, rest: text.slice(idx) };
}

async function askAgent(userText) {
  const sid = await ensureSession();
  const prompt = userText + '\n\n[Voice baat-cheet hai, naam "Arya" hai: jawab Hinglish (Roman) me poori baat saaf-saaf samjha kar do — sirf chhota saar nahi, bada jawab bhi bolna hai; '
    + 'kaam/subagent ka natija hamesha detail me batao ki kya hua; code-block ki jagah batao ki code screen par likh diya hai.]';
  busy = true;
  broadcast({ type: 'progress', text: 'kaam shuru kar diya hai' });
  const promptAt = Date.now();
  await api('post', `/api/session/${sid}/prompt`, { text: prompt }, 300000);
  // Poll: progress batao + bane hue sentences turant browser ko bhejo (streaming awaaz)
  let lastSig = '';
  let msgs = null;
  let streamMsgId = null;
  let streamedClean = '';
  const deadline = Date.now() + 25 * 60 * 1000;
  while (Date.now() < deadline) {
    await new Promise(r => setTimeout(r, 1300));
    msgs = await api('get', `/api/session/${sid}/message?limit=30`).catch(() => msgs);
    const act = latestActivity(msgs);
    if (act && act.sig !== lastSig) {
      lastSig = act.sig;
      lastActivity = act.label;
      lastActivityAt = Date.now();
      broadcast({ type: 'progress', text: act.label });
    }
    // Streaming sentences: naya bana hua hissa -> sentence poora hote hi awaaz bana kar bhejo
    const cur = assistantTextSoFar(msgs, promptAt);
    if (cur && sseClients.size > 0) {
      if (cur.id !== streamMsgId) { streamMsgId = cur.id; streamedClean = ''; }
      const cleaned = cleanPartial(cur.text);
      if (cleaned.startsWith(streamedClean) && cleaned.length > streamedClean.length) {
        const delta = cleaned.slice(streamedClean.length);
        const { sentences } = completeSentences(delta);
        if (sentences.length) {
          let consumed = streamedClean.length;
          for (const s of sentences) {
            const spokenS = spokenSummary(s);
            if (!spokenS) continue;
            const one = await speakMp3Chunks(spokenS).catch(() => ({ audios: [], chunks: [] }));
            if (one.audios[0]) {
              broadcast({ type: 'sentence', text: spokenS, audioBase64: one.audios[0] });
              consumed += s.length + 1;
            }
          }
          // wapas loop me consumed aage badhao (jo bheja wahi maano)
          streamedClean = cleaned.slice(0, Math.max(streamedClean.length, consumed));
        }
      } else if (!cleaned.startsWith(streamedClean)) {
        streamedClean = '';
      }
    }
    await checkForms(sid).catch(() => {});
    if (turnDone(msgs, promptAt)) break;
  }
  let reply = extractReply(msgs, userText);
  if (!reply) {
    await new Promise(r => setTimeout(r, 3000));
    msgs = await api('get', `/api/session/${sid}/message?limit=30`).catch(() => msgs);
    reply = extractReply(msgs, userText);
  }
  busy = false;
  markSpokenBaseline(msgs); // is turn ka jawab watcher dobara nahi bolega
  lastActivity = reply ? 'jawab de diya' : 'jawab nahi mila';
  lastActivityAt = Date.now();
  if (!reply) {
    const items = Array.isArray(msgs) ? msgs : [];
    const lastAssistant = [...items].reverse().find(m => m && m.type === 'assistant');
    if (lastAssistant && lastAssistant.error) {
      const msg = 'Agent kaam karte-karte ruk gaya (model error aa gaya tha). Dobara bol dijiye, main kaam aage badhaungi.';
      return { reply: msg, remainder: msg };
    }
  }
  // Jo hissa streaming me nahi gaya, woh final audios me jayega (client append karega)
  const fullSpoken = spokenSummary(reply);
  const already = streamedClean ? spokenSummary(streamedClean) : '';
  const remainder = already && fullSpoken.startsWith(already.slice(0, 80)) ? fullSpoken.slice(already.length).trim() : fullSpoken;
  lastActivity = reply ? 'jawab de diya' : lastActivity;
  return { reply, remainder };
}

// ---------- Background watcher: subagent/background natija aane par khud bol kar batao ----------
const spokenMsgIds = new Set();
let lastSeenAssistantTime = 0;
let watcherInitDone = false;
function markSpokenBaseline(msgs) {
  for (const m of (Array.isArray(msgs) ? msgs : [])) {
    if (m && m.type === 'assistant') {
      spokenMsgIds.add(m.id);
      lastSeenAssistantTime = Math.max(lastSeenAssistantTime, Number(m.time?.created || 0));
    }
  }
  watcherInitDone = true;
}
async function watcherTick() {
  if (!sessionId || busy) return;
  let msgs = null;
  try { msgs = await api('get', `/api/session/${sessionId}/message?limit=15`); } catch { return; }
  if (!Array.isArray(msgs)) return;
  if (!watcherInitDone) { markSpokenBaseline(msgs); return; }
  const fresh = msgs.filter(m => m && m.type === 'assistant' && Number(m.time?.created || 0) > lastSeenAssistantTime && !spokenMsgIds.has(m.id))
    .sort((a, b) => Number(a.time?.created || 0) - Number(b.time?.created || 0));
  for (const m of fresh) {
    const text = extractReply([m], '');
    spokenMsgIds.add(m.id);
    lastSeenAssistantTime = Math.max(lastSeenAssistantTime, Number(m.time?.created || 0));
    if (!text || !sseClients.size) continue; // client nahi to boli hui baat bhi nahi (dobara nahi sunayega)
    const spoken = spokenSummary(text);
    for (const chunk of splitForSpeech(spoken)) {
      const one = await speakMp3Chunks(chunk).catch(() => ({ audios: [] }));
      if (one.audios[0]) broadcast({ type: 'sentence', text: chunk, audioBase64: one.audios[0], background: true });
    }
    broadcast({ type: 'bgnotice', text: 'Background kaam ka natija upar bola hai.' });
  }
}
setInterval(() => { watcherTick().catch(() => {}); }, 5000);

// Ek samay par ek hi baat (queue) — do prompt takrane se agent ka jawab kharab nahi hoga
let chatChain = Promise.resolve();
function enqueueChat(text) {
  const run = chatChain.then(() => askAgent(text));
  chatChain = run.catch(() => {});
  return run;
}

// ---------- TTS (s3-pro-free, $0) ----------
// Lambe jawab ke tukde-tukde awaaz — client tukde kram se bajayega (barge-in beech me rok sakta hai)
async function speakMp3Chunks(spoken) {
  if (!KEY || !spoken) return { audios: [], chunks: [] };
  const chunks = splitForSpeech(spoken);
  const audios = await Promise.all(chunks.map(async (chunk) => {
    try {
      const resp = await fetch('https://api.cheaperinference.com/v1/audio/speech', {
        method: 'POST',
        headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 's3-pro-free', input: chunk, response_format: 'mp3' }),
      });
      if (!resp.ok) return null;
      const buf = Buffer.from(await resp.arrayBuffer());
      return buf.length > 1000 ? buf.toString('base64') : null;
    } catch { return null; }
  }));
  const ok = chunks.map((c, i) => ({ c, a: audios[i] })).filter(x => x.a);
  return { audios: ok.map(x => x.a), chunks: ok.map(x => x.c) };
}

// ---------- HTTP server ----------
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  try {
    if (req.method === 'GET' && url.pathname === '/api/health') {
      return json(res, 200, { ok: true, name: 'Arya', agent: AGENT, sessionId, hasKey: Boolean(KEY) });
    }
    if (req.method === 'GET' && url.pathname === '/api/status') {
      return json(res, 200, { busy, lastActivity, lastActivityAt, sessionId, agent: AGENT });
    }
    if (req.method === 'POST' && url.pathname === '/api/answer') {
      // Awaaz se aaya jawab chal rahe question-form ko bhejo (agent aage badhega)
      const body = JSON.parse(await readBody(req) || '{}');
      const text = String(body.text || '').trim();
      if (!text || !sessionId) return json(res, 400, { error: 'text/session nahi mila' });
      const forms = await pendingForms(sessionId);
      if (!forms.length) return json(res, 404, { error: 'koi sawal-form pending nahi hai' });
      const form = forms[0];
      const field = (form.fields || [])[0] || {};
      const normW = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
      const tw = new Set(normW(text));
      let chosen = text;
      let best = 0;
      for (const o of (field.options || [])) {
        const ow = normW(o.label || o.value || '');
        if (!ow.length) continue;
        const score = ow.filter(w => tw.has(w)).length / ow.length;
        if (score > best) { best = score; chosen = o.value || o.label; }
      }
      await api('post', `/api/session/${sessionId}/form/${form.id}/reply`, { answer: { [field.key || 'q0']: chosen } });
      seenFormIds.delete(form.id);
      return json(res, 200, { ok: true, chosen });
    }
    if (req.method === 'GET' && url.pathname === '/api/events') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
      res.write(`data: ${JSON.stringify({ type: 'hello', text: lastActivity })}\n\n`);
      // Pehle se pending sawal ho to naye client ko bhi turant bata do
      if (sessionId) pendingForms(sessionId).then(forms => {
        for (const f of forms) { seenFormIds.add(f.id); try { res.write(`data: ${JSON.stringify(formToQuestion(f))}\n\n`); } catch { /* ignore */ } }
      }).catch(() => {});
      sseClients.add(res);
      const beat = setInterval(() => { try { res.write(': heartbeat\n\n'); } catch { /* ignore */ } }, 25000);
      req.on('close', () => { clearInterval(beat); sseClients.delete(res); });
      return;
    }
    if (req.method === 'POST' && url.pathname === '/api/transcribe') {
      // Recording-mode (bina browser-STT wale browseron ke liye): audio base64 -> free transcribe model -> text
      const body = JSON.parse(await readBody(req) || '{}');
      if (!body.audioBase64 || !KEY) return json(res, 400, { error: 'audio/key nahi mila' });
      const buf = Buffer.from(String(body.audioBase64), 'base64');
      const mime = String(body.mime || 'audio/webm');
      const ext = mime.includes('wav') ? 'wav' : mime.includes('mpeg') ? 'mp3' : mime.includes('mp4') ? 'm4a' : 'webm';
      const form = new FormData();
      form.append('model', 'transcribe-2-pro');
      form.append('file', new Blob([buf], { type: mime }), 'segment.' + ext);
      form.append('response_format', 'json');
      const up = await fetch('https://api.cheaperinference.com/v1/audio/transcriptions', {
        method: 'POST', headers: { Authorization: `Bearer ${KEY}` }, body: form,
      });
      if (!up.ok) return json(res, 502, { error: 'transcription fail HTTP ' + up.status });
      const j = await up.json();
      const text = String(j.text || '').replace(/<\|speaker:\d+\|>/g, '').trim();
      return json(res, 200, { text });
    }
    if (req.method === 'POST' && url.pathname === '/api/interrupt') {
      // User ne beech me "band karo" bola — chal raha agent kaam foran roko
      if (sessionId) await api('post', `/api/session/${sessionId}/interrupt`, {}).catch(() => {});
      busy = false;
      broadcast({ type: 'progress', text: 'kaam rok diya hai' });
      return json(res, 200, { ok: true });
    }
    if (req.method === 'POST' && url.pathname === '/api/chat') {
      const body = JSON.parse(await readBody(req) || '{}');
      const text = String(body.text || '').trim();
      if (!text) return json(res, 400, { error: 'text khaali hai' });
      const { reply, remainder } = await enqueueChat(text);
      const spoken = spokenSummary(reply || 'Jawab nahi mila. Dobara bol dijiye.');
      const rest = remainder && remainder.trim() ? remainder : spoken;
      const { audios, chunks } = await speakMp3Chunks(rest).catch(() => ({ audios: [], chunks: [] }));
      return json(res, 200, { reply: reply || spoken, spoken, spokenChunks: chunks, audios, audioBase64: audios[0] || null });
    }
    if (req.method === 'GET') {
      const rel = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
      const file = resolve(PUBLIC_DIR, rel);
      if (!file.startsWith(resolve(PUBLIC_DIR)) || !existsSync(file) || statSync(file).isDirectory()) {
        return json(res, 404, { error: 'nahi mila' });
      }
      res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' });
      return res.end(readFileSync(file));
    }
    return json(res, 404, { error: 'nahi mila' });
  } catch (e) {
    return json(res, 500, { error: String(e.message || e).slice(0, 400) });
  }
});
server.requestTimeout = 0; // lambe agent kaam (subagents) ke liye connection band mat karo
server.headersTimeout = 300000;

function readBody(req) {
  return new Promise((resolveBody, reject) => {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => resolveBody(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}
function json(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

server.listen(PORT, '127.0.0.1', () => {
  console.log(`\n🪔 Arya chal raha hai:  http://127.0.0.1:${PORT}`);
  console.log(`   Browser me kholo, mic ki ijazat do, phir bolo: "Hello Arya"`);
  console.log(`   Agent: ${AGENT} | Key: ${KEY ? 'mil gayi' : 'NAHI MILI (CHEAPERINFERENCE_API_KEY set karo — awaaz nahi aayegi)'}\n`);
});

// CareBridge ASL — zero-dependency server.
// Serves the app and proxies Sign-Speak API calls so the key never ships in page code.
// Key sources, in order: per-request "x-user-api-key" header (pasted in UI, never stored),
// then SIGN_SPEAK_API_KEY env var. With no key, /api/* returns demo responses so the
// full flow works offline for judges. No key is ever logged.
//
// Upstream shapes verified live against api.sign-speak.com/v1 on 2026-12-27:
//   POST /sign/translations   {model:"iris.5.glance", input:{data,mime_type}|{url}|{file_id}}
//                             -> 202 job; GET /sign/translations/{id} -> {status,text,segments}
//   POST /sign/generations    {model:"slg.3.md", input:{text}} -> 202 job;
//                             GET /sign/generations/{id} -> {status,output:{url,file_id,mime_type}}
//   POST /audio/transcriptions{model:"asr.1", input:{data,mime_type}} -> 202 job -> {status,text,segments}
//   POST /audio/speech        {model:"tts.1", input:"text"} -> 200 audio/mpeg (binary, synchronous)
//   POST /realtime/client_secrets {expires_after_seconds, session:{slr:{model}}}
//                             -> 201 {client_secret, ice_servers, id, session}
//   POST /realtime/calls      Bearer <client_secret>, Content-Type application/sdp, body = SDP offer
// The browser-facing /api/* layer below translates friendly fields to these shapes.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 4173;
const API_BASE = (process.env.SIGN_SPEAK_API_BASE || 'https://api.sign-speak.com/v1').replace(/\/$/, '');
const PUBLIC = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png' };
const MODELS = ['iris.5.glimpse', 'iris.5.glance', 'iris.5.view', 'iris.5.gaze'];
const JOB_PATHS = ['/sign/translations/', '/sign/generations/', '/audio/transcriptions/'];

const ROUTES = {
  'sign-translations': '/sign/translations',
  'sign-generations': '/sign/generations',
  'audio-transcriptions': '/audio/transcriptions',
  'audio-speech': '/audio/speech',
  'realtime-calls': '/realtime/client_secrets',
};

const DEMO = {
  'sign-translations': (b) => ({ demo: true, status: 'completed', model: b.model || 'iris.5.glance',
    text: b.demo_text || 'I have had chest tightness since this morning, and it hurts when I breathe deeply.',
    segments: [{ start: 0, end: 4.2, text: 'I have had chest tightness since this morning,' },
               { start: 4.2, end: 7.8, text: 'and it hurts when I breathe deeply.' }] }),
  'sign-generations': (b) => ({ demo: true, status: 'completed', text: b.text || '', output: null,
    note: 'Demo mode: avatar is rendered locally. With an API key output.url is the Sign-Speak avatar video.' }),
  'audio-transcriptions': (b) => ({ demo: true, status: 'completed',
    text: b.demo_text || 'We will run an ECG and blood tests now. Please tell me if the pain gets worse.' }),
  'audio-speech': (b) => ({ demo: true, status: 'completed', text: b.text || '', note: 'Demo mode: browser speech synthesis is used.' }),
  'realtime-calls': () => ({ demo: true, status: 'demo-session', note: 'Demo mode: live captions are simulated locally. With an API key a short-lived client secret is minted for a WebRTC session.' }),
};

// Friendly browser body -> exact upstream body. Returns null when required input is missing.
function buildUpstream(route, b) {
  b = b || {};
  switch (route) {
    case 'sign-translations': {
      const model = MODELS.includes(b.model) ? b.model : 'iris.5.glance';
      if (b.video_data) return { model, input: { data: b.video_data, mime_type: b.mime_type || 'video/webm' } };
      if (b.video_url) return { model, input: { url: b.video_url } };
      if (b.file_id) return { model, input: { file_id: b.file_id } };
      return null;
    }
    case 'sign-generations': {
      if (!b.text) return null;
      const body = { model: b.model && String(b.model).startsWith('slg.') ? b.model : 'slg.3.md', input: { text: b.text } };
      if (b.avatar) body.avatar = b.avatar;
      if (b.size) body.size = b.size;
      return body;
    }
    case 'audio-transcriptions': {
      if (!b.audio_data) return null;
      return { model: 'asr.1', input: { data: b.audio_data, mime_type: b.mime_type || 'audio/webm' } };
    }
    case 'audio-speech': {
      if (!b.text) return null;
      const body = { model: 'tts.1', input: b.text };
      if (b.voice) body.voice = b.voice;
      return body;
    }
    case 'realtime-calls': {
      const model = MODELS.includes(b.model) ? b.model : 'iris.5.glance';
      return { expires_after_seconds: 600, session: { slr: { model } } };
    }
    default: return null;
  }
}

// The avatar video address is output.url upstream (there is no video_url field).
function normalize(data) {
  if (data && typeof data === 'object' && data.output && data.output.url && !data.video_url) {
    data.video_url = data.output.url;
  }
  return data;
}

function send(res, code, body, type = 'application/json') {
  const data = type === 'application/json' ? JSON.stringify(body) : body;
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(data);
}

async function proxy(req, res, route, body) {
  const key = req.headers['x-user-api-key'] || process.env.SIGN_SPEAK_API_KEY || '';
  if (!key) return send(res, 200, DEMO[route](body));
  const upstreamBody = buildUpstream(route, body);
  if (!upstreamBody) {
    return send(res, 400, { demo: false, error: { code: 'missing_input',
      message: route === 'sign-translations' ? 'Send video_data (base64) + mime_type, video_url, or file_id.'
        : route === 'audio-transcriptions' ? 'Send audio_data (base64) + mime_type.'
        : 'Send text.' } });
  }
  try {
    const upstream = await fetch(API_BASE + ROUTES[route], {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(upstreamBody),
    });
    const ct = upstream.headers.get('content-type') || '';
    if (route === 'audio-speech' && upstream.ok && ct.includes('audio')) {
      const buf = Buffer.from(await upstream.arrayBuffer());
      return send(res, 200, { demo: false, status: 'completed', mime_type: ct.split(';')[0],
        audio_base64: buf.toString('base64') });
    }
    const text = await upstream.text();
    let parsed; try { parsed = JSON.parse(text); } catch { parsed = { raw: text.slice(0, 2000) }; }
    if (route === 'realtime-calls' && upstream.ok) {
      parsed = { ...parsed, calls_url: API_BASE + '/realtime/calls' };
    }
    return send(res, upstream.status, normalize({ demo: false, ...parsed }));
  } catch (e) {
    return send(res, 502, { error: 'upstream_unreachable', message: String(e.message || e) });
  }
}

async function pollJob(req, res, url) {
  const key = req.headers['x-user-api-key'] || process.env.SIGN_SPEAK_API_KEY || '';
  const jobPath = url.searchParams.get('path') || '';
  if (!JOB_PATHS.some(p => jobPath.startsWith(p)) || !/^\/[a-z0-9/_-]+$/i.test(jobPath)) {
    return send(res, 400, { error: 'bad_path' });
  }
  if (!key) return send(res, 200, { demo: true, status: 'completed' });
  try {
    const upstream = await fetch(API_BASE + jobPath, { headers: { 'Authorization': `Bearer ${key}` } });
    const text = await upstream.text();
    let parsed; try { parsed = JSON.parse(text); } catch { parsed = { raw: text.slice(0, 2000) }; }
    return send(res, upstream.status, normalize({ demo: false, ...parsed }));
  } catch (e) { return send(res, 502, { error: 'upstream_unreachable', message: String(e.message || e) }); }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/health') {
    return send(res, 200, { ok: true, app: 'carebridge-asl', demo: !(process.env.SIGN_SPEAK_API_KEY),
      endpoints: ['/sign/translations', '/sign/generations', '/audio/transcriptions', '/audio/speech', '/realtime/calls'],
      models: MODELS });
  }
  if (url.pathname === '/api/jobs' && req.method === 'GET') return pollJob(req, res, url);
  const m = url.pathname.match(/^\/api\/([a-z-]+)$/);
  if (m && ROUTES[m[1]] && req.method === 'POST') {
    let raw = ''; req.on('data', c => { raw += c; if (raw.length > 25e6) req.destroy(); });
    req.on('end', () => { let body = {}; try { body = JSON.parse(raw || '{}'); } catch {} proxy(req, res, m[1], body); });
    return;
  }
  const rel = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  const file = path.join(PUBLIC, rel);
  if (!file.startsWith(PUBLIC) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    return send(res, 404, { error: 'not_found' });
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

if (require.main === module) server.listen(PORT, () => console.log(`CareBridge ASL at http://localhost:${PORT} (demo=${!process.env.SIGN_SPEAK_API_KEY})`));
module.exports = { server, ROUTES, DEMO, buildUpstream, normalize };

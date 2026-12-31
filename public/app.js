'use strict';
/* CareBridge ASL — two-way clinic communication.
   Patient signs -> IRIS 5 text + spoken voice. Staff speak/type -> signing avatar + captions.
   No API key = full demo mode (simulated recognition, locally drawn avatar, browser TTS).
   With a key, calls go through the local server proxy to Sign-Speak /v1 endpoints. */
const $ = s => document.querySelector(s);
const state = { log: [], pain: null, signing: false, stream: null, demoTimer: null };

const EMERGENCY = ['I need help now', 'I cannot breathe', 'Severe chest pain', 'I am allergic to penicillin', 'Call an interpreter, please'];
const PATIENT_PHRASES = [
  ['Chest tightness', 'I have chest tightness since this morning.', 'heart'],
  ['Fever', 'I have had a fever for two days.', 'temp'],
  ['Stomach pain', 'My stomach hurts after eating.', 'stomach'],
  ['Dizzy', 'I feel dizzy when I stand up.', 'head'],
  ['Need refill', 'I need a refill of my blood-pressure medicine.', 'meds'],
  ['Allergy', 'I am allergic to penicillin.', 'allergy'],
  ['Insurance card', 'Here is my insurance card. I am Deaf — please face me when you speak.', 'check-in'],
  ['Where do I wait?', 'Where should I wait? Please flash the light or wave when it is my turn.', 'check-in'],
  ['Interpreter', 'I would like a qualified ASL interpreter for this visit.', 'access'],
];
const STAFF_PHRASES = [
  'Please sit here. The doctor will see you in ten minutes.',
  'We need a blood test and an ECG first.',
  'Take this medicine twice a day, with food.',
  'Come back in one week, or sooner if it gets worse.',
  'Does this hurt? Show me where.',
  'Your results are normal. No surgery is needed.',
];
const DEMO_SIGNS = [
  'I have had chest tightness since this morning, and it hurts when I breathe deeply.',
  'The pain started after breakfast. It is about a six out of ten.',
  'I take blood-pressure medicine every morning. No other medicine.',
];

function apiKey() { return $('#apiKey').value.trim(); }
function setMode() {
  const live = !!apiKey();
  $('#modeBadge').textContent = live ? 'Live · Sign-Speak API' : 'Demo mode';
  $('#modeBadge').classList.toggle('live', live);
}
async function api(route, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (apiKey()) headers['x-user-api-key'] = apiKey();
  const r = await fetch('/api/' + route, { method: 'POST', headers, body: JSON.stringify(body) });
  let data = await r.json().catch(() => ({}));
  // Background jobs: 202 {id,status:queued} -> poll GET /api/jobs until
  // completed/failed (verified live 2026-12-27; translations can take ~1 min).
  const jobPath = { 'sign-translations': '/sign/translations/', 'sign-generations': '/sign/generations/',
    'audio-transcriptions': '/audio/transcriptions/' }[route];
  let guard = 0;
  while (jobPath && data.id && ['queued', 'in_progress'].includes(data.status) && guard++ < 60) {
    await new Promise(res => setTimeout(res, 2000));
    const p = await fetch('/api/jobs?path=' + encodeURIComponent(jobPath + data.id), { headers });
    data = await p.json().catch(() => data);
  }
  return data;
}
function pickText(d, fallback) {
  if (d && d.status === 'failed') return fallback;
  return (d && d.text) ||
    (d && Array.isArray(d.segments) ? d.segments.map(s => s.text).filter(Boolean).join(' ') : '') || fallback;
}
function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = reject; r.readAsDataURL(blob);
  });
}
function speak(text) {
  if (!$('#voiceOut').checked || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.95;
  speechSynthesis.speak(u);
}
function addLog(who, text) {
  const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  state.log.push({ who, text, t });
  const li = document.createElement('li');
  li.innerHTML = `<span class="who ${who}">${who === 'patient' ? '🧏 Patient' : who === 'staff' ? '🩺 Staff' : 'ℹ'}</span> `;
  li.append(document.createTextNode(text));
  const time = document.createElement('time'); time.textContent = t; li.append(time);
  $('#log').append(li); $('#log').scrollTop = $('#log').scrollHeight;
}

/* ---------- Patient: sign -> text + voice ---------- */
async function patientSays(text, source) {
  $('#liveCaption').textContent = text;
  addLog('patient', text + (source ? `  (${source})` : ''));
  if (!$('#voiceOut').checked) return;
  if (apiKey()) {
    try {
      const d = await api('audio-speech', { text });
      if (d.audio_base64) { await new Audio(`data:${d.mime_type || 'audio/mpeg'};base64,${d.audio_base64}`).play(); return; }
    } catch {}
  }
  speak(text); // demo mode / live fallback: browser TTS
}
async function recognize(demoText, videoBlob) {
  $('#liveCaption').textContent = 'Recognizing with ' + $('#modelSel').value + '…';
  let body = { model: $('#modelSel').value, demo_text: demoText };
  if (apiKey() && videoBlob && videoBlob.size) {
    body = { model: $('#modelSel').value, video_data: await blobToBase64(videoBlob),
      mime_type: (videoBlob.type || 'video/webm').split(';')[0] };
  } else if (apiKey()) {
    addLog('system', 'Live mode needs the camera recording to recognize — turn the camera on and sign, or use a phrase card.');
    $('#liveCaption').textContent = ''; return;
  }
  const d = await api('sign-translations', body);
  if (d.error) { addLog('system', 'IRIS 5 error: ' + (d.error.message || d.error.code || 'unknown')); $('#liveCaption').textContent = ''; return; }
  const text = pickText(d, '');
  if (!text) { addLog('system', 'IRIS 5 heard no clear signing in that clip — face the camera, upper body in frame, and try again.'); $('#liveCaption').textContent = ''; return; }
  await patientSays(text, d.demo ? 'demo recognition' : 'IRIS 5');
}
$('#camBtn').onclick = async () => {
  try {
    state.stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    $('#cam').srcObject = state.stream;
    $('#camPlaceholder').style.display = 'none';
    $('#signBtn').disabled = false; $('#camBtn').textContent = '📷 Camera on';
    addLog('system', 'Camera on. Video is used for recognition only and is not stored by this app.');
  } catch { addLog('system', 'Camera unavailable or denied — phrase cards still work fully.'); }
};
let recorder = null, recChunks = [], rtc = null;
async function startRealtime() {
  // Mint a short-lived client secret via our server, then open WebRTC directly:
  // POST the SDP offer to calls_url as application/sdp with the secret as Bearer.
  try {
    const mint = await api('realtime-calls', { model: $('#modelSel').value });
    const secret = mint.client_secret?.value || mint.client_secret;
    if (!secret || !mint.calls_url || !state.stream) return;
    rtc = new RTCPeerConnection({ iceServers: mint.ice_servers || [] });
    state.stream.getVideoTracks().forEach(t => rtc.addTrack(t, state.stream));
    const dc = rtc.createDataChannel('captions');
    dc.onmessage = (e) => {
      try {
        const m = JSON.parse(e.data);
        const t = m.text || m.transcript || m.caption || m.segment?.text;
        if (t) $('#liveCaption').textContent = t + ' …';
      } catch {}
    };
    const offer = await rtc.createOffer();
    await rtc.setLocalDescription(offer);
    const r = await fetch(mint.calls_url, { method: 'POST',
      headers: { 'Authorization': 'Bearer ' + secret, 'Content-Type': 'application/sdp' },
      body: offer.sdp });
    if (r.ok) await rtc.setRemoteDescription({ type: 'answer', sdp: await r.text() });
  } catch { /* interim captions are best-effort; REST translation on stop still runs */ }
}
$('#signBtn').onclick = async () => {
  if (!state.signing) {
    state.signing = true; $('#signBtn').textContent = '■ Stop & translate';
    $('#liveCaption').textContent = 'Signing… (live captions)';
    recChunks = [];
    if (state.stream && window.MediaRecorder) {
      try {
        recorder = new MediaRecorder(state.stream);
        recorder.ondataavailable = e => { if (e.data.size) recChunks.push(e.data); };
        recorder.start();
      } catch { recorder = null; }
    }
    if (apiKey()) startRealtime();
    else {
      let i = 0; const words = DEMO_SIGNS[0].split(' ');
      state.demoTimer = setInterval(() => { // interim captions, like IRIS continuous recognition
        $('#liveCaption').textContent = words.slice(0, ++i).join(' ') + ' …';
        if (i >= words.length) clearInterval(state.demoTimer);
      }, 260);
    }
  } else {
    state.signing = false; $('#signBtn').textContent = '● Start signing';
    clearInterval(state.demoTimer);
    if (rtc) { rtc.close(); rtc = null; }
    let blob = null;
    if (recorder && recorder.state !== 'inactive') {
      blob = await new Promise(res => {
        recorder.onstop = () => res(new Blob(recChunks, { type: recorder.mimeType || 'video/webm' }));
        recorder.stop();
      });
      recorder = null;
    }
    await recognize(DEMO_SIGNS[Math.floor(Math.random() * DEMO_SIGNS.length)], blob);
  }
};

/* ---------- Staff: speak/type -> avatar + captions ---------- */
const avatar = { text: '', t0: 0, raf: 0 };
function drawAvatar(now) {
  const c = $('#avatar'), x = c.getContext('2d');
  const t = (now - avatar.t0) / 1000;
  x.fillStyle = '#123b36'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#0b6e63'; x.beginPath(); x.arc(260, 330, 190, Math.PI, 0); x.fill(); // torso
  x.fillStyle = '#f2c9a0'; x.beginPath(); x.arc(260, 120, 52, 0, 7); x.fill();          // head
  x.fillStyle = '#222'; x.beginPath(); x.arc(242, 112, 5, 0, 7); x.arc(278, 112, 5, 0, 7); x.fill();
  x.strokeStyle = '#222'; x.lineWidth = 4; x.beginPath(); x.arc(260, 132, 16, .15 * Math.PI, .85 * Math.PI); x.stroke();
  // Signing hands: two hands moving in sign-space, speed follows message length.
  const speed = avatar.text ? 3.2 : 0.7;
  [[-1, 0], [1, 1.7]].forEach(([side, phase]) => {
    const hx = 260 + side * 95 + Math.sin(t * speed + phase) * 42;
    const hy = 215 + Math.cos(t * speed * 1.3 + phase) * 38;
    x.strokeStyle = '#f2c9a0'; x.lineWidth = 20; x.lineCap = 'round';
    x.beginPath(); x.moveTo(260 + side * 70, 300); x.lineTo(hx, hy); x.stroke();
    x.fillStyle = '#f2c9a0'; x.beginPath(); x.arc(hx, hy, 21, 0, 7); x.fill();
    x.lineWidth = 6; for (let f = -1; f <= 1; f++) { x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx + f * 13, hy - 30); x.stroke(); }
  });
  x.fillStyle = 'rgba(255,255,255,.85)'; x.font = '600 15px system-ui'; x.textAlign = 'center';
  x.fillText(apiKey() ? 'Sign-Speak avatar' : 'Demo avatar — paste API key for Sign-Speak avatar video', 260, 24);
  avatar.raf = requestAnimationFrame(drawAvatar);
}
async function staffSays(text) {
  if (!text.trim()) return;
  $('#avatarCaption').textContent = text;
  avatar.text = text; avatar.t0 = performance.now();
  addLog('staff', text);
  const d = await api('sign-generations', { text });
  const url = d.output?.url || d.video_url;
  if (url) { const v = $('#avatarVideo'); v.src = url; v.hidden = false; $('#avatar').hidden = true; v.play().catch(() => {}); }
}
$('#sendStaff').onclick = () => { staffSays($('#staffText').value); $('#staffText').value = ''; };
$('#staffText').addEventListener('keydown', e => { if (e.key === 'Enter') $('#sendStaff').click(); });
$('#micBtn').onclick = () => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    if (apiKey() && navigator.mediaDevices) { recordStaffAudio(); return; }
    addLog('system', 'Browser speech recognition unavailable — type instead, or paste an API key to use Sign-Speak transcription.');
    $('#staffText').focus(); return;
  }
  const rec = new SR(); rec.lang = 'en-US'; rec.interimResults = true;
  $('#micBtn').textContent = '🔴 Listening…';
  rec.onresult = e => {
    const txt = [...e.results].map(r => r[0].transcript).join('');
    $('#avatarCaption').textContent = txt;
    if (e.results[e.results.length - 1].isFinal) staffSays(txt);
  };
  rec.onend = () => { $('#micBtn').textContent = '🎙 Speak'; };
  rec.onerror = () => { $('#micBtn').textContent = '🎙 Speak'; };
  rec.start();
};


let micRec = null;
async function recordStaffAudio() {
  if (micRec && micRec.state !== 'inactive') { micRec.stop(); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const chunks = [];
    micRec = new MediaRecorder(stream);
    micRec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    micRec.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      $('#micBtn').textContent = '🎙 Speak';
      const blob = new Blob(chunks, { type: micRec.mimeType || 'audio/webm' });
      const d = await api('audio-transcriptions',
        { audio_data: await blobToBase64(blob), mime_type: blob.type.split(';')[0] });
      const text = pickText(d, '');
      if (text) staffSays(text); else addLog('system', 'Transcription heard nothing clear — try again closer to the mic.');
    };
    micRec.start();
    $('#micBtn').textContent = '🔴 Listening… tap to stop';
  } catch { addLog('system', 'Microphone unavailable or denied — type instead.'); }
}

/* ---------- Cards, emergency, pain, teach-back ---------- */
EMERGENCY.forEach(t => {
  const b = document.createElement('button'); b.className = 'emg'; b.textContent = t;
  b.onclick = () => { $('#alertText').textContent = t; $('#alertOverlay').hidden = false; speak(t); addLog('patient', '🚨 ' + t); };
  $('#emergencyRow').append(b);
});
$('#alertClose').onclick = () => { $('#alertOverlay').hidden = true; };
PATIENT_PHRASES.forEach(([title, text, tag]) => {
  const b = document.createElement('button'); b.className = 'card';
  b.innerHTML = `<b></b><span></span>`; b.querySelector('b').textContent = title; b.querySelector('span').textContent = tag + ' · offline card';
  b.onclick = () => patientSays(text, 'phrase card');
  $('#phraseGrid').append(b);
});
STAFF_PHRASES.forEach(t => {
  const b = document.createElement('button'); b.className = 'card'; b.textContent = t;
  b.onclick = () => staffSays(t); $('#staffGrid').append(b);
});
for (let i = 0; i <= 10; i++) {
  const b = document.createElement('button'); b.className = 'pain-btn'; b.textContent = i;
  b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false'); b.setAttribute('aria-label', 'Pain ' + i);
  b.onclick = () => {
    state.pain = i;
    document.querySelectorAll('.pain-btn').forEach(x => x.setAttribute('aria-checked', x === b ? 'true' : 'false'));
    $('#painLabel').textContent = i === 0 ? 'No pain' : i <= 3 ? 'Mild' : i <= 6 ? 'Moderate' : i <= 8 ? 'Severe' : 'Worst possible';
    patientSays(`My pain is ${i} out of 10.`, 'pain scale');
  };
  $('#painRow').append(b);
}
document.querySelectorAll('[data-teach]').forEach(b => b.onclick = () => {
  const map = { understood: 'I understand. Thank you.', repeat: 'Please repeat that more slowly.', question: 'I have a question about the medicine.' };
  patientSays(map[b.dataset.teach], 'teach-back');
  $('#teachQ').textContent = b.dataset.teach === 'understood'
    ? '✅ Understanding confirmed by the patient — logged in the transcript.'
    : '↩ Not confirmed yet — re-explain, then ask again. Never chart “understood” without this.';
});

/* ---------- Summary, wipe, settings ---------- */
$('#summaryBtn').onclick = () => {
  const s = $('#summary'); s.hidden = false;
  const items = state.log.filter(l => l.who !== 'system')
    .map(l => `<li><b>${l.who === 'patient' ? 'You said' : 'Staff said'}:</b> ${l.text.replace(/</g, '&lt;')}</li>`).join('');
  s.innerHTML = `<h3>🧾 Take-home summary — ${new Date().toLocaleDateString()}</h3>
    ${state.pain !== null ? `<p><b>Pain reported:</b> ${state.pain}/10</p>` : ''}
    <ul>${items || '<li>No conversation yet.</li>'}</ul>
    <p><b>Remember:</b> follow staff instructions above; return sooner if symptoms worsen.
    This summary was made on this device — nothing was uploaded.</p>`;
  s.scrollIntoView({ behavior: 'smooth' });
};
$('#printBtn').onclick = () => { if ($('#summary').hidden) $('#summaryBtn').click(); setTimeout(() => window.print(), 150); };
$('#wipeBtn').onclick = () => {
  state.log = []; state.pain = null; $('#log').innerHTML = ''; $('#summary').hidden = true;
  $('#liveCaption').textContent = ''; $('#avatarCaption').textContent = 'Captions always on — the patient never has to guess.';
  if (state.stream) state.stream.getTracks().forEach(t => t.stop());
  $('#camPlaceholder').style.display = ''; $('#signBtn').disabled = true;
  addLog('system', 'Visit ended. Transcript wiped from this device.');
};
$('#apiKey').addEventListener('input', setMode);
$('#bigText').onchange = e => document.body.classList.toggle('big', e.target.checked);
$('#contrast').onchange = e => document.body.classList.toggle('contrast', e.target.checked);

/* ---------- Guided 90-second demo (also the video script) ---------- */
const wait = ms => new Promise(r => setTimeout(r, ms));
$('#tourBtn').onclick = async () => {
  $('#tourBtn').disabled = true;
  addLog('system', 'Guided demo: a Deaf patient arrives with chest tightness. No interpreter is available yet.');
  await wait(1400); await patientSays('Hello, I am Deaf. Here is my insurance card. Please face me when you speak.', 'phrase card');
  await wait(2200); await staffSays('Welcome. Please sit here. What brings you in today?');
  await wait(2400); $('#signBtn').disabled = false; $('#signBtn').click();
  await wait(3600); $('#signBtn').click();               // stop -> IRIS 5 translation + voice
  await wait(2600); document.querySelectorAll('.pain-btn')[6].click();
  await wait(2200); await staffSays('We need an ECG and blood tests now. Are you allergic to any medicine?');
  await wait(2600); await patientSays('I am allergic to penicillin.', 'phrase card');
  await wait(2200); await staffSays('Thank you — noted. Take this medicine twice a day, with food. Come back in one week.');
  await wait(2600); document.querySelector('[data-teach="understood"]').click();
  await wait(1800); $('#summaryBtn').click();
  addLog('system', 'Demo complete: sign→voice, speech→signing avatar+captions, allergy + pain captured, teach-back confirmed, take-home summary printed.');
  $('#tourBtn').disabled = false;
};

addLog('system', 'Ready. Demo mode needs no key and makes no network calls to Sign-Speak. Paste a key in Settings for live IRIS 5.');
avatar.t0 = performance.now(); drawAvatar(performance.now());

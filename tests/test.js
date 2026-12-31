// Local tests: demo mode only — never calls the real Sign-Speak API.
const assert = require('assert');
const { server, ROUTES, buildUpstream, normalize } = require('../server.js');
(async () => {
  await new Promise(r => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = async (p, body) => (await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json();

  const health = await (await fetch(base + '/api/health')).json();
  assert(health.ok && health.demo === true, 'health + demo mode');
  assert.deepStrictEqual(Object.keys(ROUTES).length, 5, 'five Sign-Speak endpoints wired');

  const sign = await post('/api/sign-translations', { model: 'iris.5.glance', demo_text: 'I need help.' });
  assert(sign.demo && sign.text === 'I need help.' && sign.segments.length, 'sign->text demo');

  const gen = await post('/api/sign-generations', { text: 'Take this twice a day.' });
  assert(gen.demo && gen.text.includes('twice'), 'text->avatar demo');

  const tr = await post('/api/audio-transcriptions', { demo_text: 'ECG now.' });
  assert(tr.text === 'ECG now.', 'speech->text demo');

  const sp = await post('/api/audio-speech', { text: 'Hello' });
  assert(sp.demo && sp.text === 'Hello', 'text->speech demo');

  const rt = await post('/api/realtime-calls', { model: 'iris.5.view' });
  assert(rt.demo, 'realtime demo session');

  const html = await (await fetch(base + '/')).text();
  for (const needle of ['CareBridge ASL', 'Emergency', 'Teach-back', 'phrase', 'aria-live'])
    assert(html.includes(needle), 'page contains ' + needle);

  const traversal = await fetch(base + '/../server.js');
  assert(traversal.status === 404, 'path traversal blocked');

  // Upstream shapes verified live 2026-12-27 (no API calls here, pure mapping).
  assert.deepStrictEqual(buildUpstream('sign-translations', { model: 'iris.5.view', video_data: 'AA==', mime_type: 'video/webm' }),
    { model: 'iris.5.view', input: { data: 'AA==', mime_type: 'video/webm' } }, 'translations input shape');
  assert.deepStrictEqual(buildUpstream('sign-generations', { text: 'Hello.' }),
    { model: 'slg.3.md', input: { text: 'Hello.' } }, 'generations input shape');
  assert.deepStrictEqual(buildUpstream('audio-transcriptions', { audio_data: 'AA==', mime_type: 'audio/mpeg' }),
    { model: 'asr.1', input: { data: 'AA==', mime_type: 'audio/mpeg' } }, 'transcriptions input shape');
  assert.deepStrictEqual(buildUpstream('audio-speech', { text: 'Hello.' }),
    { model: 'tts.1', input: 'Hello.' }, 'speech input shape');
  assert.deepStrictEqual(buildUpstream('realtime-calls', { model: 'iris.5.gaze' }),
    { expires_after_seconds: 600, session: { slr: { model: 'iris.5.gaze' } } }, 'realtime mint shape');
  assert.strictEqual(buildUpstream('sign-translations', { model: 'iris.5.glance' }), null, 'translations needs media');
  assert.strictEqual(normalize({ output: { url: 'https://example.com/a.mp4' } }).video_url,
    'https://example.com/a.mp4', 'avatar video address is output.url');

  console.log('ALL TESTS PASSED (15 checks, demo mode + upstream shape mapping, no API calls)');
  server.close(); process.exit(0);
})().catch(e => { console.error('FAIL', e); process.exit(1); });

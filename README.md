# CareBridge ASL — two-way clinic communication

**One line:** A Deaf patient signs and staff hear it; staff speak and the patient sees a signing
avatar with captions — at the clinic counter, in the minutes before an interpreter arrives,
when misunderstandings are most dangerous.

Built for the **Sign-Speak IRIS 5 Hackathon** ($7,500 pool; entries due Dec 31, 2026, 11:59 PM ET).

## The problem
Deaf and hard-of-hearing patients routinely face check-in, triage and discharge with no
interpreter present: passed notes, lip-reading guesses, family members pressed into
interpreting. Allergies, pain level and medication instructions are exactly the details
that get lost — and exactly the ones that harm people.

## What it does
- **Patient signs → text + voice.** Camera signing recognized by IRIS 5
  (`POST /v1/sign/translations`, model selectable: glimpse/glance/view/gaze), shown as
  large captions and spoken aloud for staff (`/v1/audio/speech`, browser TTS fallback).
  Interim captions stream while signing, mirroring IRIS continuous recognition
  (`/v1/realtime/calls` in live mode).
- **Staff speak or type → signing avatar + captions.** Speech transcribed
  (`/v1/audio/transcriptions` / browser SR), rendered as a signing avatar
  (`/v1/sign/generations`) with captions that are always on.
- **Safety layer (the innovation):** one-tap emergency phrases spoken aloud and shown
  full-screen; offline symptom/allergy phrase cards (work with no network and no API
  cost); a 0–10 pain scale; a **teach-back check** that logs whether the patient actually
  confirmed understanding before discharge instructions are charted as understood.
- **Take-home summary:** printable visit summary generated on-device.
- **Privacy by design:** transcript lives only in page memory; "End visit & wipe" clears
  it and stops the camera. The API key is never stored or shipped in page code.

## Run it (30 seconds, no key needed)
```bash
node server.js          # http://localhost:4173  — demo mode, full flow, zero API calls
```
Click **▶ Guided demo (90s)** to watch the complete visit scenario.

## Live mode with Sign-Speak
1. Activate free hackathon credit at https://client.sign-speak.com (no card required).
2. Either paste the key in **Settings** in the page (sent per-request to the local
   server, never stored), or run `SIGN_SPEAK_API_KEY=... node server.js`.
3. Background jobs (202) are polled automatically until completed. In live mode the
   camera clip you sign is sent to IRIS 5 on stop; staff text returns a real avatar video.

## Tests
```bash
node tests/test.js      # 15 checks, demo mode + upstream shape mapping, never calls the real API
```

## Accessibility
Captions always on · aria-live regions · keyboard operable · extra-large text and
high-contrast toggles · 48px+ touch targets · works without camera/mic (cards + typing).

## Honest limits
Prototype, not a medical device. Demo mode simulates recognition and draws a local
avatar so judges can evaluate the full flow without a key; live mode uses Sign-Speak's
IRIS 5 and avatar video. This supports — never replaces — qualified ASL interpreters
for complex care. All five endpoint shapes were verified live on 2026-12-27:
translations/generations/transcriptions are 202 background jobs polled by id
(`input:{data,mime_type}` / `input:{text}`, avatar video at `output.url`), speech is
synchronous MP3 (`{model:"tts.1",input}`), and realtime mints a short-lived client
secret (`POST /realtime/client_secrets`) before the browser POSTs its SDP offer to
`/realtime/calls`. Interim realtime captions are best-effort; the REST translation on
stop is the reliable path.

# Submission copy — Sign-Speak IRIS 5 Hackathon
Deadline: Dec 31, 2026, 11:59 PM ET · Form on https://www.sign-speak.com/hackathon
Needs: name, one-line pitch, description, ≤3-min YouTube/Vimeo demo, try-it link/steps,
API-use explanation, one technical verification (repo / walkthrough / hosted demo).

## Project name
CareBridge ASL

## One-line pitch
Two-way clinic-counter communication: a Deaf patient signs and staff hear it; staff speak
and the patient sees a signing avatar with captions — with emergency phrases, offline
allergy/symptom cards, and a teach-back check so "understood" is confirmed, not assumed.

## Description (paste-ready)
Deaf and hard-of-hearing patients routinely face check-in, triage and discharge before an
interpreter arrives: passed notes, lip-reading guesses, relatives pressed into
interpreting. The details that get lost — allergies, pain level, medication instructions —
are the ones that cause harm.

CareBridge ASL closes that gap with Sign-Speak IRIS 5. The patient signs to the camera;
IRIS 5 turns it into large captions and spoken voice for staff, with interim captions
streaming while they sign. Staff speak or type; the patient sees a signing avatar with
captions that are always on. Around that core is a safety layer designed with the visit
in mind: one-tap emergency phrases spoken aloud and shown full-screen, offline
symptom/allergy phrase cards that work with no network and no API cost, a 0–10 pain
scale, and a teach-back check that records whether the patient actually confirmed
understanding. The visit ends with a printable take-home summary generated on-device;
the transcript is wiped when the visit ends.

It runs in a full demo mode with no API key (so anyone can try the complete flow), and
switches to live IRIS 5 + avatar video when a key is provided. This tool supports, and
never replaces, qualified ASL interpreters for complex care.

## How it uses the Sign-Speak API (paste-ready)
- POST /v1/sign/translations — patient signing video to text with IRIS 5
  (iris.5.glimpse/glance/view/gaze selectable in the UI; glance default for balance).
- POST /v1/realtime/calls — live recognition session with interim captions while signing.
- POST /v1/sign/generations — staff text to signing avatar video.
- POST /v1/audio/transcriptions — staff speech to text/captions.
- POST /v1/audio/speech — patient translation spoken aloud for staff.
All calls go through a small local server proxy; the key comes from an environment
variable or is pasted in Settings and never stored. Background jobs (202) are polled to
completion. Without a key the app runs the identical flow in demo mode.

## Try it
`node server.js` → http://localhost:4173 → "Guided demo (90s)". No key, no install,
no dependencies. (Host this URL publicly before submitting; keep it up through judging,
Jan 1–5, 2027.)

## Scoring alignment
- Deaf community impact 30%: real, high-stakes setting; allergy/pain/teach-back safety.
- Technical 25%: all five endpoints integrated, model choice, job polling, key hygiene.
- Innovation 20%: teach-back confirmation + offline cards + emergency layer, not just translation.
- Accessibility/UX 15%: captions always on, aria-live, large text, high contrast, no-camera fallback.
- Demonstration 10%: one-click 90-second guided scenario = the video script.

## Before submitting (checklist)
- [ ] Activate $100 credit at client.sign-speak.com; verify live payload/response fields once.
- [ ] Host live link; test in a fresh browser; keep up through Jan 5, 2027.
- [ ] Record ≤3-min demo (docs/DEMO_SCRIPT.md), upload public/unlisted YouTube or Vimeo.
- [ ] Public repo (or private shared with judges) as technical verification; no keys in repo.
- [ ] Submit once — entries cannot be edited after submission (rules §5).

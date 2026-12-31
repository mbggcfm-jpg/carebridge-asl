# Demo video assets (English exception approved by user 2026-12-26)

Target 2:30, hard limit 3:00. Script: ../DEMO_SCRIPT.md (7 cues, 194 words —
about 80-95s spoken, leaving room for the 90s guided demo to breathe).

- `voiceover-en.txt` — timed English narration to record / TTS.
- `captions-en.srt` / `captions-en.vtt` — same cues, burn SRT into final cut.
- `title-card.png` / `end-card.png` — 1920x1080 cards (end card: add hosted URL
  text once HOSTED_URL exists; do not ship the placeholder line as final).
- `placeholder-demo.mp4` — locally generated proof-of-pipeline only: app screenshot,
  captions burned, silent, 720p, 2:30 (150.0s, 1.15MB verified). NOT the submission
  video: final cut must show the real guided-demo screen recording and, after
  credit activation, ~5s of live IRIS 5 recognition, with demo badge visible.
- `make-demo-video.sh screen.mp4 voiceover.wav final.mp4` — burns captions,
  forces 1080p, fails if over 3:00. Voiceover source options in order:
  1. Sign-Speak /v1/audio/speech once credit is active (also proves endpoint),
  2. browser TTS recording, 3. human recording. No third-party copyrighted audio.

# 178 · Flat Stickmen Reels

| P-ID | Name | Required | Default | Type | Where |
|---|---|---|---|---|---|
| P0 | Output | no | render | render or script | render = finished MP4; script = beats, captions, shot list and sound plan |
| P1 | Story idea | no | an underdog mocked as a kid who makes it | text | shots.js beats and captions |
| P2 | Length | no | about 40 s | duration, 30-60 s | script.json end (one bar = 2.85 s) |
| P3 | Caption language | no | English | text | shots.js say() lines |
| P4 | Places | no | chosen from the story | text | places.js sets |

## What you get

**render:** a 1080×1920 MP4 at 30 fps: faceless flat stickmen in small cartoon 3D sets, cut on the beat, typed speech captions,
synthesised trap music and sound effects mixed to -14 LUFS.
**script:** the beats, captions, shot list and sound plan, without rendering.

## How it works

1. Claude writes the beats and captions and confirms them with you.
2. It builds the sets in three.js and draws the figures on canvas cards (`places.js`, `shots.js`, `scene.js`).
3. `seg.sh` renders shot by shot in headless Chrome; `post.py` synthesises the music and sound effects and mixes them.
Needs node, python, ffmpeg and Chrome with a GPU; no video model or credits.

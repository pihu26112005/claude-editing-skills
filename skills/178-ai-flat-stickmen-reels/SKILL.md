---
name: "178-ai-flat-stickmen-reels"
description: "Writes and renders a finished wordless motivational reel in the viral faceless-stickmen style: big flat 2D stickmen with round faceless heads and thick tube limbs (a white hero, grey everyone else) act in small cartoon 3D sets (classroom, kitchen, street stall, shop, warehouse, office, red carpet), one place per bar of a trap beat, a whip cut between places, typed speech captions with one red or gold word, and a payoff where the person who mocked the hero recognises him. Claude writes the story as beats, builds the sets and figures in code (three.js plus canvas), synthesises the music and sound effects and delivers an MP4. Use when the user wants an underdog or glow-up story, a motivation reel, or faceless stickman animation, made without any video model. Also fits requests for MindFrame Animation (mindframeanim) style faceless stickman reels (look only, not affiliated with the channel)."
---

# 178 · Flat Stickmen Reels

Job: turn a story idea (or nothing) into a 35-45 s vertical reel with no narration: big faceless flat stickmen acting in small,
ink-outlined 3D sets, cut on the beat of a trap track. Everything is code: no video model, no credits, no downloaded models, images
or music. `system.md` holds the build steps, the look, the lessons and the QA gate; `engine/reels/work-in-silence/` is a complete
finished reel to copy from.

## Collect the inputs

Ask once, in one short message; if the user says to decide, decide everything.

1. Story idea (default: an underdog who is mocked as a kid and makes it; Claude writes the beats).
2. Length: default about 40 s.
3. Caption language: default English (short typed lines, condensed caps).
4. Output: `render` (default, the finished MP4) or `script` (beats, captions and shot list only).

## 1. Write the beats first

A 2-4 bar humiliation opener with 3-5 typed lines, one bar (2.85 s) per milestone, a setback in the middle, a 2-bar "making it" shot
and a 3-bar payoff where the mocker recognises the hero (system.md section 1). Show the user the beats and captions and get a yes.

## 2. Set up (once)

`cd <this skill>/engine && ./setup.sh` (node 18+, python 3.10+, ffmpeg, Google Chrome; set `CHROME=` if Chrome is elsewhere).

## 3. Build, check, render

Copy `reels/work-in-silence` to `reels/<slug>`, then change `places.js` (the sets), `shots.js` (one shot per bar, people, captions),
`scene.js` (the cast) and `sound.json` (music sections and hits). Look at stills of every shot before the full render; never render blind.

```
./run.sh sheet <slug> $W 1.0,10.5,13.5,22.8,38.6 5x1 0.4   # look, fix, repeat
./run.sh seg   <slug> $W                                   # full render -> picture.mp4
./run.sh post  <slug> $W                                   # music + sound -> final.mp4 (-14 LUFS)
```

## 4. Deliver

The MP4 path and length, the beats and captions, and a ready-to-post caption. In `script` mode deliver the beats, captions,
shot list (place, action, camera) and the sound plan instead.

## Rules

- Original stories, sets and wording; no real people, brands or existing characters.
- The figures stay faceless and flat: they act with posture, never with faces.
- Never claim a render finished unless `final.mp4` exists and you looked at a contact sheet of it (system.md section 4).

---
name: "168-ai-ghibli-stickman-story"
description: "Turns a story idea (or just a topic, or nothing) into a complete Google Flow / Veo prompt pack for a short Studio-Ghibli-style stick-figure film: hand-painted gouache scenery, flat cel colour, a simple ink stick-figure hero, told wordlessly through action in 8-second clips with locked character and style text. Output is text prompts only. Use when the user wants a Ghibli-style animated short, a stickman story video, a painted adventure reel, or Flow/Veo prompts for a consistent cartoon character across clips."
---

# 168 · Ghibli Stickman Story

Job: write an original short story and the full set of ready-to-paste clip prompts that make an AI video model produce it as one consistent hand-painted stick-figure film. The prompt system lives in `system.md`; a finished example is `examples/the-cloud-fisher.md`.

## Collect the inputs

Ask once, in one short message. Everything is optional; if the user says to decide, decide everything yourself and do not ask again.

1. Story: an idea, a topic, a moral, or nothing (then invent one).
2. Length: default 60 s (8 clips of 8 s); 30 s = 4 clips.
3. Ratio: default 9:16 (Shorts, Reels); 16:9 on request.
4. Sound: default wordless (native ambience and effects, music added in the edit); or native dialogue lines.
5. Hero: optional role or costume wishes.

## Write the story

- Original story and characters only; no existing film characters, places or names.
- One clear hero with a simple goal, a problem shown in clip 1, a comic or surprising escalation, a payoff and a warm closing image (system.md section 4).
- Wordless by default: every beat must read from action and the dot-eye / mouth-stroke expressions.
- Pick 2-3 costume markers for the hero (headwear colour, small garment colour, signature prop) and 2 for each supporting character. Use whimsical, everyday, travel or work settings: seaside towns, mountain workshops, rooftops, markets, trains, forests.

## Fill the system

For every clip:

1. Paste CHARACTER (1a) with the story's costume sentence, CONTINUITY (1b) and ART DIRECTION (1c, colour sentence picked for the clip's time and weather) word for word.
2. Write SCENE AND ACTION in the four parts of section 2, with timed beats that add up to the clip length.
3. End with the audio line (section 3).
4. Mark each clip as text to video (new scene) or frames to video (continues the previous clip; start the action with "Continue from the start frame:").

## Deliver

1. **The story:** title and a 4-6 sentence synopsis.
2. **Flow settings:** model, ratio, clip length, which clips are text to video and which are frames to video, takes per clip, a cheap test of clips 1-2 first.
3. **Cast:** the costume markers of every character.
4. **Clip prompts:** one fenced code block per clip, complete and standalone, ready to paste.
5. **Edit and sound plan:** trim to the target length on action, remove repeated start frames at joins, keep native effects, one continuous music track, optional hook title in the edit.
6. **Check list:** the acceptance table from section 6 in short form.

Write the pack to a markdown file when files are available; otherwise give it in the chat.

## Rules

- Text only; never claim a video was generated. If a browser tool and the user's permission are available, generating in Flow is a separate, explicitly approved step with an agreed credit budget.
- Fixed blocks are never edited except the costume sentence (once per story) and the colour sentence (per clip).
- No text, signs, logos or captions inside the clips.
- Plain English, no emoji.

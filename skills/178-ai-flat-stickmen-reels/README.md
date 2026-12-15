# 178 · Flat Stickmen Reels

## Results

**Wordless underdog stories told by big, faceless flat stickmen, rendered by Claude.** A kid is mocked in class, works through
night kitchens, rainy street stalls and warehouses, and ends on a red carpet where the person who laughed at him recognises him.
The figures are flat drawings with round faceless heads and thick limbs; the sets are small 3D cartoon rooms with ink lines, soft
shadows and depth blur. No video model and no credits: Claude writes the beats, builds the sets and figures in code, makes the music
and hands back the MP4.

![Flat Stickmen Reels demo](https://raw.githubusercontent.com/pihu26112005/motion-graphics-skills-media/main/gifs/178-ai-flat-stickmen-reels.gif)

**Format:** 9:16, 1080×1920, 30 fps · 30-60 s · demo: "Built in silence" (41 s)

## The reel

One place per bar of an 84 bpm trap beat, with a fast whip cut between places. Short speech lines are typed on screen in condensed
caps with one red (insult) or gold (dream) word. The music has an intro, a low "sad" section, a drop when the work starts, a breakdown
before the payoff and a big drop for the finale; whooshes, typing, rain, coins, a shop sign, cheering and camera flashes sit on top.

**Give it:** a story idea (optional), length, caption language, or just say "decide".

**What you get back:** the finished MP4, or (script mode) the beats, captions, shot list and sound plan.

**What's inside:**
- [SKILL.md](SKILL.md): how Claude writes, builds, checks and delivers the reel.
- [system.md](system.md): build steps, the look in numbers, lessons and the QA gate.
- [description.md](description.md): the parameter table.
- [engine/](engine/): the renderer (three.js in headless Chrome), the figure, set and caption kit, the music synthesiser, `setup.sh` and `run.sh`.
- [engine/reels/work-in-silence/](engine/reels/work-in-silence/): the demo, a finished reel to copy.

Needs node 18+, python 3.10+, ffmpeg and Google Chrome on a machine with a GPU. The 41 s demo renders in about 2 minutes on a laptop.

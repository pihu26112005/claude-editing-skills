# Flat Stickmen Reels: the system

A wordless motivational story told by big, faceless, flat 2D stickmen (round head, thick round tube limbs, dark outline; a white hero,
grey everyone else) acting in small, frontal 3D sets drawn like a cartoon. One place per bar of a trap beat, a whip cut between places,
short typed speech captions with one red or gold word. No narration. Everything is code: three.js in headless Chrome for the sets,
a canvas drawing per figure, synthesised music and sound.

Commands run in `engine/` (`./setup.sh` once). `W` = a work folder such as `work/<slug>`.

## 1. Build a reel

Ask once for: the story (or a reference reel), length (35-45 s works), captions language. No voice needed.

1. **Story as bars.** Write the beats: a 2-4 bar "humiliation" opener with 3-5 typed lines, then **one bar (2.85 s at 84.2 bpm) per milestone**,
   a setback in the middle (night, rain, closed), a 2-bar "making it" shot, a 3-bar payoff where the mocker recognises the hero.
   Cut times = `9.2 + 2.85 * k` (or move the whole grid with `"start"` in sound.json).
2. **Copy the example:** `cp -r reels/work-in-silence reels/<slug>` and set `"end"` in `script.json`.
3. **Places** (`places.js`): one entry per set, built once from `SE.*` helpers (`quad`, `floorQ`, `wall2`, `planks`, `tiles`, `brick`,
   `corrugated`, `facade`, `desk`, `chair`, `box`, `lampHang`, `tree`, `lamppost`, `car`) and `Kit` boxes. Back wall at z = -2.5..-4,
   floor y = 0, people near z = 0..-2. Put things that switch (a sign on/off, a CLOSED card) in groups on `H` and toggle them from a shot.
   Hanging lamps go in their own no-shadow mesh (else they shadow the wall).
4. **Shots** (`shots.js`): `S(start, { set, cam, env, draw, hud })`. People: `P(name, V(x, 0, z), pose, scale)` with poses from
   `stand()`, `walk(phase)`, or free `hip/lean/bend/head/feet/hands/legs`; accessories `hair`, `chest`, `hold` (see the CAST in `scene.js`).
   Captions: `say(g, u, t0, t1, 'TEXT|SECOND LINE *RED* _GOLD_', V(world point above the speaker))`. Effects: `H.rain`, `H.confetti`,
   `H.flashes`, `H.laugh`. `noIn` / `noOut` = a hard cut instead of a whip (inside one place).
5. **Look at stills** (about 10 s a round):
   ```bash
      ./run.sh still <slug> $W 1.0,10.5,13.5 .4        # -> $W/still_*.jpg
   ./run.sh cmp   <slug> $W <reference.mp4> 1.5,10.3 .5  # reference over ours, same times -> cmp.jpg
   ```
6. **Sound** (`sound.json`): `sections` (intro, sad = filtered, beat, break = riser, drop) and `hits` (whoosh 0.4 s before every cut,
   type under every caption, coins, rain, clack, impact + flash on the finale, cheer, shutter, laugh).
7. **Render:** `./run.sh seg <slug> $W` (about 1 min 45 s for 41 s on this machine), then `./run.sh post <slug> $W`
   -> `final.mp4` at -14 LUFS (and `final_refaudio.mp4` if a reference is given). Re-encode for delivery:
   `ffmpeg -i final.mp4 -c:v libx264 -crf 20 -preset slow -c:a copy -movflags +faststart out.mp4` (39 MB -> 20 MB).
8. **Check** (below), then delete `$W`.

## 2. The look in numbers

- Figure (card metres, scale 1): head r 0.15, limbs 0.102 thick, body 0.118, outline 0.0135 (about 5 px at 1080 in a mid shot), hip 0.625,
  thigh 0.335, shin 0.325, upper arm 0.245, forearm 0.235, body 0.40 -> 1.38 m tall. Kids at scale 0.95, adults 1.1-1.12.
- Colours: ink `#16151c`; hero fill `#fbfbfd` shade `#cfd0db`; grey `#bfc2cd` / `#9a9dae`; far limbs one step darker.
- Framing: people about 20-28% of the frame height; camera 4.5-6.5 m from the people, f 46-50 (vertical fov), pitch 1-3 deg down, frontal.
- Grade: vignette 0.45-0.68, bottom fade from 20% of the height to nearly black at the bottom edge, no ceiling (black above the walls).
- Whip: last 0.42 s out (yaw +16 deg cubic, blur up to 140 px, dark wipe from the right), 0.1 s black, 0.38 s in. Fade in 0.35 s, out 0.6 s.
- Captions: Barlow Condensed Bold, 54 px at 1080, 30 letters/s, red `#ff2a2f`, gold `#ffc531`, 0.3 s fade, anchored to a world point.
- Music: 84.2 bpm, bar 2.85 s, A minor (Am F C G), sections intro / sad / beat / break / drop; -14 LUFS (the reference is -10).

## 3. Lessons

- **Proportions make the style.** The first figures (1/6 head, 0.095 limbs, long legs) read as our thin stickmen. Head 1/4.6 of the height
  and limbs 1/3 of the head gave the chunky look.
- **Body and near leg share one outline;** drawing every tube with its own outline put a line across the hip.
- **Captions must die with the cut:** the HUD is faded by the wipe, else a caption floats alone on the black frames.
- **Captions near the frame edge get cut**: `caption` clamps the block inside 50 px margins.
- **Hanging lamps cast shadows on the board**; give them their own mesh with `castShadow = false`.
- **Speakers must be in the frame of their own caption** (the hallway girl was outside it at first). Check with stills at every caption.
- **Frame by numbers:** visible width at distance d is `2 d tan(f/2) * 9/16`; at f 46 and 7 m that is only 3.3 m. Most first framings were too wide or cut the prop.
- Night cards: tint the figures (`light`) only a little (`#e6eaf8`); strong blue makes the white hero look like a ghost.

## 4. Check before you deliver (QA gate)

1. Stills at the start, middle and end of every shot: nobody cut off, every speaker inside the frame with the caption, no floating props.
2. Near-black frames only at the cuts (2-4 frames each): `ffmpeg -i final.mp4 -vf signalstats,metadata=print:key=lavfi.signalstats.YAVG -f null -`.
3. Cuts on the bar lines; length equals `end`; -14 LUFS.
4. Listen once.

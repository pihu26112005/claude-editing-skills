# 168 · Ghibli Stickman Story

## Results

**A painted stick-figure film from one idea.** Give Claude a story idea, a topic, or nothing at all, and it writes an original short story plus every Google Flow prompt needed to make it: hand-painted gouache scenery, flat cel colour and a simple ink stick-figure hero who stays the same in every clip.

![Ghibli Stickman Story demo](https://raw.githubusercontent.com/pihu26112005/motion-graphics-skills-media/main/gifs/168-ai-ghibli-stickman-story.gif)

**Format:** 9:16 (or 16:9) · 8-second clips · 60 s film by default

## The film

The hero has a plain ivory round head with two dot eyes and one mouth stroke on a thin connected ink-line body, so the character stays consistent across separately generated clips. Every clip prompt repeats the same character, continuity and art-direction text word for word; only the timed scene and action changes. Clips that continue the same action start from the last clean frame of the previous clip, so the joins flow.

The story is wordless by default: each 8-second clip has one clear action with its camera move and follow-through, and native ambience and sound effects, with one music track laid under the whole film in the edit.

**Give it:**
- optional: a story idea, topic or moral; length; ratio; sound choice; hero wishes. Say "decide" and Claude chooses everything.

**What you get back:** the prompts, not a video: the story, Flow settings, the cast markers, one ready-to-paste prompt per clip, the chaining plan, an edit and sound plan and a take check list.

**What's inside:**
- [SKILL.md](SKILL.md): how Claude writes the story and fills the system.
- [system.md](system.md): the full prompt system (fixed blocks, scene-and-action method, chaining, acceptance).
- [description.md](description.md): the parameter table.
- [examples/the-cloud-fisher.md](examples/the-cloud-fisher.md): a finished 60 s prompt pack.

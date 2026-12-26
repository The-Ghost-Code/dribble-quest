# Agent instructions — Dribble Quest

## Product intent

Build a basketball tutorial/training experience for a six-year-old. Minecraft-inspired original block environments are scenery; Subway Surfers inspires the continuous camera journey; Just Dance inspires clear visual cues and choreographed routines. Do not turn this into a generic runner that happens to mention basketball.

## Working rules

- Read the root design documents and relevant docs/ files before changing implementation. Follow explicit user feedback over earlier assistant proposals.
- Preserve `legacy/` as historical reference; put new production code outside it. Do not silently regress earlier useful functionality.
- Prefer a small modular TypeScript/Three.js/Vite app, subject to dependency and browser verification. Commit a lockfile once initialized; avoid unnecessary dependencies and unpinned CDN imports.
- Keep drill definitions, level choreography, session clock, animation, rendering, audio and UI separate. Content must be extensible without rewriting the renderer.
- Use a single authoritative session time. Make pause/resume, restart and tab visibility deterministic; no duplicate animation loops or audio schedules.
- Smooth, anatomically coherent pose and ball movement are acceptance gates. Compute impacts from intended bounce position/time. No snap-to-target hacks, mislabeled left/right or hand-switch teleports.
- Beginner defaults: manageable tempo, short movements, generous previews, no advanced tricks unless opted in. Provide stationary alternatives and safe-space guidance. Never instruct a child to jump far or run backward blindly.
- Keep large cues legible from a TV. No taps required during a drill. Music and narration must be independently configurable; audio must unlock through a user gesture. No autoplay assumption.
- No camera, cloud account, analytics, personal identifiers, ads or network tracking in initial scope. Timed rewards do not establish successful technique. Never score unmeasured movement as correct.
- Use original/properly licensed assets, log provenance, and do not include Minecraft/Pokémon/Subway Surfers/Just Dance branded assets or unlicensed songs. Do not clone a real person's voice without authorization.
- Accessibility: visible control labels, keyboard access, pause, clear contrast, cues independent of color/audio, responsive phone/TV layouts, reduced-motion or stationary option.
- Test actual browser behavior as well as static syntax. Follow docs/TEST_PLAN.md; report exact environments and untested devices. Do not claim a physical-device test without one.
- Document commands, known issues, decisions and tradeoffs in README or a concise changelog as work progresses. Avoid broad rewrites unrelated to the milestone.
- Keep `DRIBBLE_QUEST_WISHLIST.md` current when the family gives feedback. Record what is playable and what still needs work. For optional dribble moves, show a slow demonstration on both sides before the follow-along reps, and show the reward before the round.

## Definition of done for each milestone

Runnable build; all changed behavior covered by appropriate tests; no known blocking console errors; documented setup; no missing assets or misleading claims. Provide test results and any limitations. A child playtest is the product validation gate, not something to fabricate or substitute with automated tests.

# Roadmap and milestone gates

Priorities are proposed. Do not treat this as an estimate or a commitment to release dates.

| Milestone | Scope | Exit gate |
|---|---|---|
| M0 — Baseline | Read handoff, run legacy V4 via local server, initialize modular project and Git if desired. | Actual baseline findings, install/build/run commands and dependency lockfile. |
| M1 — Vertical slice | Original 3D forest trail, third-person avatar, left/right ball motion, a crossover, approaching bug targets, clear HUD, start/pause/restart and testable clock. | 30–60 second slice plays; natural contact and hand alignment; browser smoke tests pass; no blocking errors. |
| M2 — Rookie Forest | Full three-minute authored level, intro/demonstration, forward/back with stationary option, jump-stop gather/landing, upcoming cues, synchronized beat and finish. | Routine validates to 240 beats at 80 BPM; all required drills visible; no movement claims; controlled transitions; core acceptance tests pass. |
| M3 — Polish & playtest | Improve art, animation and audio; source original/licensed music and human voice if available; adjust prompts and pace. | Parent-supervised child feedback captured; no robotic narration by default; real music/voice status honestly documented. Iterate based on engagement. |
| M4 — Mobile delivery | Responsive Safari/Chrome, TV/landscape, hosted HTTPS static site, optional installable/offline PWA. | Physical phone test and production-host test; documented deployment; no broken asset paths or stuck audio. |
| M5 — Training expansion | Learn a Skill, Free Practice, configurable routines, progressive levels, optional between-legs and behind-back tutorials; local progress. | Content and animation review, beginner gating, regression tests. |
| M6 — Optional engagement | Creatures, cosmetics, cooperative mode, daily quests, world variety if validated useful. | Only build features that support practice; no manipulation or false scoring. |

## Decision gates

- Before more worlds, establish whether the child enjoys one level.
- Before advanced skills, ensure animation actually teaches the motion and simpler drills are comfortable.
- Before publishing, check licenses, mobile playback, privacy and reliable deployment.
- Before claiming performance or skill detection, implement and validate actual sensing; not planned for initial scope.

## Playable skill progression

Rookie Forest teaches stationary dribbles and a crossover. Crystal Canyon adds two dribbles forward and two back, and Lantern Summit combines one-hand dribbling and crossovers. Hoop Harbor and Rooftop Rally connect a timed drive, jump stop, and release. Garden Hoops isolates close-range shot form and Neon Switch starts with a left-hand drive before switching sides. The practice court breaks down jump stops, fakes, shooting form, and drive-to-shot sequences with a foam-ball wall option. Adventure finishes fund the local gear collection.

1. **Passing and lay-ins.** Teach a two-hand chest pass with a foam ball and a partner, and a short right-hand lay-in off the left foot. Add the user’s preferred one-dribble approach after the footwork is clear.
2. **Ball-handling challenges.** Add a right–left–right and left–right–left double crossover with a floor bounce on each switch. Demonstrate it slowly before offering a quicker rhythm. Between-the-legs and behind-the-back belong in optional lessons with distinct ball paths and foot placement.
3. **Validate shooting feedback.** See whether a simple form cue helps with real wall or hoop practice. Any camera-based shot counting would need a separate view of the ball and rim and validation against observed shots.

## Open product decisions

Music style and specific recordings; narrator and recording source; preferred avatar style; desired pace and session length after playtest; deployment provider; whether saved progress is useful; whether motion mode should be enabled by default after a parent confirms space. Defaults in this handoff are editable proposals.

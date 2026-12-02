# Legacy source review

## Included files

Each archived folder contains the original source extracted from its corresponding ZIP. The browser-fix folder also includes its original README. These are historical prototypes, not production dependencies.

| Folder | Purpose |
|---|---|
| legacy/v1 | Initial standalone HTML prototype |
| legacy/v2 | Expanded game systems prototype |
| legacy/v2-browser-fix | Troubleshooting revision |
| legacy/v3 | Canvas moving trail prototype |
| legacy/v4 | Latest Crystal Canyon prototype |

## Version 4 observations from actual source

`legacy/v4/index.html` is a self-contained document, with inline CSS and JavaScript. It uses Canvas 2D perspective projection, shaded procedural mountains/rocks/crystals, a line-and-ellipse character, synthesized Web Audio notes/noise, optional device speech synthesis, timed random drill bag, gems saved in localStorage and visibility-driven pause. It offers 1/2/5/10-minute sessions, three pace presets, and individual move checkboxes. Between-legs/behind-back are disabled by default; forward/back is enabled. The title still says Lava Trail while the menu says Crystal Canyon.

### Technical debt / hypotheses to investigate

- Ball and target trajectories are calculated separately in `draw()`. Their impact positions/timing are not a shared event model. `burst()` computes its own fixed lane coordinates rather than reading the actual ball contact point. This makes visible mismatches plausible. The user described a lateral ball shift in an earlier version; do not assume V4 fixes it.
- Crossover, between-legs and behind-back share largely the same lateral cosine ball trajectory; behind-back is primarily drawn behind the avatar. These are not true distinct training animations.
- A stage change resets local beat phase while the global music beat continues; timing relies on frame accumulation and stage thresholds rather than an authored absolute beat timeline. Inspect drift, transitions and skipped boundaries.
- The character is drawn as simple lines/ovals, with limited knee/arm/foot articulation. The ball is not reliably constrained to a hand. Jump-stop stone projection and avatar feet are not a shared contact model.
- Forward/back moves alter scenery travel; need verify actual footwork demonstration and appropriate physical-space cues.
- Music is generated on the fly from oscillator/noise patterns, not a recorded track. Voice uses the browser's available voices, not human recordings.
- There is no upcoming cue strip or authored lesson timeline; random drill ordering can produce poor training flow.
- Gems reflect timed events only. Preserve truthful reward language.
- No asset pipeline, modules, dependency manifest, unit tests or automated E2E test suite in the latest HTML.

These are code-inspection observations, not newly reproduced runtime bugs. Prior messages reported browser checks for some earlier revisions and syntax checks for V4, but those results are not a substitute for rerunning tests. No physical iPhone verification was documented. File preview failures do not by themselves prove an app bug.

## Reuse strategy

Reuse ideas and labels, not necessarily implementation. Preserve standalone demos for comparison. Start V5 in a clean modular structure; avoid adding more features to the monolithic V4 file. If a legacy pattern is reused, cover it with tests.

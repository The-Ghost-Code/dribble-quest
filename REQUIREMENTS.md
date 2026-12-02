# Product requirements

## Goal and audience

A parent wants a basketball tutorial and training game for a six-year-old who enjoys Minecraft and Pokémon. The child follows a moving on-screen adventure with a real basketball, like an active brain-break video. The app should make it appealing to practice actual ball-handling and footwork, not merely reward watching an animation. No physical movement sensing is required initially.

## Priority requirements

P0 = first usable vertical slice / level; P1 = next useful expansion; P2 = later opportunity. Priorities are proposed sequencing, not a commitment that every item must be built in the first milestone.

| ID | Priority | Requirement | Acceptance criteria |
|---|---|---|---|
| R01 | P0 | Browser-first application | Starts through a served URL in Chrome/Edge; responsive landscape phone and TV layouts; no reliance on iOS Files preview. |
| R02 | P0 | Immersive moving environment | Original blocky forest/trail with a perspective camera, depth, lighting, objects moving toward the player and smooth scene motion; no static timer pretending to be an adventure. |
| R03 | P0 | Basketball-first character | Clearly shows bent knees, active hand, natural ball bounce, weight transfer and controlled landing; correct left/right mapping. |
| R04 | P0 | Continuous ball motion | No visible ball teleport at drill changes or impacts; target aligns with ball contact in position and time; visually test at normal and slow speed. |
| R05 | P0 | Fundamental drills | Left hand, right hand, crossovers, forward/retreat footwork and jump stop included; cues and animations follow skill definitions. |
| R06 | P0 | Two forward / two backward | Repeating two controlled forward dribbles and two controlled retreat dribbles, with beat count and ground markers. Allow stationary substitution. |
| R07 | P0 | Choreographed level | One approximately three-minute authored beginner session, with teaching/rehearsal, combinations and finish; no random incompatible moves. |
| R08 | P0 | Upcoming cues | Current move, active hand/direction, beat markers, next moves and a timely preview; readable without audio. |
| R09 | P0 | Enjoyable built-in music | Rhythm-based instrumental and synchronized cues; separate music, effects and narration controls; licensed or original audio. Synth fallback may be used during development but is not evidence of final music quality. |
| R10 | P0/P1 | Natural instruction audio | Avoid robotic TTS as the default. Use authorized human clips when available; use visual cues and subtle sound signals as fallback. No invented claim that recordings exist. |
| R11 | P0 | Obstacle outcomes | Left/right bug or gem targets, center crossover and small jump-stop landing on two stones; animations are coherent with drill timing and do not require actual long jumps. |
| R12 | P0 | Session controls | Start, pause, resume, restart, exit, volume and accessible setup; auto-pause on backgrounding. |
| R13 | P0 | Safety and honesty | Clear-space reminder, slow default, small steps, alternatives, no required backward running; timed achievements explicitly not movement-verified. |
| R14 | P1 | Learn a Skill | A looped demonstration with easy pacing and optional coaching tips, then practice. |
| R15 | P1 | Free Practice | Parent selects moves, pace, duration and stationary/footwork preference; valid transitions and balanced hand use. |
| R16 | P1 | Advanced skills | Optional between-the-legs and behind-the-back training with separate tutorials and plausible animations; off by default for beginners. |
| R17 | P1 | More levels | Expand worlds only after the core routine is engaging; progressive drills and sensible transitions. |
| R18 | P1 | Saved progress | Device-local training minutes, lessons completed, settings; no personal details required. Reset option and graceful storage failure. |
| R19 | P1 | Hosted / installable | HTTPS static deployment, shareable URL, mobile home-screen option; offline/PWA support after online stability. |
| R20 | P2 | Extra game systems | Optional cosmetics, creatures, gems, cooperative sessions and challenges only when they improve training engagement. |

## Nonfunctional requirements

- Aim for smooth 60 fps on target desktop and recent phones; stable 30 fps is an acceptable fallback for weaker devices. Measure rather than claim.
- Clear loading/error states; recover from unsupported WebGL/audio and missing media with a usable fallback or explicit message.
- Mobile touch targets approximately 44 CSS px, readable landscape layouts, captions and high-contrast symbols; no color-only or audio-only instructions.
- Sessions run without network access after necessary assets load if technically supported; offline installation is a later feature.
- No login, camera, microphone, tracking or external data collection in MVP. Avoid storing child names.
- No dependency on copyrighted franchise assets. Maintain an asset manifest and license records.

## Not in the first release

Camera/AI movement detection, multiplayer networking, online leaderboards, commercial integrations, full game physics, dozens of worlds, monetization, stores or competitive scoring. Real-time movement correctness cannot be verified by a timed session.

## Product validation

A parent-supervised playtest with the intended child is required before calling the experience successful: can he understand cues, follow the motion, enjoy the music, and want to continue? Record qualitative feedback and adjust. Do not turn a three-minute session into a mandatory performance target.

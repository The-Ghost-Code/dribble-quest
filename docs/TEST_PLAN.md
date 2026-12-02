# QA and validation plan

## Rookie Forest short lesson

- Build and environment. Version 0.1.0, Node.js 24.18.0, Microsoft Edge 158.0.4370.45, Windows 11 25H2 build 26200. Browser automation used headless Edge with SwiftShader.
- `npm.cmd test` passes four checks for the 60-beat timeline, preview lead time, side and center bounce positions, ball and hand continuity at every beat boundary, planted feet, and clock pause/resume.
- `npm.cmd run build` passes type-checking and bundles the production app. Vite reports a main JavaScript chunk of about 558 kB minified and 142 kB gzip. The build includes the Three.js license notice.
- `npm.cmd run test:browser` covers start, previews, cue transitions, pause/resume, restart, exit, replay, finish, simulated background events, independent audio settings, and absence of WebGL. Desktop checks run at 1280 × 720. Touch start and layout checks use emulated 390 × 844 and 844 × 390. Screenshots check both camera views during the crossover.
- A separate full-speed run at 1920 × 1080 with default sound showed all seven cues in order and completed in 45.59 seconds including click and screenshot overhead, with no console errors or failed responses. The 3D canvas moved from full resolution to 66% scale. SwiftShader averaged 37.7 ms per animation frame (about 27 fps) with a 45.8 ms 95th percentile.
- Audio scheduling was checked in the browser. Music quality by ear, recorded speech, physical iPhone/Safari, TV viewing distance, hardware-accelerated frame rates, and a parent-led child playtest still need validation. Forward/retreat and jump-stop gates apply to the later three-minute lesson.

## Scope

Test the actual running browser app, not merely source syntax. Use unit tests for deterministic mechanics and Playwright or equivalent for E2E. Test the real child experience separately with parent supervision. Record build identifier, browser/device, viewport, test result, reproduction steps and known limitations. P0 gates block milestone release.

| ID | Priority | Test | Expected result |
|---|---|---|---|
| T01 | P0 | Fresh install/build/start | Documented commands work; no blocking console errors or asset 404s. |
| T02 | P0 | Start by touch/click | Countdown and scene animate; audio unlock attempted on user gesture; no input during drills. |
| T03 | P0 | Pause mid-beat, wait, resume | Session, camera, pose, targets, cue and audio resume from same phase; no duplicate loops or queued ghost sounds. |
| T04 | P0 | Restart/quit repeatedly | Clean state, no lingering effects/voices, no duplicate listeners or runaway resources. |
| T05 | P0 | Background tab/phone lock | Auto-pause, no elapsed unseen training, clear resume. |
| T06 | P0 | Left/right from rear and mirrored views | Correct child-relative sides, clear cues, matching hand and bounce location. |
| T07 | P0 | Ball continuity over each transition | Sample positions around boundaries; no discontinuity beyond plausible displacement; visually inspect slow motion. |
| T08 | P0 | Floor contacts / target impacts | Contact and effect share event time and world position; target does not teleport ball; no missing/duplicate hit events. |
| T09 | P0 | Crossover | Diagonal floor bounce to opposite hand; no ball through torso or abrupt horizontal shift. |
| T10 | P0 | Two forward / two back | Exactly two cue/dribble beats in each direction; controlled foot animation, no camera jolt; stationary alternative available. |
| T11 | P0 | Jump stop | Gather before landing, both feet contact corresponding pads together, balanced finish, reset before new dribbling. |
| T12 | P0 | Authored routine | 240 beats at 80 BPM = 180 seconds; no gaps/overlaps; cues and music aligned; correct ending. |
| T13 | P0 | Upcoming cues | Correct next segment, visible two beats before transition, accurate when paused/resumed. |
| T14 | P0 | Audio independently disabled/unavailable | Music, effects, narration separate; visual cues remain sufficient, no crash, no robotic default. |
| T15 | P0 | 1280×720 and 1920×1080 | Large readable cues, ball/feet unobscured, controls usable at TV distance (human review). |
| T16 | P0 | Mobile portrait/landscape, rotate/resize | Responsive scene, safe-area controls, no clipped content; landscape guidance; no broken fullscreen dependency. |
| T17 | P0 | Session completion | Accurate elapsed practice time and lesson completion; no false accuracy claims; optional replay. |
| T18 | P0 | No WebGL / missing asset / storage denial | Graceful fallback or useful error; no blank screen or uncaught exception. |
| T19 | P0 | Safety defaults | Advanced drills off, small-step/space guidance, stationary mode; pause accessible. |
| T20 | P1 | Advanced skills | Opt-in only; distinct correct trajectories and pose, valid transitions. |
| T21 | P1 | Local progress | Refresh persists intended settings; reset works; no personally identifying information stored. |
| T22 | P1 | HTTPS production host | Valid static paths, mobile browser launch, audio, reload, update behavior. |
| T23 | P1 | Offline/PWA (if implemented) | First online load, offline relaunch, cache updates and fallback; verify real supported devices. |
| T24 | P0 | Performance and lifecycle | Measure frame times, memory, resize and repeated sessions; target smooth 60 fps or usable quality fallback. |
| T25 | P0 | Reduced motion / accessibility | Static or gentle motion option, visible labels, keyboard setup/controls, cues not color/audio dependent. |

## Suggested automated matrix

Desktop Chromium: complete smoke and timing suite; Firefox and WebKit: core smoke if available. Phone emulation: 390×844 and rotated 844×390, plus smaller screen. Real iPhone Safari/Chrome: manual launch via HTTP(S) URL, audio, orientation, pause/resume, completion. Emulated WebKit is not a physical iPhone. Test LAN separately from hosted HTTPS. Also test mute and low-performance settings.

## Child playtest (manual, parent-led)

Start with a very short level. Observe whether the child understands left/right and when to step versus stay still; can see and copy stance/ball motion; anticipates next action; enjoys music; asks to continue or loses interest. Ask simple questions: “What was fun?” and “What was hard to follow?” Stop if uncomfortable or frustrated. Record only useful qualitative feedback, no camera recording or personal information required. A successful automated run is not proof of child engagement.

## Test report template

```text
Build / commit:
Environment / browser:
Viewport / physical device:
Automated commands and results:
Manual tests and results:
Failed tests / reproduction:
Known limitations / not tested:
Child feedback (if actually collected):
Next change:
```

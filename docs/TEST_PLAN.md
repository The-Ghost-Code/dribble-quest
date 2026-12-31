# QA and validation plan

## Free Throw Challenge

The court map update passed the production build, 25 unit tests and 26 browser checks in headless Edge 159.0.4402.78 on Windows. The 390 × 844 check verifies the free-throw marker on the first turn, handoff, undo and finish, and checks that the map stays hidden in Bump. See `test-results/free-throw.png`. Physical phone and family playtesting remain open.

The production build, 25 unit tests and 26 browser test entries passed on Windows with Node.js 24.18.0 and headless Edge 159.0.4402.78 using SwiftShader. Unit tests cover 10, 25 and 50 shots per player, ties and a solo set with no makes. At 390 × 844 the touch test checks both entry points, a five-shot set, saving and reloading, undo across a handoff, a tie and a corrected final score. Physical phone, TV and family playtests remain open.

## Half-court shot charts

The production build, 24 unit tests and 25 browser test entries passed with Node.js 24.18.0 and headless Edge 159.0.4402.78 on Windows with SwiftShader. The 390 × 844 touch test selects a PIG spot, checks that a matching shooter cannot change it, and verifies the same location after rotation to 844 × 390, reload and undo. It also checks arrow-key selection and clearing the spot. Unit tests cover handoffs, retries and proof shots. The Around the World check starts six players on one spot and verifies their positions on the return leg. See `test-results/pig-spot.png`, `test-results/world-group.png` and `test-results/world-return.png`. Physical phone, TV and family playtesting remain open.

## Family scoreboard update

The production build, 23 unit tests and all 24 browser test entries passed with Node.js 24.18.0 and headless Edge 159.0.4402.78 on Windows with SwiftShader. Run `npm.cmd run build`, `npm.cmd test` and `npm.cmd run test:browser`.

The 390 × 844 touch test swipes inside PIG and at the bottom of the board, checks the page scroll position, switches between saves, and clears finished results after confirmation. At 844 × 390 the original single-game save restores its shot clock, match clock and undo. Around the World tests check both miss rules, the return route, and a second try after reloading. The phone screenshot is in `test-results/world-return.png`. Physical phones, TVs and a family playtest remain open.

## Court themes and family practice

On Windows, 14 unit tests check the lesson clock, ball paths, rewards, and both hands in Eyes Up. The production browser suite runs in headless Edge 159.0.4402.72 with SwiftShader. The new 1280 × 720 scenario selects Creature Cove, reloads, starts from the family playbook, checks both sets of shape cues, moves into Rookie Forest, and shoots on Starlight Stage. Existing tests exercise emulated phone touch and rotation. Physical phone, TV, and child-and-grandparent practice still need observation.

## Follow-the-coach shooting and mirrored drives

- Unit tests compare half-second adventure contacts with slower practice contacts, check both hands, and verify that the lead foot moves after release while the other foot stays planted. They also check shot placement, guide-hand position, wall stance, and continuous transitions through the added routines.
- The production browser suite checks the release highlight, Garden Hoops completion and gems, the transition to Neon Switch, the left-foot cue, both practice entries, the wall option, and the expanded shop. Verification uses Node.js 24.18.0 and headless Microsoft Edge 158.0.4370.45 on Windows with SwiftShader. Desktop checks use 1280 × 720. Phone and rotated layouts use emulation and the timing checks use a simulated clock.
- Family checks still open include whether the real bounce pace feels natural, whether the child recognizes the fake and mirrors the correct first step, and whether the cues are readable on a physical phone or TV.

## Shooting adventures and gem shop

- Unit coverage checks that a shot follows the gather and two-foot landing, reaches the actual hoop or wall coordinate, and returns smoothly for the next rep. It also checks planted feet in wall mode, gem balances, ownership, and equipping after reload.
- Production Edge browser tests exercise Hoop Harbor, a Rooftop Rally run configured for a foam ball and wall, and the standalone Wall Shooting drill. They cover receiving adventure gems, buying and wearing a hat, browser reload, and the independent soundtrack and effect controls. The recorded tracks are decoded and started from local production assets.
- Desktop layout was checked at 1280 × 720 in headless Edge 158.0.4370.45 on Windows. Touch and landscape checks use emulation. Wall clearance, actual shot form, fit for device speakers, and whether the drills are fun still need a family playtest.

## Faster cadence, Lantern Summit, and coaches

- Unit checks exercise the new adventure clocks and floor contacts, shorter 0.36-second one-hand and 0.45-second crossover flights, the forward-right drive, and the continuous left-hand bounce into right-hand crossover after the pump fake.
- Production Edge checks exercise both faster existing adventures, Lantern Summit, both fake sequences, a coach unlock after two adventure finishes, selection surviving reload, and playback of both Creative Commons recordings. Phone checks use an emulated 390 × 844 viewport rotated to 844 × 390. Browser timing checks advance a simulated clock.
- Verification uses Node.js 24.18.0 and headless Edge 158.0.4370.45 on Windows. Actual training pace and technique still need a family playtest on a physical device.

## Practice court and faster dribbles

- Unit checks cover the shorter ball flight, one-beat practice crossovers, floor contacts, both-feet landing at the same instant, smooth transitions, and ball release before the first step in the fake-pass drill.
- The production browser exercises select and play both court drills, check the jump-stop gather/hold/reset cues and the fake-pass, step and pump-fake cues, and confirm that practice completion leaves adventure rewards alone. Desktop checks use headless Edge on Windows through the 1280 × 720 viewport with a simulated session clock.
- The bundled soundtrack playback is tested with the genuine MP3 decoded in the browser. A physical-device and child playtest remain open.

## Jersey rewards and soundtrack

- Unit checks cover the 1, 3 and 10 finish thresholds, locked selection, reloading saved progress, and the in-memory fallback when browser storage is blocked.
- The browser suite checks that quitting or restarting adds no finish, a completed round unlocks Neon, and equipping a jersey updates the coach and survives reload. It also checks the first reward and touch-to-equip flow in an emulated 844 × 390 layout.
- The audio test checks gesture-triggered preview, playback of the bundled Cipher recording, switching to Trail Beat, pausing and resuming at the current recording position, and independent music and sound-effect settings. It instruments the browser’s Web Audio nodes. Listening quality and engagement are for a parent-led playtest.
- Verification uses Node.js 24.18.0 and headless Microsoft Edge 158.0.4370.45 on Windows. Physical phones and TVs have not been tested with this update.

## Crystal Canyon second lesson

- Build and environment. Node.js 24.18.0 and headless Microsoft Edge 158.0.4370.45 on Windows, with SwiftShader. The production build passes type-checking and bundles both levels.
- The unit suite verifies Crystal Canyon’s 50-second schedule, two contacts per direction, turn order, both hands, continuous hand and ball positions, and planted feet in stationary mode. In small-step mode it checks alternating foot lifts and alignment with each planned landing marker.
- The production browser suite checked level selection, stationary and opt-in step cues, the hand transfer, finish and return to setup at 1280 × 720. It also checked the new lesson’s cue and count layout at an emulated 844 × 390 viewport. Rookie Forest, audio, pause and the WebGL fallback passed their existing checks. There were no page errors or missing assets during the suite.
- The stationary placement review checked the new side view and floor markers at both viewport sizes. Unit tests check that the floor markers match the actual contacts and that the two spots are at least two ball diameters apart in the animation.
- Physical iPhone or TV tests, a child playtest, and exercise technique review are pending. Crystal Canyon’s browser timing checks advanced a simulated clock.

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

## Family profiles and try-on previews

Windows production Edge checks cover completing Stoplight Jam, buying shoes, trying on a locked outfit, turning the model, switching players, saving a nickname, reloading inventory, decoding a personal song, and the three-shot practice flow. Unit coverage includes continuous transitions between the stop signals and the shooting stance. Physical phones, TVs, speaker playback and child engagement still require a family playtest.

## Player entry and narrow setup layout

The browser suite exercises the opening player picker, separate profile balances, the shop button beside the court at 805 CSS pixels, and two adventure finishes for a 10-gem item. Unit coverage checks old and new finish values together.

## Numbers prize and family games

The unit suite covers all three final-letter rules. Edge production checks exercise the numbers cues on both hands, locked prize preview, awarding and equipping the jersey, a custom PIG word with Prove It, reload and undo, and an observed Skills Lab rep. Shooting and ball-handling instructions still need a real-ball playtest.

## Coached between-the-legs and behind-the-back drills

Unit tests check the mirrored ball paths at floor contact, the lead foot, and continuity between setup, bounce, and catch. Edge checks the Skills Lab entry point, side-rear view, slow demonstration, practice cue, and both jersey unlocks. Test the foot placement and pace with a real ball before making any claims about skill improvement.

## Coached passing

Unit checks verify grip height, right and left setup, floor impacts, and continuous transitions. Edge checks the Skills Lab route and the demo, practice, and jersey unlock for each pass. The family can review whether the pass cue and return give a player and partner enough time with a real ball.

## Cone practice

Unit tests check both sides, clearance from the cone, the gather before each shot, and planted feet with the wall option. Edge checks the guided turn, stop, shot, and jersey. Real-ball cone spacing and ease of following the route still need a family playtest.

The later cone tests check the animated partner pass path in Curl, Catch & Shoot, the return direction in Cone Line Out and Back, and prize unlocks for all three added routines. PIG checks cover starting music, awarding the letter callout on Prove It, and clearing it on undo. Voice playback depends on the device’s installed local English voices.

PIG also has a phone-width check for the shot clock. It covers picking a limit, pausing and resuming, reaching zero without changing the score, resetting on a made shot, and remembering the limit after a reload.

The PIG save check scores a shot, saves mid-countdown, reloads, and confirms the same turn and time stay paused. The speech check captures the browser utterances in order. Actual sound depends on the phone’s browser speech support and volume.

The family game checks cover named players, Around the World spot progress, Bump rotation and elimination, and reopening each save on a phone-width viewport. The character check saves a model, name, and trim, reloads, and switches usernames to check isolation.

PIG game-clock checks cover elapsed time across shots, restoring the paused time and turn after reload, and a match limit reaching zero with scoring unchanged. The character persistence check uses a Portland tribute model.

The phone-width PIG setup check exercises built-in word buttons, custom entry, letter counts in the round, and the preset selection after reopening the saved game and choosing New game.

The phone-width Character Studio check compares the five Court Critters and Quarry Crew portraits, checks a custom trim in the preview, and reloads to verify the saved model, nickname, and trim. Portrait screenshots are written to `test-results/`.

# Proposed Version 5 architecture

## Technical decision

The HomeHub-hosted build supplies a parent-selected child and a storage adapter for adventure progress, unlocks and character settings. Standalone play continues to use its existing player picker and browser storage. HomeHub opens a separate save per child, and the game reads that save before initializing the scene.

Keep browser deployment. HTML is the application shell, JavaScript/TypeScript drives gameplay, and a real WebGL scene (Three.js proposed) renders the world. A full Unity/Unreal project is not necessary for the first 3D level. Vite is proposed for local development and bundling. These are architectural recommendations, not installed dependencies or fixed versions. Verify current compatible package releases when initializing. Prefer bundled local assets over runtime CDN dependency.

## Suggested layout after implementation

```text
DribbleQuest/
  AGENTS.md, README.md, design documents...
  legacy/                 # preserved original code
  examples/               # content reference
  package.json
  package-lock.json
  index.html
  src/
    main.ts               # composition root
    core/session.ts       # authoritative timeline/state machine
    core/clock.ts         # timing, pause, resume, seek
    content/schema.ts     # validation and drill definitions
    content/levels/       # authored routines
    training/drills.ts    # coaching metadata and cue resolution
    animation/rig.ts      # skeleton or procedural rig
    animation/ball.ts     # continuous trajectory and contact events
    animation/skills.ts   # poses, transitions, footwork
    world/scene.ts        # terrain, lighting, camera
    world/targets.ts      # target approach and reaction
    audio/engine.ts       # audio clock, mixing, scheduled cues
    ui/                   # setup, HUD, menus, finish
    storage/progress.ts   # optional local settings/progress
  public/assets/          # licensed art/audio and manifest
  tests/unit/
  tests/e2e/
```

## State and clock

Use explicit states `setup`, `loading`, `countdown`, `playing`, `paused`, `finished`, `error`. Model timeline in beats with absolute start/end offsets; use an authoritative monotonic session clock or audio transport when active. Derive cue, pose, ball and targets from the same beat, not separate timers. Web Audio scheduling may use a small look-ahead window; cancel future scheduled events on pause/exit and resume from the same logical beat. Handle muted/unavailable audio with monotonic timing. Backgrounding auto-pauses; do not consume unseen drills. Clamp only visual interpolation as needed, not logical elapsed time. One requestAnimationFrame loop; dispose on exit/restart. Deterministic seed for decorative targets if desired.

## Movement/impact design

Use a coordinate convention (e.g., avatar local +X = its right, +Y = up, +Z = forward; convert to renderer camera consistently). Test the camera mapping. Define each drill as a timed pose and ball curve with named events (`release`, `floorContact`, `receive`, `gather`, `takeoff`, `landBoth`, `reset`). For dribbling, ball follows hand release, curved flight to floor contact and return to receiving hand; continuous position across segments. On an impact, use that same evaluated floor-contact position to place the target and particles. Spawn targets farther along the path and approach their predetermined contact point. Do not move the ball to collide with targets. Blend pose and ball transitions, using explicit gather/reset segments where needed. Keep physical ball scale consistent. No abrupt lateral snap or crossing through the torso. For jump stops, use a planted contact pose and aligned pads; no endless repeated jumping.

Use procedural rig or suitable licensed animation initially, but require a plausible demonstration. Start with lower complexity geometry and strong animation. Full physical rigid-body simulation is optional; deterministic authored trajectories may be better for synchronization.

## Content model

The example JSON contains a schema version, BPM, beat length and ordered segments with IDs, skills, hand and cue. Validate allowed skill names, positive integer durations, total beat count, required hand values, no impossible transitions, and advanced skills gated by difficulty. Separate lesson data from per-skill phase implementation. Time-to-beat conversion = seconds × BPM / 60. Use scheduled events rather than frame-dependent random choices. Preview cues resolve from the next segment.

## Audio

Use a music transport with known BPM and loop points. Separate gain buses for music, sound effects and voice. User clicks Start to unlock audio. Use decoded buffers or suitable media playback; avoid excessive oscillator nodes or clipping. Audio failure must not stop gameplay. See asset guide. Human voice clips are preferred but not supplied; do not promise them without assets. Use cues/captions and optional click/chime fallback. TTS is optional and off by default if retained.

## Device compatibility and deployment

Dev server served on localhost; LAN testing only when intentionally enabled. Build static production output with a configured base path for chosen host. HTTPS deployment for mobile and optional PWA service worker. Cache versioned assets; verify updates and avoid stale builds. No server-side account required. Safari mobile may lack fullscreen or restrict audio; support normal viewport landscape and touch controls. Test physical device separately. Use quality tiers, limit device pixel ratio, reuse meshes/instancing, cap particles, dispose GPU resources, and provide clear fallback for unsupported WebGL.

## Testing architecture

Unit-test beat boundaries, transition validity, pause/resume, segment lookup and contact curves. Browser E2E checks user flows, viewport, console, asset loading, audio fallback and deterministic session progression. Expose test-only timeline controls if necessary without affecting production. Human review animation at normal/slow speed and test on actual target devices. See docs/TEST_PLAN.md.

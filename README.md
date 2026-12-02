# Dribble Quest

**A basketball tutorial and training game, played with a real basketball.**

Follow a basketball coach through a moving block forest. The first lesson teaches stationary left- and right-hand dribbling and a slow crossover.

## Play Rookie Forest

Use Node.js 22.12 or newer and a current browser with WebGL 2. From the project folder on Windows, run:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the local URL printed by Vite, usually [127.0.0.1:5173](http://127.0.0.1:5173), and select **Start adventure**. The lesson takes 45 seconds at 80 BPM. It opens with a four-beat count, practices each hand, previews and demonstrates the crossover, then ends at the forest gate. A mirrored front view shows the path of the ball during the crossover. There are no inputs required during the drill. The level completion screen reflects time in the lesson. The app has no movement sensing.

**Sound & motion** has separate controls for the original synthesized beat, bounce sounds, and optional offline device speech. Device speech starts off. Reduced motion freezes scenery travel, keeps upcoming targets near the bounce point, and replaces moving sparks with a ring. It follows the operating-system preference by default. The renderer lowers its 3D resolution automatically if frames repeatedly take too long. Use **Pause** or press **Escape** to pause. Switching away from the page pauses the lesson until you resume.

For a phone on the same trusted home network, use `npm.cmd run dev -- --host 0.0.0.0` and open the printed **Network** address in the phone’s browser. This development server is for the local network. The game has not been published.

## Build and test

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run test:browser
```

`npm.cmd run preview` serves the static production build in `dist/`. Browser tests default to installed Microsoft Edge and also accept a Chromium executable through the `BROWSER_EXECUTABLE` environment variable. The tests use a temporary localhost preview server and save reference screenshots in `test-results/`.

The initial milestone is the short Rookie Forest lesson. The three-minute lesson in `examples/` and its forward/retreat and jump-stop drills are future content. The procedural art, ball and jersey textures, and synthesized music and effects are original to this project. The default lesson uses captions and chimes, with no recorded narration. See the [asset notes](docs/ASSETS_AUDIO.md) and [test report](docs/TEST_PLAN.md#rookie-forest-short-lesson).

## Play the legacy prototype on Windows

Open `legacy/v4/index.html` in Chrome or Edge, not a file preview. Alternatively, from the project root with Python 3 installed:

```powershell
python -m http.server 8000
```

Visit `http://localhost:8000/legacy/v4/` in a browser. To test on another device on your trusted home network, use the computer's LAN IP in place of localhost and allow the server through the private-network firewall only if necessary. This is a development server, not a production host. Do not expose it to the internet. On iPhone, open the URL in Safari or Chrome instead of opening a raw HTML attachment. LAN access depends on network/firewall configuration; some APIs require a secure context.

## Documents

| File | Purpose |
|---|---|
| `START_HERE_CODEX.md` | First task prompt and workflow |
| `AGENTS.md` | Repository-level instructions for coding agents |
| `REQUIREMENTS.md` | Product scope, priorities and acceptance criteria |
| `GAME_DESIGN.md` | Training-first gameplay, screen layout, choreography and worlds |
| `BASKETBALL_TRAINING.md` | Skill definitions, coaching and progression |
| `ARCHITECTURE.md` | Proposed Three.js architecture, timing, animation, audio and deployment |
| `ROADMAP.md` | Milestones, exit gates and deferred work |
| `docs/USER_FEEDBACK.md` | Original feedback and decisions versus proposals |
| `docs/LEGACY_REVIEW.md` | What exists and technical observations |
| `docs/TEST_PLAN.md` | Browser, device, timing, animation and playtest coverage |
| `docs/ASSETS_AUDIO.md` | Art, music, narration, provenance and licenses |
| `examples/rookie-forest.json` | Proposed complete 3-minute level data |
| `legacy/` | Original prototype sources (not a production dependency) |

## Principles

- Make practice clear, fun and safe for a six-year-old.
- No screen interaction during drills; no camera needed.
- Real basketball technique comes before visual effects.
- Do not claim to detect successful movements unless detection exists.
- Prioritize one genuinely fun level over shops, rewards and dozens of worlds.
- Test on a browser and eventually a physical iPhone; report exactly what was tested.


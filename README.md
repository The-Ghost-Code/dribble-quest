# Dribble Quest

[Play Dribble Quest on GitHub Pages](https://the-ghost-code.github.io/dribble-quest/) or use the [OpenAI Sites family link](https://dribble-quest-family.gauzydart9.chatgpt.site). Each browser saves player profiles and gems separately for each site address.

GitHub Pages serves the built files from the root of the `gh-pages` branch. A change to the app source needs a fresh production build and a publish to that branch.

Signed-in HomeHub checks the GitHub Pages release each time you open Dribble Quest. Reopen the game after publishing to get the latest version. If the release is unavailable, HomeHub uses its packaged copy. Keep the production HTML, hashed assets and HomeHub player adapter together when changing the build.

**A basketball tutorial and training game, played with a real basketball.**

Follow a basketball coach through moving block worlds. Start with stationary hand control and a slow crossover, then practice controlling the ball while changing direction.

## Play Dribble Quest

Use Node.js 22.12 or newer and a current browser with WebGL 2. From the project folder on Windows, run:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the local URL printed by Vite, usually [127.0.0.1:5173](http://127.0.0.1:5173), choose a level, and select **Start adventure**.

- **Rookie Forest** is 36 seconds at 100 BPM. It opens with a four-beat count, practices each hand, and demonstrates a crossover in a mirrored front view.
- **Crystal Canyon** is 40 seconds at 90 BPM. With feet planted, use the same hand for two bounces ahead of your toes and two beside your knee. The side view and two floor markers show both spots. In a clear space, check **Use small forward and back steps** to follow the coach’s two steps forward and two back.
- **Lantern Summit** is 36 seconds at 100 BPM. Light the summit lantern by alternating one-hand dribbling and quick crossover blocks on a twilight trail.
- **Hoop Harbor** links two dribbles, a gather, a jump stop, and a shot. **Rooftop Rally** adds a pass fake and a drive. **Garden Hoops** practices the close-range set shot. **Neon Switch** opens with a right fake and left-hand drive and then goes the other way.
- Shooting adventures use a 120 BPM coaching beat. Match each bounce, stop, and release with the coach. **Shoot** lights up at release, and there is time between reps to retrieve the ball. Use **Foam ball and wall** for a planted-feet version with the same rhythm. Pick a bare wall with a grown-up and keep the area clear.

The **Practice drills** group teaches the movements on a stationary court. The shooting drills use 72–74 BPM and give each setup and release more time.

- **Eyes Up** gives four settling bounces before a pair of number calls on each hand. Try on the Number Scout Jersey before playing, then finish one round to unlock it. After the lesson, **Try Rookie Forest** carries the player into the first adventure. Form Shooting leads to Garden Hoops and Drive and Shoot leads to Neon Switch.

**Play PIG / HORSE** opens a full-screen board on phones. Choose **New game** or resume any saved game. Pick a built-in word or type a custom word with 2–10 letters. Enter two to six names, then record makes and misses. Choose whether the setter must prove the final letter, the matching player gets another try, or the last letter takes effect immediately.

The setter can tap the court to mark a shot or use the arrow keys to move the marker. A make locks the gold ring for every copy, retry and proof shot. A miss by the setter lets the next player pick a spot. The chart shows recent marked makes as green dots and misses as red crosses. You can also keep score without marking spots. Saves and undo preserve the selected position.

**All games** shows unfinished games and a history of completed games with the winner, date, and each player's letters. Select a result to review it or undo the last shot. **Clear history** asks for confirmation and removes finished games only. The browser stores these games together for the family at the current site address. Older single-game saves open in the same list.

**Around the World** shows every player's next spot on a half-court map. Match the colored player numbers to the names below. The gold ring marks the next shot. Choose a 2-point or 3-point arc from left corner through left diagonal, middle, right diagonal and right corner. Add a left and right lay-in for seven spots. **Out and back** reverses the route after the last spot, for nine makes or thirteen with lay-ins. Use a distance where each player can shoot comfortably.

A make advances the shooter. With **One shot**, a miss passes the turn and the shooter keeps their spot. With **Two shots**, the shooter gets another try. A second miss sends that shooter back to the start and passes the turn. **Save & exit** keeps the route, turn, and retry state.

**Free Throw Challenge** is available from setup and Skills Lab. Choose one to six players and 5, 10, 15, 20, 25, 30, 50 or 100 shots each. Names are optional. The gold ring marks the center of the free-throw line and shows the current shooter’s number. Tap **Made it** or **Missed** after each throw. Each player takes their full set before the next player starts. The most makes wins, and players tied for the top score share the win. **Undo** corrects the last shot, even across a turn change. **Save & exit** keeps your place in this browser.

**Bump / Knockout** has its own local scoreboard and **Save & exit** control. The board shows the first two shooters and the line order. A make by the trailing shooter puts the lead shooter out. Start with three to six players and use the non-contact rules.

Open **My Character** to name your character, choose from original characters and basketball tributes, or use your coach from the wardrobe. You can preview the character with their current gear and choose a custom trim color. The name, model, and trim save separately for each username in that browser.

**Court Critters** includes Skipper the Hound, Fizz the Spark Squirrel, and Ripple the Reef Frog. **Quarry Crew** includes Moss the Stone Golem and Lantern the Cave Explorer. All five are available immediately through the Character picker.

**Skills Lab** has practice games for between-the-legs and behind-the-back dribbling, five kinds of passing practice, and close-range shooting. Use the rep counter after watching the player perform each move, or track the five makes in Around the World. Bump uses a non-contact version of Knockout, and Tennis Ball Toss is marked advanced. Listed videos open the Jr. NBA demonstrations.

**Tunnel Challenge** and **Behind-the-Back Switch** also have playable coach-led lessons. Open them from Practice drills or use the coached drill button in Skills Lab. The coach demonstrates each side before four alternating practice reps. Try on the Tunnel Bolt Jersey or Orbit Ace Jersey before starting, then finish the matching lesson to unlock it in the Gem Shop.

The same menu includes **Wall Bounce Pass**, **Chest Pass**, **Overhead Pass**, and **One-Hand Bounce Pass**. Each starts with a slow demonstration and follows with four practice passes. The one-hand lesson demonstrates both hands. Try on the Wall Rally, Assist Captain, Skyline, or Precision jersey before the matching round. Use a foam ball and an approved wall for Wall Bounce Pass, and bring a partner for the other three.

The playable cone drills are **Cone Turn & Shoot**, **Cone Line Out and Back**, **Two-Cone Gates**, and **Curl, Catch & Shoot**. Each shows both sides before the follow-along reps and previews a jersey you can earn by finishing. For Curl, Catch & Shoot, have a partner stand beside the shooting spot with the ball. Use the foam-ball wall option for planted-feet catch-and-shoot practice with a partner.

During **PIG / HORSE**, use the large **Made it** and **Missed** buttons or press **M** and **X**. Optional music loops the included Shiny Tech recording while the board is open. The letter callout shows who got a letter and can read it aloud when an English device voice is available locally.

The PIG shot clock is optional and offers 10, 15, 20, or 30 seconds per shot. It restarts after a make or miss and says “Three, two, one, time’s up” when **Speak countdown** is on and browser speech is available. **Save & exit** preserves the game, undo history, and both paused clocks in the current browser. Open **Play PIG / HORSE** and select the saved game to pick up where you left off.

PIG also has a **Game clock** for the whole match. It counts up by default or counts down from 3, 5, or 10 minutes. It keeps running between shots and pauses on Save & exit. When a game limit ends, the score stays on screen so players can choose how to finish.

- **Jump Stop** practices one dribble, a two-hand gather, a tiny hop and two-foot landing, a hold, and a reset. The no-hop option is to keep both feet down and bend your knees along with the coach.
- **Basketball Fakes** shows the shoulder turn and ball fake both ways, releases the ball before the first drive step, and practices a pump fake into a crossover. The coach gathers and resets between reps.
- **Wall Shooting** repeats the dribble-and-shoot sequence and practices the pass fake into a shot, with a foam ball and planted feet.
- **Form Shooting** isolates foot setup, shooting hand, guide hand, release, and follow-through.
- **Drive and Shoot** breaks down the fake, first step, two-foot stop, and shot on both sides. The shot demonstration uses the right hand after either drive.

Ordinary floor contacts are 0.50 seconds apart in shooting adventures, 0.60 seconds apart in Rookie Forest and Lantern Summit, and about 0.67 seconds apart in Crystal Canyon. The ball spends about 0.32 seconds in flight per one-hand dribble in shooting adventures and 0.36 seconds in the other lessons.

The levels run hands-free after Start. Completion reflects time in the lesson. The app has no movement sensing.

Choose **Classic**, **Creature Cove**, or **Starlight Stage** below the preview. The cove has rounded islands and original pond creatures. The stage has speaker stacks and colored light bars. The court choice works with every lesson and is saved on the device when storage is available.

Finish any adventure to earn **5 gems**. The **Gem shop** has jerseys, shorts, sneakers, outfits, hats and Coach Bolt, including the Garden Jersey, Arcade Shorts, Sunset Kicks, and Cloud Crown. Ownership and equipment are saved in this browser. Previously awarded gems keep their original value. The existing Neon, Sky, Sunburst, Ace and Crystal milestones are still available under **Jerseys & coaches**, and all adventures are open from the start.

**Shiny Tech** is the default soundtrack. Choose **Shiny Tech II**, **Realizer**, **Cipher**, or **Trail Beat** under **Sound & motion**. Use **Preview music** in setup to hear the selected track. The produced tracks use a multiple of the coaching tempo that stays close to the original recording. Music, play sounds, and optional offline voice have separate controls. [Music credits](docs/ASSETS_AUDIO.md#soundtrack-recording)

Reduced motion freezes scenery travel, keeps upcoming targets near the bounce point, and replaces moving sparks with a ring. It follows the operating-system preference by default. The renderer lowers its 3D resolution automatically if frames repeatedly take too long. Use **Pause** or press **Escape** to pause. Switching away from the page pauses the lesson until you resume.

To test local changes on a phone on the same trusted home network, use `npm.cmd run dev -- --host 0.0.0.0` and open the printed **Network** address in the phone’s browser.

## Build and test

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run test:browser
```

`npm.cmd run preview` serves the static production build in `dist/`. Browser tests default to installed Microsoft Edge and also accept a Chromium executable through the `BROWSER_EXECUTABLE` environment variable. The tests use a temporary localhost preview server and save reference screenshots in `test-results/`.

The three-minute adventure in `examples/` is future content. See the [family wishlist](DRIBBLE_QUEST_WISHLIST.md) for planned lay-in and indoor passing practice, the [asset notes](docs/ASSETS_AUDIO.md) for credits, and the [test report](docs/TEST_PLAN.md) for verification.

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
| `DRIBBLE_QUEST_WISHLIST.md` | The family’s requests, playtest feedback and future drills |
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
- Add levels when they teach a new skill and can be tested with a child.
- Test on a browser and eventually a physical iPhone; report exactly what was tested.


## Family players and fitting room

Type a username on the opening screen. Enter the same username on the same browser and site to resume. Use Switch player to enter a different name. Existing players can use their old nickname or open Find an older player. Each username has its own finishes, balance, purchases and equipment. The wallet shows the active player and their balance in setup. Try on any shop item to see it on the coach before buying. Two Stoplight Jam finishes earn enough for Lava High-Tops. Open What to watch for on the lesson screen to check a real rep together. Gems recognize finishing the round. Freeze Frame and the family playbook teach close-range shooting through three focused reps and optional Jr. NBA videos. Under Sound & motion, choose a playable audio file under 32 MB to use your own song for the current session. Video links open the publisher’s website. Personal audio plays locally at its original speed.

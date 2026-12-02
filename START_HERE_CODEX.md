# First Codex task

Copy the text below into a new Codex conversation after opening this project folder.

---

Read AGENTS.md, README.md, REQUIREMENTS.md, GAME_DESIGN.md, BASKETBALL_TRAINING.md, ARCHITECTURE.md, ROADMAP.md, docs/USER_FEEDBACK.md, docs/LEGACY_REVIEW.md, docs/TEST_PLAN.md and docs/ASSETS_AUDIO.md. Inspect the actual legacy/v4/index.html source and examples/rookie-forest.json. This is a basketball tutorial/training game for my six-year-old, with a Minecraft-inspired world, Subway Surfers-style moving scenery and Just Dance-style timed cues. The previous versions were not engaging enough. I want smoother, more realistic basketball motion, built-in enjoyable music, non-robotic instructions, and actual basketball drills including controlled forward/backward dribbling, crossovers and jump stops. Between-the-legs and behind-the-back should be available as optional later skills.

Begin Version 5 in a new application under the project root. Preserve legacy sources. Use a modular browser-based 3D approach (Three.js, TypeScript, Vite are proposed; verify current compatible versions). Start with a small but visually convincing and playable Rookie Forest vertical slice, then implement the three-minute choreographed lesson. Do not spend the first milestone on shops, bosses, login, camera tracking or a large world selection. Implement a realistic continuous ball path tied to the player's actual pose; impacts must follow the ball, never teleport the ball to the target. Include upcoming cues, beat-synchronized prompts, a mirrored coach/demonstration view where useful, and safe small-step or stationary alternatives. Use original or properly licensed art/audio; do not pretend synthetic speech is recorded human narration.

First summarize the implementation plan and assumptions briefly, then implement the first milestone, run builds and automated browser tests, and provide exact run commands and an honest report of results. Work incrementally, fix failures, and leave the project in a runnable state. Use the requirements and test plan as acceptance gates. If an asset or tool is unavailable, use a clearly labeled fallback and document the limitation. Do not block on ordinary implementation choices. Ask only about consequential product decisions that cannot reasonably be resolved from these files.

---

## Suggested follow-up workflow

- Run the local development server and open the game on a computer; try it with your child.
- Share what he liked, what confused him, and which moves were difficult.
- Have Codex adjust one short routine, then test again.
- After a successful desktop playtest, test on a real iPhone using a hosted or LAN URL.
- Use Git commits per milestone; keep dependency lockfiles and document changes.

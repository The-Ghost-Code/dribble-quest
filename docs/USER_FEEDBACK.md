# User feedback and decisions

Collected from the Dribble Quest conversation. Direct quotes reflect the user's feedback; proposed implementation choices are separated below.

## Original request

The user described a dribbling app for a six-year-old who likes Minecraft and Pokémon. They referenced active YouTube videos where music plays and children dodge, run or jump to match the show. They wanted that concept applied to basketball dribbling and jump stops.

## Prototype history

- V1: automatic basketball cues, multiple themed worlds, music and rewards.
- V2: added proposed boss battles, collectibles, shop, animated coach, daily quests and cooperative mode. User reported HTML buttons did nothing on iPhone; they opened the HTML in file preview, not a browser. A separate browser-fix revision was created. Proper browser hosting became an important requirement.
- V3: prioritized moving lava trail, approaching targets, bug smashing and two-foot jump stops. User wanted the screen to feel like it was moving. They suggested dribbles smash bugs, crossovers smash a bug in the middle and a jump stop land on two rocks above lava.
- V4: improved shading, smoother motion attempts, synthesized music, optional voice and additional moves. The user's feedback on the earlier game was: “The app was okay but can we make it a little more realistic. Also could we have some music built in and the voice sounded very robotic. My kid didnt want to play. When he smashes the bug the ball like oddly shifts to the side.” They also suggested “two dribbles forward two dribbles backward,” between the legs and behind the back. This feedback preceded V4; no successful playtest of V4 was reported in the conversation.

## Most important clarified direction

User: “I think the game is a basketball tutorial training game with just minecraft themes for the background and like what your running/playing in and the subway surfers is good because that is what we are doing we are moving and the just dance I guess for like the right left stuff.”

Interpretation: real basketball training is central, theme is backdrop, motion is immersive, and cues are choreographed. Do not prioritize monster battles or shops over a high-quality basketball demonstration and engaging routine.

## User-established requirements

- Real basketball, child follows screen rather than touching it during practice.
- More convincing motion and visuals; continuous moving scenery.
- Fix unnatural side shift during bug smash.
- Built-in enjoyable music; robotic voice is undesirable.
- Left/right dribbling, crossover, jump stop, forward/backward two-dribble patterns, and optional between-legs/behind-back progression.
- Browser/phone compatibility matters; HTML is acceptable if it works.

## Proposed, not yet approved as final

Three.js/TypeScript/Vite, original voxel world and avatar, natural recorded cues, 80 BPM three-minute beginner level, teaching mode and free practice, optional parent settings, mirrored demonstration, local progress, hosted PWA, quality tiers, level names and phased roadmap. The assistant proposed these to move the project forward; adjust with user feedback. No human voice recordings, licensed recorded music, real 3D assets or verified V5 implementation have been delivered in this handoff.

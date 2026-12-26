# Art, animation and audio asset plan

## Rookie Forest short lesson

| Asset | Source and use |
|---|---|
| Terrain, trees, beetles, gate, and effects | Original procedural geometry in `src/world/`, built for Dribble Quest with Three.js. |
| Coach, jersey number, and basketball | Original geometry and Canvas textures in `src/world/coach.ts`. |
| Music, bounce effects, and countdown | Original sequences and synthesis in `src/audio/sound.ts`. No recorded audio files ship with the lesson. |
| Optional device voice | Uses an offline English system voice when available. Voice starts off. No voice recording ships with the app. |

The app installs Three.js through the lockfile and includes its license in `public/THIRD_PARTY_NOTICES.txt` for distribution. The lesson downloads no art, fonts, speech, or audio from external services at runtime.

Crystal Canyon’s cliffs, crystal impact targets, floor marks and finish arch are original procedural geometry in `src/world/`.

The Neon, Sunburst and Crystal jersey designs are original to Dribble Quest. Their palettes and numbers live in `src/content/jerseys.ts` and their in-game textures are drawn by `src/world/coach.ts`. **Trail Beat** and the jersey reward chime are synthesized in the browser.

## Soundtrack recording

All four recordings are by Kevin MacLeod (Incompetech) and are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), which permits redistribution and adaptation with attribution. The game re-encodes stereo excerpts to 160 kbps MP3. Playback adjusts tempo and pitch by selecting the nearest supported ratio to the lesson tempo. Credits are included in-game and in the distribution notices.

- **Cipher**, ISRC USUAN1100844, 150 BPM, obtained December 4, 2026. The excerpt begins 25.60 seconds into the original. [Catalog entry](https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1100844) · [Original MP3](https://incompetech.com/music/royalty-free/mp3-royaltyfree/Cipher2.mp3)
- **Shiny Tech**, ISRC USUAN1100078, 138 BPM, obtained December 5, 2026. The excerpt begins 13.913 seconds into the original. [Catalog entry](https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1100078) · [Original MP3](https://incompetech.com/music/royalty-free/mp3-royaltyfree/Shiny%20Tech.mp3)
- **Shiny Tech II**, ISRC USUAN1100077, 138 BPM, obtained December 5, 2026. The 55-second excerpt starts at 13.913 seconds. [Catalog entry](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100077) · [Original MP3](https://incompetech.com/music/royalty-free/mp3-royaltyfree/Shiny%20Tech2.mp3)
- **Realizer**, ISRC USUAN1900024, 125 BPM, obtained December 5, 2026. The 55-second excerpt starts at 15.36 seconds. [Catalog entry](https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1900024) · [Original MP3](https://incompetech.com/music/royalty-free/mp3-royaltyfree/Realizer.mp3)

The Lantern Summit scenery and the Sky and Ace coach designs are original procedural assets in `src/world/` and `src/content/coaches.ts`.

Hoop Harbor, Rooftop Rally, the targets, Coach Bolt and the gem-shop gear are original procedural assets in `src/world/` and palettes in `src/content/shop.ts`.

## Visual direction

Creature Cove’s reedling and finling, rounded islands, and Starlight Stage’s speaker and lighting geometry are original procedural models in `src/world/courts.ts`.

Original voxel forest with grass blocks, stylized trees, stone, caves, crystal deposits, soft lighting and a clearly visible trail. Warm friendly color palette, readable avatar and basketball; keep backgrounds detailed enough to feel like a world but not distracting. A blocky character can still have realistic joint articulation and ball handling. Begin with original procedural meshes or verified licensed assets. Use actual 3D depth, not merely perspective-scaled 2D sprites.

## Animation

Choose a simple rig with articulated hips, knees, ankles, shoulders, elbows and hands. Author or obtain basketball-specific motions with usable licensing; generic run cycles alone are insufficient. Use IK/procedural constraints or authored clips plus explicit hand/ball contact events. Provide normal/slow demo mode. Review movement with basketball technique in mind.

## Music and voice

The user disliked robotic narration and requested built-in music. Prefer a genuinely enjoyable original or licensed instrumental loop at a known BPM; proposed starting tempo 80 BPM. Instrumental music should not drown out short instructional cues. Record short natural human voice clips if an authorized source is available (parent recordings could be an option). Captions always available. Until then, use clear visuals and gentle chimes, with optional synthetic music/TTS clearly labeled and robotic speech off by default. Do not claim an actual voice recording or recorded track exists in this package.

Potential voice cue script: “Ready?”, “Right hand”, “Left hand”, “Switch hands”, “Two forward”, “Two back”, “Jump stop”, “Hold”, “Great work”, “Reset”. Keep clips short enough for cue timing; avoid excessive narration. Normalize levels and test music ducking. Separate music/effects/voice toggles and volume. Do not use copyrighted commercial songs unless license permits distribution/use.

## Provenance requirements

For every external asset, record filename, creator/source URL, license/version, attribution requirement, modifications, redistribution permission and date obtained. Store licenses alongside project assets and include required credits. Do not scrape or bundle Minecraft/Pokémon/Subway Surfers/Just Dance assets or logos. Do not use unlicensed YouTube audio or videos as bundled content. Third-party references, if used later, need appropriate licensing and should not interrupt gameplay.

Suggested `assets-manifest.json` fields: `path`, `type`, `creator`, `source`, `license`, `attribution`, `modifications`, `redistributionAllowed`, `notes`.

## Delivery/performance

Bundle or serve compressed local assets (e.g. GLB, optimized textures, appropriate supported audio encodings); validate mobile browser decoding and asset paths. Avoid network dependencies at runtime where possible. Provide a loading indicator and missing-asset fallback. Start small; tune scene quality after real browser/device profiling.

The character studio’s Quarry Builder, Volt Hare, Tide Scout, and Clover Fox use original shapes built in the existing coach rig. Basketball tributes use original block-style models and neutral Dribble Quest gear. Player names and numbers serve as tribute references. No external character models, uniforms, or logos ship with the build.

Court Critters and Quarry Crew use original procedural geometry and palettes in `src/world/character-details.ts` and `src/content/coaches.ts`. They use the shared basketball rig and wardrobe.

# Game design — training-first adventure

## Experience

The player stands in a clear area facing a display, holding a real basketball. A block-style avatar guides the routine through a colorful voxel trail. The player follows its basketball movement, not a keyboard or touch control. Environment motion creates the feeling of traveling; stationary drills can still have moving scenery. Make it obvious when the child should physically step versus remain in place.

### Three design influences

- **Minecraft:** original blocky landscape, grass, trees, caves, lava, stone and crystals. No copied textures, skins or trademarks.
- **Subway Surfers:** third-person pursuit camera, visible approaching objects, smooth forward travel and satisfying reactions. Do not require a child to sprint in place or chase obstacles.
- **Just Dance:** authored rhythm sequences, current and upcoming moves, visual anticipation, repeatable choreography and a coach the child can imitate.

## Screen concept (landscape)

```text
+---------------------------------------------------------------+
| ROOKIE FOREST     1:42 remaining      Pause   Music / Voice   |
|                                                               |
|   block forest       distant approaching targets              |
|                         trail                                 |
|             left lane   center   right lane                  |
|                                                               |
|                3D player + basketball                         |
|           (rear view, same left/right as child)               |
|                                                               |
|  LEFT HAND   ● ● ○ ○    Keep your eyes up!                    |
|  UP NEXT:   [Right]   [Crossover]   [Jump stop]                |
+---------------------------------------------------------------+
```

Main camera behind the avatar aligns its left/right with the child's. Optional front-facing inset demonstrations must be mirrored and labeled so displayed left matches the child's left. Keep prompts clear and avoid placing them over the ball or feet. Use large pictograms alongside words. Preview next move at least two beats ahead; beginner transition blocks should give enough time to understand new motions.

## Core loop

1. Pick a short lesson, tempo and motion settings; clear the practice area.
2. Show a short move demonstration and four-beat ready count.
3. Follow authored sequences with cues and predictable beats.
4. Targets approach the contact point and react exactly at the animated contact.
5. Between patterns, give a short recovery/transition. Gather-and-reset after jump stops; do not imply illegal double dribbling as a continuous possession.
6. Finish with a friendly celebration, time practiced and lessons completed. Replaying is optional.

## Drill-to-world mapping

| Skill | Visual action | Implementation principle |
|---|---|---|
| Left/right dribble | Bugs/gems at the matching side | Target moves to the intended bounce point, not vice versa; use a friendly pop of light. |
| Crossover | Center crystal bug | One controlled diagonal bounce, receiving opposite hand; center impact at floor, not midair. |
| Forward / retreat | Ground squares light up, scenery advances/recedes | Two dribbles forward and two back; small steps only. Camera motion follows a smooth travel curve. |
| Jump stop | Lava with two nearby stone pads | Avatar gathers and lands simultaneously on both pads; real player makes a small controlled hop in place or within cleared space. |
| Low dribble | Low tunnel / creature | Lower hips and bounce; no deep unsafe duck or running under objects in real life. |
| Freeze / triple threat | Creature passes | Gather and hold; clear reset before a new drill. |
| Between legs | Glowing floor target under stance | Optional skill; angled bounce and receiving hand, visible foot placement. |
| Behind back | Creature on front side | Optional skill; ball stays behind hips and passes naturally to opposite hand. |

## Rhythm design

Start around 80 BPM as a suggested pace (0.75 seconds/beat). 8-beat blocks are six seconds; a 240-beat session is three minutes. Teach simple moves in repeated blocks, then combine; do not switch drills every beat before the child learns them. A pulse ring or four-dot count helps the child anticipate. Music must not mask instructions or become stressful. Provide slower/faster pacing presets later, with intentional time-stretch or separate audio loops.

## Modes and progression (proposed)

First release focuses on one Adventure lesson with an introductory demonstration. Next add Learn a Skill (repeatable demos) and Free Practice (parent-configurable). Possible worlds: Rookie Forest (hand control), Diamond Trail (crossovers), Creepy Caverns (low dribble), Lava Crossing (jump stop), Crystal Canyon (retreat), Jungle Escape (directions), Frozen Mountains (pace), Hidden Temple (between legs), Monster Valley (behind back), Champion Trail (combination). Names and unlock mechanics are not final. Build more only after the first is fun.

## Visual quality bar

Use coherent perspective, colorful materials, soft shadows, readable silhouettes and meaningful hit effects. The avatar may remain blocky but should behave like a basketball player rather than a rigid stick figure. Keep camera steady; no aggressive shaking, flashes or motion sickness. Decorative targets must never obscure technique. Use anticipation and continuous motion rather than constant text popups. Rewards are secondary to enjoyment and skill acquisition.

import { lessonAt, segments } from '../content/rookie-forest.ts';

export type Side = -1 | 1;
export type Point = readonly [x: number, y: number, z: number];
export const BALL_RADIUS = 0.119;
export const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n));
export const ease = (n: number) => { const x = clamp(n); return x * x * (3 - 2 * x); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mixPoint = (a: Point, b: Point, t: number): Point => [
  lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t),
];

const held = (side: Side): Point => [side * .58, 1.03, -.41];
const center: Point = [0, 1.07, -.52];
const plantedFeet: readonly Point[] = [[-.26, .122, .058], [.26, .122, .058]];

interface Bounce {
  start: number;
  duration: number;
  from: Side;
  to: Side;
  contactBeat: number;
  position: Point;
}

// A change of hand uses two lesson beats. Each bounce owns the only contact
// position and time used by the avatar, target, effects, and sound.
export const bounces: Bounce[] = segments.flatMap(({ skill, start, beats }) => {
  const crossover = skill === 'demo' || skill === 'cross';
  if (!crossover && skill !== 'left' && skill !== 'right') return [];
  const duration = crossover ? 2 : 1;
  return Array.from({ length: beats / duration }, (_, i) => {
    const from = (skill === 'left' || (crossover && i % 2 === 1)) ? -1 : 1;
    const to = crossover ? -from as Side : from;
    const startBeat = start + i * duration;
    return {
      start: startBeat, duration, from, to,
      contactBeat: startBeat + duration / 2,
      position: [crossover ? 0 : from * .63, BALL_RADIUS, crossover ? -.84 : -.45],
    };
  });
});

export function bouncePosition(bounce: Bounce, beat: number): Point {
  const phase = clamp((beat - bounce.start) / bounce.duration);
  const down = phase <= .5;
  const progress = down ? phase * 2 : (phase - .5) * 2;
  const from = down ? held(bounce.from) : bounce.position;
  const to = down ? bounce.position : held(bounce.to);
  // Ease off the hands with a sharp change in vertical velocity at the floor.
  const yPhase = down ? progress ** 1.65 : 1 - (1 - progress) ** 1.65;
  const x = bounce.from === bounce.to
    ? lerp(from[0], to[0], ease(progress))
    : lerp(held(bounce.from)[0], held(bounce.to)[0], ease(phase));
  return [x, lerp(from[1], to[1], yPhase), lerp(from[2], to[2], ease(progress))];
}

export function poseAt(beat: number) {
  const { section, local } = lessonAt(beat);
  const bounce = bounces.find(item => beat >= item.start && beat < item.start + item.duration);
  const phase = bounce ? (beat - bounce.start) / bounce.duration : 0;
  let ball: Point = held(-1);
  if (bounce) ball = bouncePosition(bounce, beat);
  if (section.skill === 'ready') ball = mixPoint(center, held(-1), ease((local - 2) / 2));
  if (section.skill === 'pass') ball = mixPoint(held(-1), held(1), ease(local / section.beats));
  if (section.skill === 'finish') ball = mixPoint(held(1), center, ease(local / 2));
  const weight = bounce ? lerp(bounce.from, bounce.to, ease(phase)) : ball[0] / .58;
  const depth = bounce ? Math.sin(Math.PI * phase) ** 2 : 0;
  const hands = ([-1, 1] as const).map(side => {
    const relaxed: Point = [side * .52, 1.09 - depth * .09, -.16];
    const onBall: Point = [
      ball[0] + side * (.042 + .066 * (1 - ease(Math.abs(ball[0]) / .58))),
      ball[1] + .093,
      ball[2] + .035,
    ];
    let influence: number;
    if (bounce) {
      const release = side === bounce.from ? 1 - ease((phase - .08) / .16) : 0;
      const receive = side === bounce.to ? ease((phase - .76) / .16) : 0;
      influence = Math.max(release, receive);
    } else {
      influence = 1 - ease((Math.abs(ball[0] - side * .29) - .29) / .50);
    }
    return mixPoint(relaxed, onBall, influence);
  });
  const hips: Point = [weight * .062, .884 - depth * .087, -.045 - depth * .053];
  const lean: Point = [-.115 - depth * .095, 0, -weight * .07];
  return { ball, hands, hips, lean, feet: plantedFeet };
}

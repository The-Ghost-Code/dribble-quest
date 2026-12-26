import { isDirectionalDrill, landingBeat, lessonAt, passTiming, shotTiming } from '../content/levels.ts';
import type { Level, PassDrill, Section, Side, Trick } from '../content/levels.ts';

export type Point = readonly [x: number, y: number, z: number];
export const BALL_RADIUS = 0.119;
export const hoopPoint: Point = [.22, 2.18, -2.69];
export const wallPoint: Point = [.22, 1.65, -2.69];
export const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n));
export const ease = (n: number) => { const x = clamp(n); return x * x * (3 - 2 * x); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mixPoint = (a: Point, b: Point, t: number): Point => [
  lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t),
];

const held = (side: Side, offset = 0): Point => [side * .58, .88, -.41 + offset];
const center: Point = [0, 1.07, -.52];
const plantedFeet: readonly Point[] = [[-.26, .122, .058], [.26, .122, .058]];
export const passWallTarget: Point = [0, .80, -2.69];
export const partnerHandZ = -2.58;
const frontChest: Point = [0, 1.27, -.48];

function passArc(from: Point, to: Point, progress: number, lift: number): Point {
  const [x, y, z] = mixPoint(from, to, progress);
  return [x, y + 4 * lift * progress * (1 - progress), z];
}

function passingPose(kind: PassDrill, section: Section, local: number) {
  const side = section.hand ?? 1;
  const oneHand = kind === 'oneHandPass';
  const wall = kind === 'wallBounce';
  const overhead = kind === 'overheadPass';
  const bounces = oneHand || wall;
  const set: Point = oneHand ? [side * .47, 1.08, -.34] : overhead ? [0, 1.68, -.32] : frontChest;
  const outgoing: Point = oneHand ? [side * .42, 1.07, -.71] : [0, overhead ? 1.60 : 1.28, -.73];
  const partnerTarget: Point = [0, oneHand ? .98 : 1.27, partnerHandZ];
  const target = wall ? passWallTarget : partnerTarget;
  const floor: Point = [oneHand ? side * .10 : 0, BALL_RADIUS, -2.03];
  const returnFloor: Point = [0, BALL_RADIUS, -1.33];
  const active = section.skill === 'passPlay';
  const { release, travel, arrive, sendBack, catchAt } = passTiming(section);
  const lift = active ? 1 : ease(local / section.beats);
  const push = active ? ease(local / release) : 0;
  const step = active ? push * (1 - ease((local - catchAt) / .95)) : 0;
  const settle = active ? ease((local - catchAt) / .62) : 0;
  const rest: Point = [0, 1.03, -.62];
  let ball = mixPoint(center, set, lift);
  if (active) {
    if (local <= release) ball = mixPoint(set, outgoing, push);
    else if (local <= arrive) {
      const t = clamp((local - release) / travel);
      ball = !bounces ? passArc(outgoing, target, t, .10)
        : t <= .66 ? passArc(outgoing, floor, t / .66, .09) : passArc(floor, target, (t - .66) / .34, .17);
    } else if (!wall && local <= sendBack) ball = target;
    else if (local <= catchAt) {
      const from = wall ? arrive : sendBack;
      const t = clamp((local - from) / (catchAt - from));
      ball = !wall ? passArc(target, rest, t, .19)
        : t <= .53 ? passArc(target, returnFloor, t / .53, .12) : passArc(returnFloor, rest, (t - .53) / .47, .20);
    } else ball = mixPoint(rest, center, settle);
  }
  const hands = ([-1, 1] as const).map(hand => {
    const offset = hand === side && oneHand ? .04 : .094;
    const grip = ([x, y, z]: Point): Point => [x + hand * offset, y + (oneHand && hand !== side ? -.035 : .03), z + .075];
    const naturalGrip = ([x, y, z]: Point): Point => [x + hand * .108, y + .093, z + .035];
    const hold = mixPoint(naturalGrip(ball), grip(ball), lift);
    if (!active) return hold;
    const catchingGrip: Point = [hand * .112, 1.10, -.50];
    const followThrough = grip(outgoing);
    const recoverHands = ease((local - release) / (catchAt - release));
    const waiting = mixPoint(followThrough, grip(rest), recoverHands);
    const receiving = mixPoint(grip(rest), naturalGrip(center), settle);
    if (oneHand && hand !== side) {
      const offHand = mixPoint(hold, catchingGrip, push);
      return local <= release ? offHand : local <= catchAt
        ? mixPoint(catchingGrip, grip(rest), recoverHands) : receiving;
    }
    if (local <= release) return hold;
    return local <= catchAt ? waiting : receiving;
  });
  const feet = plantedFeet.map(([x, y, z], i): Point => {
    const lead = (side === 1 ? 0 : 1) === i;
    return [x, y + (lead ? .55 * liftFoot(step) : 0), z - (lead ? .29 * step : 0)];
  });
  return { ball, hands, feet, step };
}

export interface Bounce {
  start: number;
  duration: number;
  from: Side;
  to: Side;
  contactBeat: number;
  halfFlight: number;
  halfFlightSeconds: number;
  position: Point;
  release: Point;
  receive: Point;
  trick?: Trick;
}

function trickHand(trick: Trick, side: Side, start: boolean): Point {
  return [side * .58, .88, trick === 'behind' ? .35 : start ? -.46 : .34];
}

function trickTransition(trick: Trick, side: Side, progress: number, start: boolean) {
  // Move around the outside of the hip with the ball in the hand.
  return progress < .5 ? mixPoint(center, held(side), ease(progress * 2))
    : mixPoint(held(side), trickHand(trick, side, start), ease(progress * 2 - 1));
}

const stepLength = .31;
const contactX = (side: Side) => side * .63;
const liftFoot = (progress: number) => progress === 0 || progress === 1 ? 0 : .105 * Math.sin(Math.PI * progress);
const still: Point = [0, 0, 0];
const driveEnd: Point = [.55, 0, -.52];
const leftEnd: Point = [-.24, 0, -.08];
const pumpEnd: Point = [.20, 0, -.17];
export const coneMarker: Point = [0, 0, -.72];
export const curlPassSource: Point = [1.49, 1.23, -1.68];
const conePath: readonly Point[] = [[0, 0, 0], [.86, 0, -.18], [.90, 0, -1.1], [0, 0, -1.43]];
const conePaths = {
  line: [[0, 0, 0], [0, 0, -.45], [0, 0, -.94], [0, 0, -1.43]],
  gate: [[0, 0, 0], [0, 0, -.40], [.03, 0, -1.02], [.54, 0, -1.43]],
} satisfies Record<string, readonly Point[]>;

function coneWalk(section: Section, local: number) {
  const going = section.skill === 'coneDrive' || section.skill === 'coneCurl';
  const returning = section.skill === 'resetShot';
  if (!going && section.recovery !== 'cone') return undefined;
  const path = section.route ? conePaths[section.route] : conePath;
  const side = section.driveHand ?? section.hand ?? 1;
  const feet = plantedFeet.map(([x, y, z], foot): Point => {
    const progress = going ? clamp(local / section.beats) : section.skill === 'coneBack' ? 1 - clamp(local / section.beats)
      : returning ? 1 - clamp((local - 1.15) / 4.6) : 1;
    const stride = progress * 3;
    const leg = Math.min(2, Math.floor(stride));
    const cycle = stride - leg;
    const move = ease((cycle - (foot === 0 ? 0 : .5)) * 2);
    const [dx, , dz] = mixPoint(path[leg], path[leg + 1], move);
    return [x + side * dx, y + liftFoot(move), z + dz];
  });
  return { feet, x: (feet[0][0] + feet[1][0]) / 2, z: (feet[0][2] + feet[1][2]) / 2 - plantedFeet[0][2], landing: undefined };
}

function placementPoints(side: Side): readonly [ahead: Point, beside: Point] {
  return [[contactX(side), BALL_RADIUS, -.85], [contactX(side), BALL_RADIUS, -.25]];
}

function footwork(back: boolean, local: number) {
  const advance = (start: number) => ease((local - start - .08) / .72);
  const movingLeft = advance(back ? 1 : 0);
  const movingRight = advance(back ? 0 : 1);
  const positions = [movingLeft, movingRight].map(progress => back ? 1 - progress : progress);
  const feet = plantedFeet.map(([x, y, z], i): Point => {
    const progress = i === 0 ? movingLeft : movingRight;
    return [x, y + liftFoot(progress), z - stepLength * positions[i]];
  });
  const active = back ? (local < 1 ? 1 : 0) : (local < 1 ? 0 : 1);
  const [x, y, z] = plantedFeet[active];
  const landing: Point = [x, y, z - (back ? 0 : stepLength)];
  return { feet, offset: -stepLength * (positions[0] + positions[1]) / 2, landing };
}

function driveSteps(section: Section, local: number) {
  let moves: readonly (readonly [Point, Point, number, number])[];
  switch (section.skill) {
    case 'attack': moves = [[still, driveEnd, 1.08, .75], [still, driveEnd, .29, .67]]; break;
    case 'pumpLeft': moves = [[still, leftEnd, .32, .63], [still, still, 1, 1]]; break;
    case 'pumpRight': moves = [[leftEnd, pumpEnd, 1.12, .77], [still, pumpEnd, .29, .68]]; break;
    case 'gather':
    case 'jump':
    case 'shoot':
      if (section.recovery !== 'drive') return undefined;
      moves = [[driveEnd, driveEnd, 1, 1], [driveEnd, driveEnd, 1, 1]];
      break;
    case 'resetShot':
      if (section.recovery !== 'drive') return undefined;
      moves = [[driveEnd, still, 1.12, .8], [driveEnd, still, 2.15, .8]];
      break;
    case 'resetSide': {
      const away = section.recovery === 'pump' ? pumpEnd : driveEnd;
      moves = [[away, still, 1.12, .8], [away, still, 2.15, .8]];
      break;
    }
    default: return undefined;
  }
  const mirror = (section.driveHand ?? section.hand) === -1 && section.recovery !== 'pump';
  const sign = mirror ? -1 : 1;
  const feet = plantedFeet.map(([x, y, z], i): Point => {
    const [from, to, start, duration] = moves[mirror ? 1 - i : i];
    const progress = ease((local - start) / duration);
    return [x + sign * lerp(from[0], to[0], progress), y + liftFoot(progress), z + lerp(from[2], to[2], progress)];
  });
  const x = (feet[0][0] + feet[1][0]) / 2;
  const z = (feet[0][2] + feet[1][2]) / 2 - plantedFeet[0][2];
  const lead = mirror ? 0 : 1;
  const foot = local < 1 ? lead : 1 - lead;
  const landing: Point = [plantedFeet[foot][0] + sign * driveEnd[0], plantedFeet[foot][1], plantedFeet[foot][2] + driveEnd[2]];
  return { feet, x, z, landing: section.skill === 'attack' ? landing : undefined };
}

function shotAt(local: number, offsetX: number, offsetZ: number, wall: boolean, timing: ReturnType<typeof shotTiming>): Point {
  const { release, impact, floor, catchAt } = timing;
  const heldCenter: Point = [offsetX, center[1], center[2] + offsetZ];
  const raised: Point = [offsetX + .16, 1.64, offsetZ - .32];
  const target = wall ? wallPoint : hoopPoint;
  const rebound: Point = [target[0], BALL_RADIUS, wall ? -1.96 : target[2]];
  if (local <= release) return mixPoint(heldCenter, raised, ease(local / release));
  if (Math.abs(local - impact) < 1e-9) return target;
  if (local <= impact) {
    const t = (local - release) / (impact - release);
    const [x, y, z] = mixPoint(raised, target, t);
    return [x, y + (wall ? .31 : .56) * 4 * t * (1 - t), z];
  }
  if (local <= floor) {
    const t = (local - impact) / (floor - impact);
    const [x, , z] = mixPoint(target, rebound, t);
    return [x, lerp(target[1], rebound[1], t * t), z];
  }
  const t = clamp((local - floor) / (catchAt - floor));
  const [x, y, z] = mixPoint(rebound, heldCenter, t);
  return [x, y + .31 * Math.sin(Math.PI * t), z];
}

export function createTraining(level: Level, stepping: boolean, wall = level.id === 'wall') {
  // Targets and audio share the contact sampled at the intended bounce.
  const bounces: Bounce[] = level.segments.flatMap(section => {
    const { skill, start, beats, hand } = section;
    if (skill === 'trickBounce' && section.trick) {
      const from = hand ?? 1;
      const to = -from as Side;
      const trick = section.trick;
      const halfFlightSeconds = section.watch ? .37 : .29;
      return [{
        start, duration: beats, from, to, trick, contactBeat: start + beats / 2,
        halfFlightSeconds, halfFlight: halfFlightSeconds / level.beatSeconds,
        release: trickHand(trick, from, true), receive: trickHand(trick, to, false),
        position: [0, BALL_RADIUS, trick === 'between' ? -.06 : .56],
      }];
    }
    const switching = skill === 'demo' || skill === 'cross';
    const footworkDrill = isDirectionalDrill(skill);
    const attacking = skill === 'attack' || skill === 'pumpLeft' || skill === 'pumpRight';
    const aroundCone = skill === 'coneDrive' || skill === 'coneBack';
    if (!switching && !footworkDrill && skill !== 'left' && skill !== 'right' && !attacking && !aroundCone) return [];
    const duration = skill === 'demo' ? 2 : 1;
    const offsetAt = (local: number) => stepping && footworkDrill ? footwork(skill === 'back', local).offset : 0;
    return Array.from({ length: beats / duration }, (_, i) => {
      const pumpCross = skill === 'pumpRight' && i === 0;
      const crossover = switching || pumpCross;
      const first = hand ?? (skill === 'left' || skill === 'pumpLeft' || pumpCross ? -1 : 1);
      const from = switching && i % 2 === 1 ? -first as Side : first;
      const to = crossover ? -from as Side : from;
      const startBeat = start + i * duration;
      const halfFlightSeconds = level.shooting && !level.practice ? (crossover ? .208 : .162) : (crossover ? .225 : .18);
      const halfFlight = halfFlightSeconds / level.beatSeconds;
      const movementAt = (beat: number) => wall ? undefined
        : aroundCone ? coneWalk(section, beat) : attacking ? driveSteps(section, beat) : undefined;
      const startMotion = movementAt(i);
      const endMotion = movementAt(i + duration);
      const middle = movementAt(i + duration / 2);
      const facing = skill === 'coneBack' ? -1 : 1;
      const release: Point = [held(from)[0] + (startMotion?.x ?? 0), held(from)[1], held(from)[2] * facing + offsetAt(i) + (startMotion?.z ?? 0)];
      const receive: Point = [held(to)[0] + (endMotion?.x ?? 0), held(to)[1], held(to)[2] * facing + offsetAt(i + duration) + (endMotion?.z ?? 0)];
      let position: Point = [crossover ? 0 : contactX(from), BALL_RADIUS, (crossover ? -.84 : -.45) * facing];
      if (footworkDrill) {
        const ahead = skill === 'forward';
        position = stepping
          ? [contactX(from), BALL_RADIUS, (ahead ? -.62 : -.38) + offsetAt(i + duration / 2)]
          : placementPoints(from)[ahead ? 0 : 1];
      }
      return {
        start: startBeat, duration, from, to,
        contactBeat: startBeat + duration / 2, halfFlight, halfFlightSeconds,
        position: [crossover ? (release[0] + receive[0]) / 2 : position[0] + (middle?.x ?? 0),
          position[1], position[2] + (middle?.z ?? 0)],
        release,
        receive,
      };
    });
  });

  const landings = level.segments.filter(section => section.skill === 'jump').map(section => section.start + landingBeat(level));
  const timing = shotTiming(level);
  const shooting = level.segments.filter(section => section.skill === 'shoot');
  const shots = shooting.map(section => section.start + timing.impact);
  const releases = shooting.map(section => section.start + timing.release);
  const passImpacts = level.segments.flatMap(section => {
    if (section.skill !== 'passPlay' || !level.passing) return [];
    const { release, travel, arrive, catchAt } = passTiming(section);
    if (level.passing === 'wallBounce') return [
      section.start + release + travel * .66, section.start + arrive + (catchAt - arrive) * .53,
    ];
    return level.passing === 'oneHandPass' ? [section.start + release + travel * .66] : [];
  });
  return { bounces, landings, shots, releases, passImpacts, wall, poseAt: (beat: number) => poseAt(level, bounces, stepping, wall, timing, beat) };
}

export type Training = ReturnType<typeof createTraining>;

export function bouncePosition(bounce: Bounce, beat: number): Point {
  const flight = clamp((beat - bounce.contactBeat) / bounce.halfFlight, -1, 1);
  if (flight === -1) return bounce.release;
  if (flight === 0) return bounce.position;
  if (flight === 1) return bounce.receive;
  const down = flight <= 0;
  const progress = down ? flight + 1 : flight;
  const from = down ? bounce.release : bounce.position;
  const to = down ? bounce.position : bounce.receive;
  // The hand pushes down and receives on the way up. During flight, gravity
  // bends the path and the floor reverses the vertical velocity at contact.
  const height = lerp(from[1], to[1], progress)
    + .5 * 9.81 * bounce.halfFlightSeconds ** 2 * progress * (1 - progress);
  const x = bounce.from === bounce.to
    ? lerp(from[0], to[0], ease(progress))
    : lerp(bounce.release[0], bounce.receive[0], ease((flight + 1) / 2));
  const depthProgress = bounce.trick === 'between' ? progress : ease(progress);
  return [x, height, lerp(from[2], to[2], depthProgress)];
}

function poseAt(level: Level, bounces: Bounce[], stepping: boolean, wall: boolean, timing: ReturnType<typeof shotTiming>, beat: number) {
  const { section, local } = lessonAt(level, beat);
  if (level.passing && (section.skill === 'passSet' || section.skill === 'passPlay')) {
    const { ball, hands, feet, step } = passingPose(level.passing, section, local);
    const hips: Point = [0, .884 - .03 * step, -.045 - .16 * step];
    const lean: Point = [-.115 - .12 * step, 0, 0];
    return { ball, hands, feet, hips, lean, landing: undefined, placement: undefined, jumpPads: undefined, landed: false };
  }
  const directional = isDirectionalDrill(section.skill);
  const walk = stepping && directional ? footwork(section.skill === 'back', local) : undefined;
  const sideWalk = wall ? undefined : coneWalk(section, local) ?? driveSteps(section, local);
  const sideOffset = sideWalk?.x ?? 0;
  const isJump = section.skill === 'jump';
  const flightBeats = .34 / level.beatSeconds;
  const landing = landingBeat(level);
  const takeoff = landing - flightBeats;
  const jumpProgress = clamp((local - takeoff) / flightBeats);
  const jumpLift = isJump && !wall ? .142 * 4 * jumpProgress * (1 - jumpProgress) : 0;
  const softKnees = isJump
    ? .07 * Math.sin(Math.PI * clamp(local / takeoff)) + .095 * (1 - ease((local - landing) / .55)) * ease((local - landing + .09) / .09)
    : 0;
  const placement = !stepping && directional ? {
    points: placementPoints(section.hand ?? level.firstHand),
    active: section.skill === 'forward' ? 0 : 1,
  } : undefined;
  const offset = walk?.offset ?? sideWalk?.z ?? 0;
  const curl = level.id === 'coneCurlShot';
  const partnerHasBall = curl && ['ready', 'coneCurl', 'finish'].includes(section.skill);
  const resetTurn = section.recovery === 'cone' && section.skill === 'resetShot' && !wall;
  const turnaround = section.skill === 'coneTurn' || section.skill === 'coneBack' || section.skill === 'coneStop';
  const turn = resetTurn ? Math.PI * ease(local / 1.1) * (1 - ease((local - 5.75) / .25))
    : section.skill === 'coneTurn' ? Math.PI * ease(local / section.beats)
    : section.skill === 'coneBack' ? Math.PI
    : section.skill === 'coneStop' ? Math.PI * (1 - ease(local / section.beats)) : 0;
  const rotate = ([x, y, z]: Point, angle: number): Point => [
    sideOffset + (x - sideOffset) * Math.cos(angle) + (z - offset) * Math.sin(angle), y,
    offset + (z - offset) * Math.cos(angle) - (x - sideOffset) * Math.sin(angle),
  ];
  const bounce = bounces.find(item => beat >= item.start && beat < item.start + item.duration);
  const phase = bounce ? (beat - bounce.start) / bounce.duration : 0;
  let ball: Point = held(level.firstHand);
  if (bounce) ball = bouncePosition(bounce, beat);
  if (bounce && section.skill === 'coneBack') ball = rotate(ball, -turn);
  if (section.skill === 'ready') ball = ['fakePass', 'setShot', 'trickSet', 'passSet'].includes(level.segments[1].skill) ? center : mixPoint(center, held(level.firstHand), ease((local - 2) / 2));
  const trickSource = section.hand ?? 1;
  const settingTrick = section.skill === 'trickSet';
  const trickProgress = settingTrick ? local / section.beats
    : section.skill === 'trickCatch' ? 1 - local / section.beats : 1;
  if (section.trick && !bounce) {
    ball = trickTransition(section.trick, settingTrick ? trickSource : -trickSource as Side, trickProgress, settingTrick);
  }
  if (section.skill === 'pass') ball = mixPoint(held(level.firstHand), held(section.hand ?? 1), ease(local / section.beats));
  if (section.skill === 'finish') ball = level.practice || level.shooting || level.id === 'stoplight' ? center : mixPoint(held(level.lastHand), center, ease(local / 2));
  if (section.skill === 'gather' || section.skill === 'resetSide') {
    const [x, y, z] = mixPoint(held(section.hand ?? 1), center, ease(local / Math.min(1, section.beats)));
    ball = [x + sideOffset, y, z + offset];
  }
  if (section.skill === 'reset') ball = mixPoint(center, held(section.hand ?? 1), ease(local / section.beats));
  if (isJump) ball = [sideOffset, center[1] + jumpLift - softKnees, center[2] + offset];
  if (section.skill === 'resetShot') {
    const at = section.hand ? mixPoint(center, held(section.hand), ease((local - 2.7) / 1.3)) : center;
    ball = [at[0] + sideOffset, at[1], at[2] + offset];
  }
  if (section.skill === 'setShot') ball = center;
  if (section.skill === 'shoot') ball = shotAt(local, sideOffset, offset, wall, timing);
  if (section.skill === 'coneTurn') {
    const side = section.hand ?? 1;
    const progress = local / section.beats;
    const at = progress < .5 ? mixPoint(held(side), center, ease(progress * 2))
      : mixPoint(center, held(-side as Side), ease(progress * 2 - 1));
    ball = [at[0] + sideOffset, at[1], at[2] + offset];
  }
  if (section.skill === 'coneStop') {
    const hand = section.driveHand ?? 1;
    const progress = local / section.beats;
    ball = progress < .5 ? mixPoint(held(-hand as Side), center, ease(progress * 2))
      : mixPoint(center, section.hand ? held(section.hand) : center, ease(progress * 2 - 1));
  }
  const caught: Point = [sideOffset, center[1], center[2] + offset];
  if (partnerHasBall) ball = curlPassSource;
  if (section.skill === 'coneReceive') {
    const receive = clamp((local - .45) / (section.watch ? 1.8 : 1.1));
    ball = passArc(curlPassSource, caught, receive, .10);
  }
  if (curl && section.skill === 'resetShot') ball = passArc(caught, curlPassSource, clamp(local / 1.1), .13);
  const fake = section.skill === 'fakePass' || section.skill === 'pump';
  const fakeBeat = local * (3 / section.beats);
  const showFake = fake ? ease((fakeBeat - .12) / .51) * (1 - ease((fakeBeat - 1.53) / .54)) : 0;
  const driveHand = section.hand ?? 1;
  if (fake) {
    const feint: Point = section.skill === 'fakePass' ? [-driveHand * .36, 1.24, -.56] : [0, 1.56, -.42];
    ball = mixPoint(mixPoint(center, feint, showFake), held(section.skill === 'pump' ? -1 : driveHand), ease((fakeBeat - 1.68) / 1.13));
  }
  const weight = curl || section.skill === 'shoot' ? 0 : bounce
    ? lerp(bounce.from, bounce.to, ease(phase)) * (section.skill === 'coneBack' ? -1 : 1) : (ball[0] - sideOffset) / .58;
  const flight = bounce ? (beat - bounce.contactBeat) / bounce.halfFlight : 0;
  const depth = bounce ? 1 - ease(Math.abs(flight)) : 0;
  const hands = ([-1, 1] as const).map(side => {
    const relaxed: Point = [side * .52 + sideOffset, 1.09 - depth * .09, -.16 + offset];
    const onBall: Point = [
      ball[0] + side * (.042 + .066 * (1 - ease(Math.abs(ball[0] - sideOffset) / .58))),
      ball[1] + .093,
      ball[2] + .035,
    ];
    const holdInfluence = (x: number) => 1 - ease((Math.abs(x - sideOffset - side * .29) - .29) / .50);
    const shotGrip = ([x, y, z]: Point): Point => side === 1 ? [x + .058, y - .084, z + .047] : [x - .101, y, z + .019];
    if (section.skill === 'shoot' && local > timing.release) {
      const extension = 1 - ease((local - timing.release - (side === 1 ? .80 / level.beatSeconds : .16)) / (side === 1 ? .70 : .48));
      const catchBall = ease((local - timing.catchAt + .65) / .65);
      const releaseHand = shotGrip([sideOffset + .16, 1.64, offset - .32]);
      const finishHand: Point = side === 1 ? [sideOffset + .25, 1.81, offset - .29] : [sideOffset - .20, 1.38, offset - .20];
      const reach = mixPoint(releaseHand, finishHand, ease((local - timing.release) / .14));
      return mixPoint(mixPoint(relaxed, reach, extension), mixPoint(relaxed, onBall, holdInfluence(ball[0])), catchBall);
    }
    let influence: number;
    if (bounce) {
      const movingSide = section.skill === 'coneBack' ? -side : side;
      const release = movingSide === bounce.from ? 1 - ease((flight + 1) / .58) : 0;
      const receive = movingSide === bounce.to ? ease((flight - .42) / .58) : 0;
      influence = Math.max(release, receive);
    } else {
      influence = holdInfluence(ball[0]);
    }
    const hand = mixPoint(relaxed, onBall, influence);
    if (curl && (partnerHasBall || section.skill === 'coneReceive' || section.skill === 'resetShot')) {
      const open: Point = [side * .28 + sideOffset, 1.19, offset - .50];
      const grip: Point = [caught[0] + side * .108, caught[1] + .093, caught[2] + .035];
      if (section.skill === 'coneReceive') return mixPoint(open, grip, ease((local - .45) / (section.watch ? 1.8 : 1.1)));
      if (section.skill === 'resetShot') return mixPoint(grip, open, ease(local / 1.1));
      return open;
    }
    if (section.skill === 'fakePass') {
      return mixPoint(hand, [ball[0] + side * .099, ball[1] + .025, ball[2] + .039], showFake);
    }
    const shotSetup = section.skill === 'shoot' ? ease(local / .32) : section.skill === 'pump' ? showFake : 0;
    return shotSetup ? mixPoint(hand, shotGrip(ball), shotSetup) : hand;
  });
  const drive = section.skill === 'attack' && !wall ? Math.sin(Math.PI * local / section.beats) ** 2 : 0;
  const trickBend = section.trick ? ease(trickProgress) * .07 : 0;
  const hips: Point = [weight * .062 + sideOffset, .884 - depth * .087 + jumpLift - softKnees - drive * .05 - trickBend, -.045 - depth * .053 + offset];
  const lean: Point = [-.115 - depth * .095 - drive * .13, driveHand * (section.skill === 'fakePass' ? .75 * showFake : -.35 * drive), -weight * .07];
  const feet = section.trick === 'between' ? plantedFeet.map(([x, y, z]): Point => {
    const footSide = Math.sign(x);
    const startsEarly = settingTrick ? footSide !== trickSource : footSide === trickSource;
    const delay = startsEarly ? 0 : .42;
    const stance = section.skill === 'trickBounce' ? 1 : ease((trickProgress - delay) / .58);
    return [x + footSide * .04 * stance, y + liftFoot(stance) * .6, z + footSide * trickSource * .31 * stance];
  }) : isJump ? plantedFeet.map(([x, y, z]): Point => [x + sideOffset, y + jumpLift, z + offset])
    : walk?.feet ?? sideWalk?.feet ?? plantedFeet;
  if (resetTurn || turnaround) {
    const turnedLean: Point = [lean[0], turn, lean[2]];
    return { ball: curl ? ball : rotate(ball, turn), hands: hands.map(hand => rotate(hand, turn)),
      hips: rotate(hips, turn), lean: turnedLean, feet: feet.map(foot => rotate(foot, turn)),
      landing: undefined, placement: undefined, jumpPads: undefined, landed: false };
  }
  return {
    ball, hands, hips, lean, feet: level.id === 'freeze' && !wall ? feet.map(([x, y, z], i): Point => [x, y, z - (i === 1 ? .09 : 0)]) : feet, landing: walk?.landing ?? sideWalk?.landing, placement,
    jumpPads: isJump ? plantedFeet.map(([x, y, z]): Point => [x + sideOffset, y, z + offset]) : undefined, landed: isJump && local >= landing,
  };
}

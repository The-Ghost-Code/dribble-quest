export type Side = -1 | 1;

export const drills = {
  ready: { title: 'Get ready', hint: 'Feet still. Bend your knees a little.', mark: '•••', preview: 'Get ready' },
  left: { title: 'Left hand', hint: 'Push the ball down beside your left knee.', mark: '←', preview: 'Left hand' },
  right: { title: 'Right hand', hint: 'Push the ball down beside your right knee.', mark: '→', preview: 'Right hand' },
  demo: { title: 'Watch the switch', hint: 'One bounce across the front. Other hand receives.', mark: '↔', preview: 'Watch the switch' },
  cross: { title: 'Switch hands', hint: 'Bounce across the front. Switch on each count.', mark: '↔', preview: 'Try the switch' },
  forward: { title: 'Two forward', hint: 'Take two small steps forward. One bounce per step.', mark: '↑', preview: 'Two forward' },
  back: { title: 'Two back', hint: 'Take two small steps back into your clear space.', mark: '↓', preview: 'Two back' },
  gather: { title: 'Gather', hint: 'Hold the ball with two hands.', mark: '●', preview: 'Gather the ball' },
  jump: { title: 'Jump stop', hint: 'Tiny hop. Land on both feet together, then hold.', mark: '↓', preview: 'Jump stop' },
  setShot: { title: 'Get set', hint: 'Soft knees. Shooting hand under the ball, guide hand on the side.', mark: '●', preview: 'Get set' },
  shoot: { title: 'Shoot', hint: 'Eyes on the rim. Push up with your shooting hand.', mark: '↑', preview: 'Shoot' },
  resetShot: { title: 'Get your ball', hint: 'Pick up the ball and return to your starting spot.', mark: '↻', preview: 'Get your ball' },
  reset: { title: 'New rep', hint: 'Pick up from a fresh start with the ball in your right hand.', mark: '↻', preview: 'New rep' },
  trickSet: { title: 'Set your feet', hint: 'Bend your knees and hold the ball.', mark: '●', preview: 'Set your feet' },
  trickBounce: { title: 'Try one bounce', hint: 'Catch it with your other hand.', mark: '↔', preview: 'One bounce' },
  trickCatch: { title: 'Catch and reset', hint: 'Hold the ball with two hands before the next rep.', mark: '↻', preview: 'Catch and reset' },
  passSet: { title: 'Set up the pass', hint: 'Look at your target.', mark: '●', preview: 'Set up the pass' },
  passPlay: { title: 'Step and pass', hint: 'Send the ball to your target.', mark: '↑', preview: 'Step and pass' },
  coneDrive: { title: 'Dribble around', hint: 'Use small steps and keep the ball outside the cone.', mark: '↗', preview: 'Around the cone' },
  coneCurl: { title: 'Curl around the cone', hint: 'Walk around the cone and show both hands.', mark: '↗', preview: 'Curl around the cone' },
  coneReceive: { title: 'Catch the pass', hint: 'Show your hands. Catch, then get both feet under you.', mark: '●', preview: 'Catch the pass' },
  coneTurn: { title: 'Stop and turn', hint: 'Gather, turn to face back, and switch hands for the return.', mark: '↻', preview: 'Stop and turn' },
  coneBack: { title: 'Dribble back', hint: 'Walk back past the marker with the other hand.', mark: '↓', preview: 'Dribble back' },
  coneStop: { title: 'Stop and hold', hint: 'Catch the ball, stop on two feet, and turn to face the court.', mark: '●', preview: 'Stop and hold' },
  fakePass: { title: 'Fake left', hint: 'Show the ball left with two hands. Keep it in your hands.', mark: '←', preview: 'Fake a pass left' },
  attack: { title: 'Drive right', hint: 'Push the ball down first. Take two small steps toward the basket.', mark: '→', preview: 'Drive right' },
  resetSide: { title: 'Gather and reset', hint: 'Hold with two hands and step back to your starting spot.', mark: '↻', preview: 'Gather and reset' },
  pump: { title: 'Fake a shot', hint: 'Lift the ball toward your eyes. Keep both feet down.', mark: '↑', preview: 'Fake a shot' },
  pumpLeft: { title: 'Dribble left', hint: 'Bounce with your left hand and take a small step left.', mark: '←', preview: 'Dribble left' },
  pumpRight: { title: 'Dribble right', hint: 'Cross over to your right hand and move right.', mark: '→', preview: 'Dribble right' },
  pass: { title: 'Pass to your right', hint: 'Hold the ball, then move it to your right hand.', mark: '→', preview: 'Pass to your right' },
  finish: { title: 'Hold your ball', hint: '', mark: '✓', preview: '' },
};

export type Skill = keyof typeof drills;
export type Trick = 'between' | 'behind';
export type PassDrill = 'wallBounce' | 'chestPass' | 'overheadPass' | 'oneHandPass';
export type ConeDrill = 'coneShot' | 'coneLine' | 'coneGates' | 'coneCurlShot';
export type Section = { skill: Skill; beats: number; hand?: Side; driveHand?: Side; recovery?: 'pump' | 'drive' | 'cone'; signal?: string; trick?: Trick; watch?: boolean; route?: 'line' | 'gate' };

export function isDirectionalDrill(skill: Skill) {
  return skill === 'forward' || skill === 'back';
}

function createLevel(
  info: { id: 'forest' | 'canyon' | 'summit' | 'harbor' | 'rooftop' | 'garden' | 'neon' | 'jump' | 'fakes' | 'wall' | 'form' | 'drive' | 'look' | 'freeze' | 'stoplight' | ConeDrill | Trick | PassDrill; title: string; intro: string; finish: string; destination?: string; bpm: number; firstHand: Side; lastHand: Side; practice?: boolean; shooting?: boolean; passing?: PassDrill },
  routine: readonly Section[],
) {
  let totalBeats = 0;
  const segments = routine.map(section => {
    const start = totalBeats;
    totalBeats += section.beats;
    return { ...section, start };
  });
  const beatSeconds = 60 / info.bpm;
  return { ...info, totalBeats, segments, beatSeconds, duration: totalBeats * beatSeconds };
}

export const forest = createLevel({
  id: 'forest', title: 'Rookie Forest', intro: 'Grab a basketball. Follow the coach’s hands and bounce your way to the forest gate.',
  finish: 'Forest gate reached!', destination: 'Forest gate', bpm: 100, firstHand: -1, lastHand: 1,
}, [
  { skill: 'ready', beats: 4 }, { skill: 'left', beats: 12 },
  { skill: 'pass', beats: 4, hand: 1 }, { skill: 'right', beats: 12 },
  { skill: 'demo', beats: 8 }, { skill: 'cross', beats: 16 }, { skill: 'finish', beats: 4 },
]);

function steps(hand: Side): Section[] {
  return Array.from({ length: 4 }, (): Section[] => [
    { skill: 'forward', beats: 2, hand }, { skill: 'back', beats: 2, hand },
  ]).flat();
}

export const canyon = createLevel({
  id: 'canyon', title: 'Crystal Canyon', intro: 'Keep your feet planted. Bounce twice a little ahead of your toes, then twice beside your knee.',
  finish: 'Crystal arch reached!', destination: 'Crystal arch', bpm: 90, firstHand: 1, lastHand: -1,
}, [
  { skill: 'ready', beats: 4 }, { skill: 'right', beats: 8 }, ...steps(1),
  { skill: 'pass', beats: 4, hand: -1 }, { skill: 'left', beats: 8 }, ...steps(-1),
  { skill: 'finish', beats: 4 },
]);

export const summit = createLevel({
  id: 'summit', title: 'Lantern Summit', intro: 'Light up the summit trail with quick crossovers, then settle back into one-hand dribbles.',
  finish: 'Summit lantern lit!', destination: 'Summit lantern', bpm: 100, firstHand: -1, lastHand: 1,
}, [
  { skill: 'ready', beats: 4 }, { skill: 'left', beats: 8 }, { skill: 'cross', beats: 8, hand: -1 },
  { skill: 'pass', beats: 4, hand: 1 }, { skill: 'right', beats: 8 }, { skill: 'cross', beats: 8 },
  { skill: 'right', beats: 8 }, { skill: 'cross', beats: 8 }, { skill: 'finish', beats: 4 },
]);

const stopRep: Section[] = [{ skill: 'right', beats: 1 }, { skill: 'gather', beats: 1 }, { skill: 'jump', beats: 2 }];
export const jumpStop = createLevel({
  id: 'jump', title: 'Jump Stop', intro: 'Bounce once, gather, and make a tiny two-foot landing. Or keep both feet down and bend your knees.',
  finish: 'Jump-stop practice finished!', bpm: 80, firstHand: 1, lastHand: 1, practice: true,
}, [
  { skill: 'ready', beats: 4 },
  ...Array.from({ length: 3 }, (): Section[] => [...stopRep, { skill: 'reset', beats: 2 }]).flat(),
  { skill: 'right', beats: 1 }, { skill: 'gather', beats: 1 }, { skill: 'jump', beats: 4 },
  { skill: 'finish', beats: 4 },
]);

const fakeRep = (hand: Side): Section[] => [
  { skill: 'fakePass', beats: 3, hand }, { skill: 'attack', beats: 2, hand }, { skill: 'resetSide', beats: 4, hand, driveHand: hand },
  { skill: 'pump', beats: 3 }, { skill: 'pumpLeft', beats: 1 }, { skill: 'pumpRight', beats: 2 },
  { skill: 'resetSide', beats: 4, recovery: 'pump' },
];
export const fakes = createLevel({
  id: 'fakes', title: 'Basketball Fakes', intro: 'Fake a pass left and drive right. Then fake a shot, dribble left, and cross back right.',
  finish: 'Fake practice finished!', bpm: 76, firstHand: 1, lastHand: 1, practice: true,
}, [
  { skill: 'ready', beats: 4 }, ...fakeRep(1), ...fakeRep(-1), { skill: 'finish', beats: 4 },
]);

function shotRep(hand: Side, fake: boolean, practice = false, nextHand?: Side): Section[] {
  const approach: Section[] = fake ? [{ skill: 'fakePass', beats: practice ? 3 : 2, hand }, { skill: 'attack', beats: 2, hand }]
    : [{ skill: hand === 1 ? 'right' : 'left', beats: 2 }];
  const recovery = fake ? 'drive' : undefined;
  const driveHand = fake ? hand : undefined;
  return [
    ...approach, { skill: 'gather', beats: practice ? 2 : 1, hand, recovery, driveHand },
    { skill: 'jump', beats: 2, recovery, driveHand },
    { skill: 'shoot', beats: practice ? 6 : 7, recovery, driveHand },
    { skill: 'resetShot', beats: practice ? 5 : 4, hand: nextHand, recovery, driveHand },
  ];
}

function formRep(practice: boolean): Section[] {
  return [{ skill: 'setShot', beats: practice ? 4 : 2 }, { skill: 'shoot', beats: practice ? 6 : 7 },
    { skill: 'resetShot', beats: practice ? 5 : 4 }];
}

export const harbor = createLevel({
  id: 'harbor', title: 'Hoop Harbor', intro: 'Follow the waterfront to a hoop. Dribble, land balanced, and shoot.',
  finish: 'Harbor court cleared!', destination: 'Harbor finish', bpm: 120, firstHand: 1, lastHand: 1, shooting: true,
}, [
  { skill: 'ready', beats: 4 }, ...shotRep(1, false, false, -1), ...shotRep(-1, false, false, 1), ...shotRep(1, false),
  { skill: 'finish', beats: 4 },
]);

export const rooftop = createLevel({
  id: 'rooftop', title: 'Rooftop Rally', intro: 'Fake a pass left, drive right, then make a jump stop and shoot against a city skyline.',
  finish: 'Rooftop court cleared!', destination: 'Rooftop finish', bpm: 120, firstHand: 1, lastHand: 1, shooting: true,
}, [
  { skill: 'ready', beats: 4 }, ...shotRep(1, true), ...shotRep(-1, true), ...shotRep(1, true), { skill: 'finish', beats: 4 },
]);

export const garden = createLevel({
  id: 'garden', title: 'Garden Hoops', intro: 'Set your feet and shoot from close range. Match the coach’s release.',
  finish: 'Garden court cleared!', bpm: 120, firstHand: 1, lastHand: 1, shooting: true,
}, [{ skill: 'ready', beats: 4 }, ...formRep(false), ...formRep(false), ...formRep(false), { skill: 'finish', beats: 4 }]);

export const neon = createLevel({
  id: 'neon', title: 'Neon Switch', intro: 'Follow a fake and drive left, then a fake and drive right. Turn both drives into shots.',
  finish: 'Neon court cleared!', bpm: 120, firstHand: -1, lastHand: 1, shooting: true,
}, [{ skill: 'ready', beats: 4 }, ...shotRep(-1, true), ...shotRep(1, true), { skill: 'finish', beats: 4 }]);

export const wallPractice = createLevel({
  id: 'wall', title: 'Wall Shooting', intro: 'Use a foam ball and a clear wall. Practice the release after a dribble, then after a fake pass.',
  finish: 'Wall practice finished!', bpm: 72, firstHand: 1, lastHand: 1, practice: true, shooting: true,
}, [
  { skill: 'ready', beats: 4 }, ...shotRep(1, false, true), ...shotRep(-1, true, true), { skill: 'finish', beats: 4 },
]);

export const formPractice = createLevel({
  id: 'form', title: 'Form Shooting', intro: 'Start close. Set your feet, lift the ball, and hold your follow-through.',
  finish: 'Form shooting finished!', bpm: 72, firstHand: 1, lastHand: 1, practice: true, shooting: true,
}, [{ skill: 'ready', beats: 4 }, ...formRep(true), ...formRep(true), { skill: 'finish', beats: 4 }]);

export const drivePractice = createLevel({
  id: 'drive', title: 'Drive and Shoot', intro: 'Learn the first step in both directions, then land balanced and shoot.',
  finish: 'Drive-and-shoot practice finished!', bpm: 74, firstHand: 1, lastHand: 1, practice: true, shooting: true,
}, [{ skill: 'ready', beats: 4 }, ...shotRep(1, true, true), ...shotRep(-1, true, true), { skill: 'finish', beats: 4 }]);

export const lookUp = createLevel({
  id: 'look', title: 'Eyes Up', intro: 'Bounce beside your knee. Call out each number as it appears. Keep bouncing with the hand the coach shows.',
  finish: 'Eyes Up practice finished!', bpm: 84, firstHand: 1, lastHand: -1, practice: true,
}, [
  { skill: 'ready', beats: 4 }, { skill: 'right', beats: 4 },
  { skill: 'right', beats: 4, signal: '1' }, { skill: 'right', beats: 4, signal: '2' },
  { skill: 'pass', beats: 4, hand: -1 }, { skill: 'left', beats: 4 },
  { skill: 'left', beats: 4, signal: '3' }, { skill: 'left', beats: 4, signal: '4' },
  { skill: 'gather', beats: 2, hand: -1 }, { skill: 'finish', beats: 4 },
]);

export const freeze = createLevel({
  id: 'freeze', title: 'Freeze Frame', intro: 'Three close shots. Copy the coach, then freeze with your fingertips pointing at the target.',
  finish: 'Freeze Frame finished!', bpm: 76, firstHand: 1, lastHand: 1, practice: true, shooting: true,
}, [{ skill: 'ready', beats: 4 }, ...formRep(true), ...formRep(true), ...formRep(true), { skill: 'finish', beats: 4 }]);

const stoplightRep = (hand: Side, beats: number, next: Side): Section[] => [
  { skill: hand === 1 ? 'right' : 'left', beats }, { skill: 'gather', hand, beats: 2 }, { skill: 'reset', hand: next, beats: 2 },
];
export const stoplight = createLevel({
  id: 'stoplight', title: 'Stoplight Jam', intro: 'Go means bounce. Stop means catch and freeze! Each new round starts on the hand the coach shows.',
  finish: 'Stoplight Jam finished!', bpm: 108, firstHand: 1, lastHand: -1,
}, [{ skill: 'ready', beats: 4 }, ...stoplightRep(1, 6, -1), ...stoplightRep(-1, 4, 1), ...stoplightRep(1, 4, -1),
  { skill: 'left', beats: 6 }, { skill: 'gather', beats: 2, hand: -1 }, { skill: 'finish', beats: 4 }]);

function trickRep(trick: Trick, hand: Side, watch: boolean): Section[] {
  return [
    { skill: 'trickSet', beats: 3, trick, hand, watch },
    { skill: 'trickBounce', beats: watch ? 6 : 4, trick, hand, watch },
    { skill: 'trickCatch', beats: 3, trick, hand, watch },
  ];
}

function trickLevel(id: Trick, title: string, intro: string) {
  return createLevel({ id, title, intro, finish: title + ' finished!', bpm: 80, firstHand: 1, lastHand: 1, practice: true }, [
    { skill: 'ready', beats: 4 },
    ...trickRep(id, 1, true), ...trickRep(id, -1, true),
    ...trickRep(id, 1, false), ...trickRep(id, -1, false),
    ...trickRep(id, 1, false), ...trickRep(id, -1, false),
    { skill: 'finish', beats: 4 },
  ]);
}

export const between = trickLevel('between', 'Tunnel Challenge', 'Watch a slow bounce between the legs on each side. Then copy the coach, one bounce and catch at a time.');
export const behind = trickLevel('behind', 'Behind-the-Back Switch', 'Watch the ball go behind the hips and rise into the other hand. Then try it both ways with your feet planted.');

export const passInstructions = {
  wallBounce: { setup: 'Hold the foam ball at your chest with both hands.', action: 'Step and bounce once into the wall. Be ready for the return.' },
  chestPass: { setup: 'Hold the ball at chest height. Your partner shows two hands.', action: 'Step and push straight to your partner’s chest. Finish thumbs down.' },
  overheadPass: { setup: 'Hold the ball just above your forehead with both hands.', action: 'Step and snap the ball toward your partner’s chest.' },
  oneHandPass: { setup: 'Hold the ball beside your hip. Use the other hand to steady it.', action: 'Push down and forward with one hand. Aim for waist height after the bounce.' },
} as const;

export function passTiming(section: Section) {
  const release = section.watch ? 1.75 : 1.1;
  const travel = section.watch ? 1.55 : 1;
  const arrive = release + travel;
  const sendBack = arrive + .36;
  const catchAt = sendBack + (section.watch ? 1.72 : 1.38);
  return { release, travel, arrive, sendBack, catchAt };
}

function passingLevel(id: PassDrill, title: string, intro: string) {
  const rep = (hand: Side, watch: boolean): Section[] => [
    { skill: 'passSet', beats: watch ? 4 : 3, hand, watch },
    { skill: 'passPlay', beats: watch ? 7 : 6, hand, watch },
  ];
  const demos = id === 'oneHandPass' ? [...rep(1, true), ...rep(-1, true)] : rep(1, true);
  return createLevel({ id, title, intro, finish: title + ' finished!', bpm: 80, firstHand: 1, lastHand: 1, practice: true, passing: id }, [
    { skill: 'ready', beats: 4 }, ...demos,
    ...rep(1, false), ...rep(-1, false), ...rep(1, false), ...rep(-1, false),
    { skill: 'finish', beats: 4 },
  ]);
}

export const wallBounce = passingLevel('wallBounce', 'Wall Bounce Pass', 'Watch the coach bounce a foam ball into the wall, then try four gentle passes and catches.');
export const chestPass = passingLevel('chestPass', 'Chest Pass', 'Watch a two-hand push to the receiver’s chest, then take turns passing with a partner.');
export const overheadPass = passingLevel('overheadPass', 'Overhead Pass', 'Watch the ball lift just above the forehead and travel to a partner’s hands. Then try four short passes.');
export const oneHandPass = passingLevel('oneHandPass', 'One-Hand Bounce Pass', 'Watch a low push pass with each hand. Then alternate hands and bounce it up to your partner’s waist.');

function coneShotRep(hand: Side, watch: boolean, nextHand?: Side): Section[] {
  return [
    { skill: 'coneDrive', beats: watch ? 6 : 4, hand, watch },
    { skill: 'gather', beats: 2, hand, driveHand: hand, recovery: 'cone' },
    { skill: 'shoot', beats: 6, driveHand: hand, recovery: 'cone' },
    { skill: 'resetShot', beats: 6, hand: nextHand, driveHand: hand, recovery: 'cone' },
  ];
}

export const coneShot = createLevel({
  id: 'coneShot', title: 'Cone Turn & Shoot', intro: 'Watch the coach walk around both sides of a cone. Then dribble around it, stop on two feet, and shoot.',
  finish: 'Cone Turn & Shoot finished!', bpm: 92, firstHand: 1, lastHand: 1, practice: true, shooting: true,
}, [{ skill: 'ready', beats: 4 }, ...coneShotRep(1, true, -1), ...coneShotRep(-1, true, 1),
  ...coneShotRep(1, false, -1), ...coneShotRep(-1, false), { skill: 'finish', beats: 4 }]);

function coneReps(id: ConeDrill, title: string, intro: string, rep: (hand: Side, watch: boolean, nextHand?: Side) => Section[]) {
  return createLevel({ id, title, intro, finish: title + ' finished!', bpm: 88,
    firstHand: 1, lastHand: 1, practice: true, shooting: id === 'coneCurlShot' }, [
    { skill: 'ready', beats: 4 }, ...rep(1, true, -1), ...rep(-1, true, 1),
    ...rep(1, false, -1), ...rep(-1, false), { skill: 'finish', beats: 4 },
  ]);
}

export const coneLine = coneReps('coneLine', 'Cone Line Out and Back', 'Walk and dribble past the marker. Stop, turn, then use the other hand coming back.',
  (hand, watch, nextHand) => [
    { skill: 'coneDrive', beats: watch ? 6 : 4, hand, watch, route: 'line' },
    { skill: 'coneTurn', beats: 3, hand, recovery: 'cone', route: 'line' },
    { skill: 'coneBack', beats: watch ? 6 : 4, hand, watch, route: 'line', recovery: 'cone' },
    { skill: 'coneStop', beats: 3, hand: nextHand, driveHand: hand, route: 'line' },
  ]);
export const coneGates = coneReps('coneGates', 'Two-Cone Gates', 'Walk and dribble through the gap. Bend gently to the outside and stop in balance.',
  (hand, watch, nextHand) => [
    { skill: 'coneDrive', beats: watch ? 6 : 4, hand, watch, route: 'gate' },
    { skill: 'gather', beats: 2, hand, recovery: 'cone', route: 'gate' },
    { skill: 'resetShot', beats: 6, hand: nextHand, driveHand: hand, recovery: 'cone', route: 'gate' },
  ]);
export const coneCurlShot = coneReps('coneCurlShot', 'Curl, Catch & Shoot', 'Start without the ball. Walk around the cone, catch your partner’s pass, set both feet, and take a close shot.',
  (hand, watch) => [
    { skill: 'coneCurl', beats: watch ? 6 : 4, hand, watch, recovery: 'cone' },
    { skill: 'coneReceive', beats: watch ? 4 : 3, hand, watch, recovery: 'cone' },
    { skill: 'shoot', beats: 6, driveHand: hand, recovery: 'cone' },
    { skill: 'resetShot', beats: 6, driveHand: hand, recovery: 'cone' },
  ]);

export type Level = typeof forest;
export const levels = { forest, canyon, summit, harbor, rooftop, garden, neon, jump: jumpStop, fakes, wall: wallPractice, form: formPractice, drive: drivePractice, look: lookUp, freeze, stoplight, between, behind, wallBounce, chestPass, overheadPass, oneHandPass, coneShot, coneCurlShot, coneLine, coneGates };

export function landingBeat(level: Level) {
  return level.shooting && !level.practice ? 1.38 : 1;
}

export function shotTiming(level: Level) {
  const release = level.practice ? 1.2 : .70;
  const impact = release + .78 / level.beatSeconds;
  const floor = impact + .63 / level.beatSeconds;
  const catchAt = floor + 1.07 / level.beatSeconds;
  return { release, impact, floor, catchAt };
}

export function nextAdventure(level: Level) {
  if (level.id === 'look') return forest;
  if (level.id === 'form' || level.id === 'freeze') return garden;
  if (level.id === 'drive') return neon;
  if (level.id === 'forest') return canyon;
  if (level.id === 'canyon') return summit;
  if (level.id === 'summit') return harbor;
  if (level.id === 'harbor') return rooftop;
  if (level.id === 'rooftop') return garden;
  if (level.id === 'garden') return neon;
}

export function lessonAt(level: Level, beat: number) {
  const index = level.segments.findIndex(section => beat < section.start + section.beats);
  const sectionIndex = index === -1 ? level.segments.length - 1 : index;
  const section = level.segments[sectionIndex];
  return { section, local: Math.min(section.beats, Math.max(0, beat - section.start)), next: level.segments[sectionIndex + 1] };
}

export function cueFor(level: Level, section: Section, stepping: boolean, landed = false, wall = false, shotPhase: 'set' | 'release' | 'hold' = 'set') {
  if (level.id === 'coneCurlShot' && section.skill === 'coneCurl') {
    return { ...drills.coneCurl, title: section.watch ? 'Watch the curl' : 'Your turn · Curl',
      hint: wall ? 'Stay put and show your partner both hands.' : `Walk around the ${section.hand === -1 ? 'left' : 'right'} side. Show both hands.` };
  }
  if (level.id === 'coneCurlShot' && section.skill === 'resetShot') {
    return { ...drills.resetShot, title: 'Return the ball', hint: wall ? 'Get your foam ball and hand it back to your partner.' : 'Return the ball to your partner, then walk back around the cone.' };
  }
  if (section.skill === 'coneDrive' && section.route) {
    const side = section.hand === -1 ? 'left' : 'right';
    return { ...drills.coneDrive, title: section.watch ? 'Watch the route' : section.route === 'line' ? 'Dribble past the marker' : 'Dribble through the gate',
      hint: section.route === 'line' ? `Walk past the marker with your ${side} hand.` : `Use your ${side} hand. Go through the gap, then bend to your ${side}.` };
  }
  if (level.id === 'coneGates' && section.skill === 'resetShot') {
    return { ...drills.resetShot, title: 'Walk back', hint: 'Hold the ball and walk back through the gate. Reset for the other side.' };
  }
  if (level.id === 'coneShot' && section.skill === 'coneDrive') {
    const side = section.hand === -1 ? 'left' : 'right';
    return { ...drills.coneDrive, title: section.watch ? 'Watch the turn' : 'Your turn · Round the cone',
      hint: wall ? `Stay put. Bounce with your ${side} hand, then gather.`
        : `Walk around the ${side} side. Keep the ball in your ${side} hand.` };
  }
  if (level.id === 'coneShot' && section.skill === 'gather') {
    return { ...drills.gather, title: 'Stop and gather', hint: 'Feet down, soft knees. Catch with two hands.', preview: 'Stop and gather' };
  }
  if (level.id === 'coneShot' && section.skill === 'resetShot' && !wall) {
    return { ...drills.resetShot, hint: 'Pick up the ball, turn, and walk back around the cone.' };
  }
  if (level.passing && (section.skill === 'passSet' || section.skill === 'passPlay')) {
    const kind = level.passing;
    const move = passInstructions[kind];
    const hand = section.hand === -1 ? 'Left' : 'Right';
    const handHint = kind === 'oneHandPass' ? hand + ' hand. ' : '';
    if (section.skill === 'passSet') return { ...drills.passSet, title: section.watch ? 'Watch the setup' : 'Get ready to pass', hint: handHint + move.setup };
    return { ...drills.passPlay, title: section.watch ? 'Watch one slow pass' : 'Your turn · Pass', hint: handHint + move.action };
  }
  if (section.trick) {
    const from = section.hand === -1 ? 'left' : 'right';
    const to = from === 'left' ? 'right' : 'left';
    if (section.skill === 'trickSet') {
      const hint = section.trick === 'between'
        ? `${to} foot forward. Start with the ball in your ${from} hand.`
        : `Soft knees. Bring the ball beside your ${from} hip.`;
      return { ...drills.trickSet, title: section.watch ? 'Watch the setup' : 'Set your feet', hint };
    }
    if (section.skill === 'trickBounce') {
      const path = section.trick === 'between' ? 'through the gap' : 'behind your hips';
      return { ...drills.trickBounce, title: section.watch ? 'Watch one slow bounce' : 'Your turn · Bounce',
        hint: `Bounce ${path}. Catch with your ${to} hand.` };
    }
  }
  if (level.id === 'stoplight') {
    if (section.skill === 'gather') return { title: 'Stop! Freeze', hint: 'Catch with two hands. Stay balanced.', mark: '■', preview: 'Catch and freeze' };
    if (section.skill === 'reset') return { title: 'New round', hint: 'Set up for a fresh dribble.', mark: '↻', preview: 'New round' };
    if (section.skill === 'right' || section.skill === 'left') return { title: 'Go! ' + section.skill + ' hand', hint: 'Bounce beside your knee. Watch for the stop signal.', mark: '▶', preview: 'Go ' + section.skill };
  }
  if (level.id === 'freeze' && section.skill === 'setShot') {
    const reps = level.segments.filter(part => part.skill === 'setShot');
    const tips = ['Feet about shoulder-width. Shooting foot slightly ahead.', 'Shooting hand under. Guide hand gently on the side.', 'Bend your knees. Pick a spot to aim at.'];
    return { ...drills.setShot, hint: tips[reps.findIndex(part => part === section)] ?? tips[0] };
  }
  if (section.signal) return { title: 'Say the number', hint: `Keep bouncing with your ${section.skill} hand.`, mark: section.signal, preview: 'Look up' };
  if (level.id === 'look' && section.skill === 'pass') return { title: 'Change hands', hint: 'Hold the ball. Start fresh on your left.', mark: '←', preview: 'Change hands' };
  if (section.skill === 'ready' && level.practice) {
    return { ...drills.ready, hint: 'Check your space. Start with soft knees and two hands on the ball.' };
  }
  if (section.skill === 'ready' && stepping) return { ...drills.ready, hint: 'Check your space in both directions. Use small steps.' };
  if (section.skill === 'pass' && section.hand === -1) {
    return { title: 'Pass to your left', hint: 'Hold the ball, then move it to your left hand.', mark: '←', preview: 'Pass to your left' };
  }
  if (section.skill === 'jump' && wall && !landed) {
    return { ...drills.jump, title: 'Set both feet', hint: 'Keep both feet down. Bend your knees a little.', preview: 'Set both feet' };
  }
  if (section.skill === 'jump' && landed) {
    return { ...drills.jump, title: 'Hold the landing', hint: 'Soft knees. Keep the ball in two hands.', mark: '✓' };
  }
  if (section.skill === 'fakePass') {
    const left = section.hand !== -1;
    const way = left ? 'left' : 'right';
    return { ...drills.fakePass, title: `Fake pass ${way}`, hint: `Look ${way}. Turn your shoulders and show the ball.`,
      mark: left ? '←' : '→', preview: `Fake pass ${way}` };
  }
  if (section.skill === 'attack') {
    const left = section.hand === -1;
    const way = left ? 'left' : 'right';
    if (wall) return { ...drills[left ? 'left' : 'right'], hint: `After the fake, bounce on your ${way}. Keep your feet down.` };
    return { ...drills.attack, title: `Drive ${way}`, hint: `Ball down first. Lead with your ${way} foot.`,
      mark: left ? '←' : '→', preview: `Drive ${way}` };
  }
  if (section.skill === 'shoot' && shotPhase === 'hold') {
    return { ...drills.shoot, title: 'Hold your reach', hint: 'Let your shooting wrist relax. Keep your balance.', mark: '✓' };
  }
  if (section.skill === 'shoot' && level.practice && shotPhase === 'set') {
    return { ...drills.shoot, title: 'Lift the ball', hint: 'Shooting hand underneath. Guide hand gently on the side.' };
  }
  if (section.skill === 'shoot' && shotPhase === 'set') {
    return { ...drills.shoot, title: 'Ready to shoot', hint: wall ? 'Aim at your wall spot. Release with the coach.' : 'Eyes on the rim. Release with the coach.' };
  }
  if (section.skill === 'shoot' && wall) {
    return { ...drills.shoot, hint: 'Gently send the foam ball toward your wall spot.' };
  }
  if (section.skill === 'finish') return { ...drills.finish, hint: level.finish, preview: level.destination ?? 'Finish' };
  if (isDirectionalDrill(section.skill)) {
    const forward = section.skill === 'forward';
    const hand = section.hand === -1 ? 'Left hand' : 'Right hand';
    if (stepping) return { ...drills[section.skill], hint: `${hand}. ${drills[section.skill].hint}` };
    const title = forward ? 'Bounce ahead' : 'Bounce beside knee';
    return { title, hint: forward ? 'Feet stay still. Aim a little ahead of your toes.' : 'Feet stay still. Aim right beside your knee.',
      mark: forward ? '↑' : '↓', preview: title };
  }
  return drills[section.skill];
}

export const BPM = 80;
export const BEAT_SECONDS = 60 / BPM;

export const routine = [
  { skill: 'ready', beats: 4 },
  { skill: 'left', beats: 12 },
  { skill: 'pass', beats: 4 },
  { skill: 'right', beats: 12 },
  { skill: 'demo', beats: 8 },
  { skill: 'cross', beats: 16 },
  { skill: 'finish', beats: 4 },
] as const;

export type Skill = typeof routine[number]['skill'];
export const segments = routine.map((section, i) => ({
  ...section,
  start: routine.slice(0, i).reduce((sum, part) => sum + part.beats, 0),
}));
export const TOTAL_BEATS = routine.reduce<number>((sum, section) => sum + section.beats, 0);
export const DURATION = TOTAL_BEATS * BEAT_SECONDS;

export const drills: Record<Skill, { title: string; hint: string; mark: string; preview: string }> = {
  ready: { title: 'Get ready', hint: 'Feet still. Bend your knees a little.', mark: '•••', preview: 'Get ready' },
  left: { title: 'Left hand', hint: 'Push the ball down beside your left knee.', mark: '←', preview: 'Left hand' },
  pass: { title: 'Pass to your right', hint: 'Hold the ball, then move it to your right hand.', mark: '→', preview: 'Pass to your right' },
  right: { title: 'Right hand', hint: 'Push the ball down beside your right knee.', mark: '→', preview: 'Right hand' },
  demo: { title: 'Watch the switch', hint: 'One bounce across the front. Other hand receives.', mark: '↔', preview: 'Watch the switch' },
  cross: { title: 'Switch hands', hint: 'Bounce across the front. Let the other hand meet it.', mark: '↔', preview: 'Try the switch' },
  finish: { title: 'Hold your ball', hint: 'You reached the forest gate!', mark: '✓', preview: 'Forest gate' },
};

export function lessonAt(beat: number) {
  const index = segments.findIndex(section => beat < section.start + section.beats);
  const sectionIndex = index === -1 ? segments.length - 1 : index;
  const section = segments[sectionIndex];
  return {
    section,
    local: Math.min(section.beats, Math.max(0, beat - section.start)),
    next: segments[sectionIndex + 1],
  };
}

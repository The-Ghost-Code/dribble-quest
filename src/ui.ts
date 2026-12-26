import { cueFor, isDirectionalDrill, landingBeat, lessonAt, nextAdventure, passTiming, shotTiming } from './content/levels.ts';
import type { Level } from './content/levels.ts';

export type Mode = 'setup' | 'playing' | 'paused' | 'finished' | 'error';

export function element<T extends HTMLElement = HTMLElement>(id: string) {
  return document.getElementById(id) as T;
}

function observation(level: Level, wall: boolean) {
  if (level.shooting) return wall ? 'Did both feet stay planted while the shooting hand reached toward the wall spot?' : 'Did the guide hand stay on the side? Watch for a relaxed shooting wrist and balanced feet after release.';
  switch (level.id) {
    case 'jump': return 'Did both feet land together with soft knees? For the planted version, look for a balanced bend.';
    case 'fakes': return 'Did the ball leave the hand before the first step? Look for the right foot leading a right drive.';
    case 'canyon': return 'Can you see two bounces ahead of the toes and two beside the knee on each hand?';
    case 'look': return 'Can your player say the number while keeping the next bounce within reach?';
    case 'between': return 'Watch for opposite foot forward, a single bounce through the gap, and a catch with the other hand.';
    case 'behind': return 'Watch for one low bounce behind the hips and a catch on the opposite side, with feet still.';
    case 'wallBounce': return 'Did the ball bounce on the floor before hitting the wall? Was the return within reach?';
    case 'chestPass': return 'Did your player step toward the receiver and finish with thumbs down?';
    case 'overheadPass': return 'Did the ball start just above the forehead and travel toward the receiver’s hands?';
    case 'oneHandPass': return 'Did the passing hand push out from beside the hip? Did the bounce rise toward the receiver’s waist?';
    case 'coneShot': return wall ? 'Can your player gather, keep both feet planted, and hold the shooting reach?' : 'Can your player keep the outside hand on the dribble, then stop balanced before shooting?';
    case 'coneCurlShot': return 'Can your player show two hands, catch the pass, and finish the shot in balance?';
    case 'coneLine': return 'Did your player gather and turn before dribbling back with the other hand?';
    case 'coneGates': return 'Can your player keep the ball within reach through the gap and around the outside?';
    case 'stoplight': return 'On Stop, did your player catch with both hands and freeze in balance?';
    default: return 'Watch one crossover. Did one low bounce travel across the front into the other hand?';
  }
}

export function createUi() {
  const setup = element('setup');
  const hud = element('hud');
  const interruption = element('interruption');
  const result = element('result');
  const error = element('error');
  const time = element('time');
  const progress = element('progress');
  const cueTitle = element('cue-title');
  const cueHint = element('cue-hint');
  const cueMark = element('cue-mark');
  const stepCount = element('step-count');
  const preview = element('preview');
  const next = element('next-move');
  const announcement = element('announcement');
  const lookSignal = element('look-signal');
  const pips = [...document.querySelectorAll('.pips i')];
  const sceneFooter = element('scene-footer');
  const closeup = element('closeup');
  const detailCaption = element('detail-caption');
  const liveControls = element('live-controls');
  const edition = element('edition');
  const pause = element<HTMLButtonElement>('pause');
  let previousMove = -1;
  let previousCount = -1;
  let previousSecond = -1;

  return {
    setLesson(level: Level, stepping: boolean, wall: boolean) {
      const isCanyon = level.id === 'canyon';
      element('coach-question').textContent = observation(level, wall);
      const seconds = Math.ceil(level.duration);
      document.body.dataset.level = level.id;
      element('rhythm-mode').textContent = level.practice ? 'Practice · Learn the steps' : 'Adventure · Match the coach';
      document.title = `Dribble Quest · ${level.title}`;
      const [first, ...rest] = level.title.split(' ');
      const accent = document.createElement('em');
      accent.textContent = rest.join(' ');
      element('title').replaceChildren(first, document.createElement('br'), accent);
      element('lesson-intro').textContent = stepping
        ? 'Take two small steps forward, then two back. Use one bounce per step.'
        : level.intro;
      element('lesson-time').textContent = `${seconds} seconds`;
      element('start').firstChild!.textContent = level.practice ? 'Start practice ' : 'Start adventure ';
      element('lesson-tempo').textContent = level.practice ? 'Slow demo' : 'Follow along';
      const useWall = wall || level.passing === 'wallBounce';
      element('lesson-stance').textContent = useWall ? 'Foam ball' : level.passing ? 'Bring a partner' : level.shooting ? 'Use a hoop' : level.practice ? 'Practice court' : stepping ? 'Small steps' : 'Feet stay still';
      element('space-note').textContent = useWall
        ? 'Use a foam ball and a grown-up-approved bare wall away from windows, lights, and breakables.'
        : level.passing ? 'Stand a few steps apart. A grown-up can be your partner. Leave clear space overhead and around you.'
        : level.id === 'coneShot' || level.id === 'coneCurlShot' ? 'Use one soft cone or a flat marker and a hoop. Walk the route first. Leave room to turn and walk back.'
        : level.shooting ? 'Use a hoop and clear the floor. Choose foam ball and wall for indoor practice.'
        : level.practice
        ? 'Ask a grown-up to check your space. Use a flat floor with room around you.'
        : isCanyon
        ? 'For small steps, ask a grown-up to clear a flat space in front of and behind you.'
        : 'Find a flat, clear spot with room to bounce the ball on both sides.';
      element('step-option').hidden = !isCanyon;
      element('wall-option').hidden = !level.shooting || level.id === 'wall';
      element('stage').setAttribute('aria-label', `${level.title} game`);
      element('scene-label').textContent = level.title;
      element('finish-title').textContent = level.finish;
      element('finish-message').textContent = `You finished the ${seconds}-second lesson.`;
      if (level.id === 'look') element('finish-message').textContent = 'Which hand was easier when you looked up? Try those bounces on the forest trail.';
      if (level.id === 'form') element('finish-message').textContent = 'Could you hold your reach until the ball hit the target? Try the same release in Garden Hoops.';
      if (level.id === 'drive') element('finish-message').textContent = 'Ask your partner which foot stepped first on the left-hand drive. Try it again in Neon Switch.';
      const nextLevel = nextAdventure(level);
      element('next-level').hidden = !nextLevel;
      if (nextLevel) element('next-level').textContent = `Try ${nextLevel.title}`;
    },
    show(mode: Mode, errorAtSetup = false) {
      document.body.dataset.mode = mode;
      document.body.toggleAttribute('data-from-setup', errorAtSetup);
      setup.hidden = mode !== 'setup' && !errorAtSetup;
      sceneFooter.hidden = setup.hidden;
      element('court-picker').hidden = setup.hidden;
      hud.hidden = mode !== 'playing' && mode !== 'paused';
      liveControls.hidden = hud.hidden;
      edition.hidden = mode !== 'setup';
      pause.disabled = mode !== 'playing';
      interruption.hidden = mode !== 'paused';
      result.hidden = mode !== 'finished';
      error.hidden = mode !== 'error';
      if (mode === 'setup') {
        previousMove = -1;
        announcement.textContent = '';
      }
      if (mode !== 'playing' && mode !== 'paused') closeup.hidden = true;
    },
    resetCue() {
      previousMove = -1;
      previousSecond = -1;
      previousCount = -1;
    },
    draw(level: Level, stepping: boolean, wall: boolean, beat: number, remaining: number, hasDetail: boolean) {
      const { section, local, next: upcoming } = lessonAt(level, beat);
      const landed = section.skill === 'jump' && local >= landingBeat(level);
      const timing = shotTiming(level);
      const shotPhase = section.skill !== 'shoot' || local < timing.release ? 'set'
        : local < timing.release + .45 / level.beatSeconds ? 'release' : 'hold';
      const passReturn = section.skill === 'passPlay' && Boolean(level.passing) && local >= passTiming(section).arrive;
      const cueStart = section.start + (passReturn ? passTiming(section).arrive : landed ? landingBeat(level)
        : shotPhase === 'release' ? timing.release : shotPhase === 'hold' ? timing.release + .45 / level.beatSeconds : 0);
      const move = passReturn
        ? { title: 'Ready hands', hint: level.passing === 'wallBounce' ? 'Catch the return and reset.' : 'Have your partner pass it back. Catch and reset.', mark: '↻' }
        : cueFor(level, section, stepping, landed, wall, shotPhase);
      hud.classList.toggle('release-now', shotPhase === 'release');
      const changed = previousMove !== cueStart;
      const sideView = isDirectionalDrill(section.skill);
      const frontView = ['demo', 'cross', 'jump', 'setShot', 'shoot', 'fakePass', 'pump', 'attack', 'pumpLeft', 'pumpRight'].includes(section.skill);
      closeup.hidden = !hasDetail || (!sideView && !frontView && !section.trick && !level.passing);
      if (changed) {
        closeup.dataset.angle = level.passing ? 'pass' : section.trick ? 'trick' : sideView ? 'side' : 'front';
        closeup.dataset.mirrored = String(!level.passing && !section.trick && (!sideView || section.hand === -1));
        detailCaption.textContent = level.passing ? 'Passing angle' : section.trick ? 'Side-rear view' : sideView ? 'Side view · Ahead →' : 'Front view · Same sides';
        previousMove = cueStart;
        lookSignal.hidden = !section.signal;
        lookSignal.textContent = section.signal ?? '';
        cueTitle.textContent = move.title;
        cueHint.textContent = move.hint;
        preview.setAttribute('aria-hidden', String(!upcoming));
        next.textContent = upcoming ? cueFor(level, upcoming, stepping, false, wall).preview : '';
        announcement.textContent = upcoming
          ? `${move.title}. ${move.hint} Up next, ${next.textContent}.`
          : `${move.title}. ${move.hint}`;
        if (section.signal) {
          announcement.textContent += ' Number ' + section.signal + '.';
        }
      }
      const count = Math.floor(beat) % 4;
      if (count !== previousCount || changed) {
        previousCount = count;
        cueMark.textContent = section.skill === 'ready' ? String(4 - Math.floor(local)) : move.mark;
        stepCount.hidden = !sideView;
        stepCount.textContent = stepCount.hidden ? '' : `${1 + Math.floor(local)} / 2`;
        pips.forEach((pip, i) => pip.classList.toggle('active', i === count));
      }
      const seconds = Math.ceil(remaining);
      if (seconds !== previousSecond) {
        previousSecond = seconds;
        time.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
      }
      progress.style.setProperty('--progress', String(beat / level.totalBeats));
      return changed ? `${move.title}. ${move.hint}` : undefined;
    },
  };
}

import { drills, lessonAt, TOTAL_BEATS } from './content/rookie-forest.ts';
import type { Skill } from './content/rookie-forest.ts';

export type Mode = 'setup' | 'playing' | 'paused' | 'finished' | 'error';

export function element<T extends HTMLElement = HTMLElement>(id: string) {
  return document.getElementById(id) as T;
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
  const preview = element('preview');
  const next = element('next-move');
  const announcement = element('announcement');
  const pips = [...document.querySelectorAll('.pips i')];
  const sceneFooter = element('scene-footer');
  const closeup = element('closeup');
  const liveControls = element('live-controls');
  const edition = element('edition');
  const pause = element<HTMLButtonElement>('pause');
  let previousMove: Skill | undefined;
  let previousCount = -1;
  let previousSecond = -1;

  return {
    show(mode: Mode, errorAtSetup = false) {
      document.body.dataset.mode = mode;
      document.body.toggleAttribute('data-from-setup', errorAtSetup);
      setup.hidden = mode !== 'setup' && !errorAtSetup;
      sceneFooter.hidden = setup.hidden;
      hud.hidden = mode !== 'playing' && mode !== 'paused';
      liveControls.hidden = hud.hidden;
      edition.hidden = !liveControls.hidden;
      pause.disabled = mode !== 'playing';
      interruption.hidden = mode !== 'paused';
      result.hidden = mode !== 'finished';
      error.hidden = mode !== 'error';
      if (mode === 'setup') {
        previousMove = undefined;
        announcement.textContent = '';
      }
      if (mode !== 'playing' && mode !== 'paused') closeup.hidden = true;
    },
    resetCue() {
      previousMove = undefined;
      previousSecond = -1;
      previousCount = -1;
    },
    draw(beat: number, remaining: number, hasDetail: boolean) {
      const { section, local, next: upcoming } = lessonAt(beat);
      const move = drills[section.skill];
      const changed = previousMove !== section.skill;
      closeup.hidden = !hasDetail || (section.skill !== 'demo' && section.skill !== 'cross');
      if (changed) {
        previousMove = section.skill;
        cueTitle.textContent = move.title;
        cueHint.textContent = move.hint;
        preview.setAttribute('aria-hidden', String(!upcoming));
        next.textContent = upcoming ? drills[upcoming.skill].preview : '';
        announcement.textContent = upcoming
          ? `${move.title}. ${move.hint} Up next, ${drills[upcoming.skill].preview}.`
          : `${move.title}. ${move.hint}`;
      }
      const count = Math.floor(beat) % 4;
      if (count !== previousCount || changed) {
        previousCount = count;
        cueMark.textContent = section.skill === 'ready' ? String(4 - Math.floor(local)) : move.mark;
        pips.forEach((pip, i) => pip.classList.toggle('active', i === count));
      }
      const seconds = Math.ceil(remaining);
      if (seconds !== previousSecond) {
        previousSecond = seconds;
        time.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
      }
      progress.style.setProperty('--progress', String(beat / TOTAL_BEATS));
      return changed ? `${move.title}. ${move.hint}` : undefined;
    },
  };
}

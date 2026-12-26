import { skills } from './content/skills.ts';
import { element } from './ui.ts';
import type { CourtGameKind } from './core/court-games.ts';

export function installSkillBoard(chooseDrill: (id: string) => void, chooseGame: (id: CourtGameKind) => void) {
  const dialog = element<HTMLDialogElement>('skill-board');
  const picker = element<HTMLSelectElement>('skill-picker');
  const add = element<HTMLButtonElement>('skill-point');
  const undo = element<HTMLButtonElement>('skill-minus');
  const coached = element('play-coached-skill');
  const video = element<HTMLAnchorElement>('skill-video');
  const points = skills.map(() => 0);
  let selected = 0;
  skills.forEach((skill, i) => picker.add(new Option(skill.name, String(i))));

  function render() {
    const skill = skills[selected];
    const count = points[selected];
    element('skill-group').textContent = skill.group;
    element('skill-name').textContent = skill.name;
    element('skill-setup').textContent = skill.setup;
    element('skill-play').textContent = skill.play;
    element('skill-check').textContent = skill.check;
    coached.hidden = !('lesson' in skill) && !('game' in skill);
    coached.textContent = 'game' in skill ? 'Open the scoreboard' : 'See coached drill and prize';
    video.hidden = !('video' in skill);
    if ('video' in skill) video.href = skill.video;
    element('skill-counter').hidden = skill.goal === 0;
    element('skill-points').textContent = count === skill.goal ? 'Challenge complete!'
      : count + ' / ' + skill.goal + (skill.name === 'Around the World' ? ' spots' : ' reps');
    add.disabled = count >= skill.goal;
    undo.disabled = count === 0;
    add.textContent = skill.name === 'Around the World' ? 'Made this spot' : 'Count one rep';
  }
  coached.onclick = () => {
    const skill = skills[selected];
    if ('lesson' in skill) { dialog.close(); chooseDrill(skill.lesson); }
    if ('game' in skill) { dialog.close(); chooseGame(skill.game); }
  };
  picker.onchange = () => { selected = Number(picker.value); render(); };
  add.onclick = () => { if (!add.disabled) points[selected]++; render(); };
  undo.onclick = () => { if (!undo.disabled) points[selected]--; render(); };
  element('skill-reset').onclick = () => { points[selected] = 0; render(); };
  element('open-skill-board').onclick = () => { render(); dialog.showModal(); };
}

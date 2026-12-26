import { hex } from './content/jerseys.ts';
import { collection } from './core/rewards.ts';
import type { Reward, Rewards } from './core/rewards.ts';
import { element } from './ui.ts';

type Progress = ReturnType<Rewards['snapshot']>;

function swatch(node: HTMLElement, reward: Reward) {
  node.classList.toggle('coach-swatch', reward.kind === 'coach');
  if (reward.kind === 'jersey') {
    node.style.setProperty('--jersey', hex(reward.item.body));
    node.style.setProperty('--trim', hex(reward.item.trim));
    node.textContent = reward.item.number;
  } else {
    node.style.setProperty('--skin', hex(reward.item.skin));
    node.style.setProperty('--hair', hex(reward.item.hair));
    node.style.setProperty('--band', hex(reward.item.band));
    node.textContent = '';
  }
}

function nextMessage({ count, next }: Progress) {
  if (!next) return 'Collection complete!';
  const remaining = next.item.finishes - count;
  const name = next.kind === 'jersey' ? `the ${next.item.name} jersey` : `Coach ${next.item.name}`;
  return `Finish ${remaining === 1 ? 'one round' : `${remaining} more rounds`} to earn ${name}.`;
}

export function createWardrobe(equip: (id: string) => void) {
  const toggle = element('jersey-toggle');
  const wardrobe = element('wardrobe');
  const wear = element<HTMLButtonElement>('wear-reward');
  let reward: Reward | undefined;
  const choices = collection.map(choice => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'small-button jersey-choice';
    const sample = document.createElement('span');
    sample.className = 'jersey-swatch';
    sample.setAttribute('aria-hidden', 'true');
    swatch(sample, choice);
    const name = document.createElement('strong');
    name.textContent = choice.item.name;
    const state = document.createElement('small');
    button.append(sample, name, state);
    button.addEventListener('click', () => equip(choice.item.id));
    element(choice.kind === 'jersey' ? 'jersey-list' : 'coach-list').append(button);
    return { choice, button, state };
  });
  toggle.addEventListener('click', () => {
    wardrobe.hidden = !wardrobe.hidden;
    toggle.setAttribute('aria-expanded', String(!wardrobe.hidden));
    if (!wardrobe.hidden) wardrobe.scrollIntoView({ block: 'nearest' });
  });
  wear.addEventListener('click', () => { if (reward) equip(reward.item.id); });

  return {
    update(progress: Progress) {
      const { count, equipped, coach } = progress;
      const jerseyWorn = progress.gear.jersey || progress.gear.outfit ? undefined : equipped;
      const chosenCoach = progress.gear.character ? undefined : coach;
      element('next-reward').textContent = nextMessage(progress);
      element('finish-count').textContent = !progress.next
        ? 'Collection complete'
        : `${count} ${count === 1 ? 'round' : 'rounds'} finished`;
      for (const { choice, button, state } of choices) {
        const { item } = choice;
        const wearing = (choice.kind === 'jersey' ? jerseyWorn : chosenCoach) === item;
        button.disabled = item.finishes > count;
        button.setAttribute('aria-pressed', String(wearing));
        state.textContent = button.disabled ? `${item.finishes} ${item.finishes === 1 ? 'finish' : 'finishes'}`
          : choice.kind === 'jersey' ? (wearing ? 'Wearing' : 'Ready to wear') : (wearing ? 'Selected' : 'Ready to play');
      }
      wear.disabled = Boolean(reward && (reward.kind === 'jersey' ? jerseyWorn : chosenCoach) === reward.item);
      wear.textContent = reward?.kind === 'coach' ? (wear.disabled ? 'Selected' : 'Choose') : (wear.disabled ? 'Wearing' : 'Wear it');
    },
    finish(progress: Progress, unlocked: Reward | undefined, showProgress = true) {
      reward = unlocked;
      element('reward-card').hidden = !unlocked;
      const note = element('finish-reward-note');
      note.hidden = Boolean(unlocked) || !showProgress;
      note.textContent = nextMessage(progress);
      if (unlocked) {
        swatch(element('reward-swatch'), unlocked);
        const name = unlocked.kind === 'jersey' ? `${unlocked.item.name} jersey` : `Coach ${unlocked.item.name}`;
        element('reward-title').textContent = `${name} unlocked!`;
      }
    },
  };
}

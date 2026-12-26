import { hex } from './content/jerseys.ts';
import { gear, challengePrizes } from './content/shop.ts';
import type { Gear } from './content/shop.ts';
import type { Rewards } from './core/rewards.ts';
import { element } from './ui.ts';

type Progress = ReturnType<Rewards['snapshot']>;
const labels = { hat: 'Hat', jersey: 'Jersey', shoes: 'Shoes', shorts: 'Shorts', outfit: 'Jersey & shorts', character: 'Coach' };

export function createShop(buy: (item: Gear) => Promise<boolean>, equip: (item: Gear) => void, preview: (item: Gear, back: boolean) => void) {
  const dialog = element<HTMLDialogElement>('gem-shop');
  const status = element('shop-status');
  const list = element('shop-items');
  const frontBalance = element('gem-balance');
  const balance = element('shop-balance');
  let progress: Progress;
  let trying: Gear | undefined;
  let back = false;
  const turn = element('turn-player');
  turn.onclick = () => {
    back = !back;
    turn.textContent = back ? 'See front' : 'See back';
    if (trying) preview(trying, back);
  };
  const tryBuy = element<HTMLButtonElement>('try-buy');
  tryBuy.onclick = () => { if (trying) element<HTMLButtonElement>('shop-' + trying.id).click(); };
  function updateTryBuy() {
    if (!trying) return;
    const action = element<HTMLButtonElement>('shop-' + trying.id);
    tryBuy.textContent = action.textContent;
    tryBuy.disabled = action.disabled;
  }
  const choices = gear.map(item => {
    const challenge = challengePrizes.find(prize => prize.item === item);
    const card = document.createElement('li');
    card.className = 'shop-item';
    const icon = document.createElement('span');
    icon.className = 'shop-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.style.setProperty('--gear', hex(item.color));
    icon.style.setProperty('--accent', hex(item.accent));
    icon.textContent = item.mark;
    const info = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = item.name;
    const kind = document.createElement('small');
    kind.textContent = labels[item.kind];
    info.append(name, document.createElement('br'), kind);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'small-button';
    button.id = 'shop-' + item.id;
    button.addEventListener('click', async () => {
      if (progress.items.some(owned => owned === item)) {
        equip(item);
        status.textContent = progress.gear[item.kind] === item ? `${item.name} selected.` : `${item.name} removed.`;
      } else {
        button.disabled = true;
        status.textContent = await buy(item) ? `${item.name} unlocked and selected!` : 'That item is unavailable.';
      }
    });
    const tryOn = document.createElement('button');
    tryOn.type = 'button';
    tryOn.id = 'try-' + item.id;
    tryOn.className = 'small-button';
    tryOn.textContent = 'Try on';
    tryOn.setAttribute('aria-label', 'Try on ' + item.name);
    tryOn.onclick = () => {
      element('fitting').hidden = false;
      element('try-name').textContent = item.name + (challenge ? ' · ' + challenge.title + ' prize' : ' · ' + item.price + ' gems');
      trying = item;
      updateTryBuy();
      back = false;
      turn.textContent = 'See back';
      preview(item, back);
      element('fitting').scrollIntoView({block: 'nearest'});
    };
    card.append(icon, info, tryOn, button);
    list.append(card);
    return { item, button, challenge };
  });

  return {
    open() {
      status.textContent = '';
      trying = undefined;
      element('fitting').hidden = true;
      dialog.showModal();
    },
    update(next: Progress) {
      progress = next;
      frontBalance.textContent = balance.textContent = `${progress.gems} gems`;
      choices.forEach(({ item, button, challenge }) => {
        const owned = progress.items.some(entry => entry === item);
        const selected = progress.gear[item.kind] === item;
        button.disabled = !owned && (challenge !== undefined || progress.gems < item.price);
        button.textContent = owned ? (selected ? 'Remove' : 'Use') : challenge ? 'Finish ' + challenge.title + ' to unlock' : `Buy · ${item.price} gems`;
        button.setAttribute('aria-label', `${button.textContent} · ${item.name}`);
      });
      updateTryBuy();
    },
  };
}

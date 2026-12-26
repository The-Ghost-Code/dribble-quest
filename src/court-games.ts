import { defaultWorldRules, newCourtGame, recordCourtShot, worldRoute } from './core/court-games.ts';
import type { CourtGame, CourtGameKind, WorldRules } from './core/court-games.ts';
import { drawWorldMap } from './world-map.ts';
import { element } from './ui.ts';

const labels = { world: 'Around the World', bump: 'Bump / Knockout' };

export function installCourtGames(onOpen: () => void) {
  const dialog = element<HTMLDialogElement>('court-game');
  const setup = element<HTMLFormElement>('court-game-setup');
  const count = element<HTMLSelectElement>('court-game-count');
  const names = element('court-game-names');
  const round = element('court-game-round');
  const scores = element('court-game-scores');
  const settings = element<HTMLFieldSetElement>('world-settings');
  const map = element<HTMLCanvasElement>('world-map');
  const buttons = [...dialog.querySelectorAll<HTMLButtonElement>('[data-court-shot]')];
  const undo = element<HTMLButtonElement>('court-game-undo');
  let kind: CourtGameKind = 'world';
  type Save = { game: CourtGame; history: CourtGame[] };
  const games: Partial<Record<CourtGameKind, Save>> = {};
  for (const mode of ['world', 'bump'] as const) {
    try {
      const raw = localStorage.getItem('dq.court-game.' + mode);
      if (raw) games[mode] = JSON.parse(raw);
    } catch { /* Offer a new game if storage is unavailable. */ }
  }

  function persist() {
    const save = games[kind];
    if (!save) return false;
    try { localStorage.setItem('dq.court-game.' + kind, JSON.stringify(save)); return true; }
    catch { return false; }
  }

  function drawNames(saved: string[] = []) {
    names.replaceChildren();
    for (let i = 0; i < Number(count.value); i++) {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.name = 'player';
      input.maxLength = 24;
      input.autocomplete = 'off';
      input.value = saved[i] ?? '';
      input.placeholder = 'Player ' + (i + 1);
      label.append('Player ' + (i + 1), input);
      names.append(label);
    }
  }

  function readRules(): WorldRules {
    const form = new FormData(setup);
    return {
      distance: form.get('distance') === '3' ? '3' : '2',
      layIns: form.has('layIns'),
      returnTrip: form.get('direction') === 'back',
      retry: form.get('missRule') === 'retry',
    };
  }

  function previewRoute() {
    const route = worldRoute(readRules());
    element('world-preview').textContent = route.length + ' makes · ' + route.join(' → ');
  }
  settings.onchange = previewRoute;

  function showSetup() {
    setup.hidden = false;
    round.hidden = true;
    const previous = games[kind]?.game.names;
    const min = kind === 'world' ? 2 : 3;
    const choices = Array.from({ length: 7 - min }, (_, index) => new Option(String(min + index)));
    count.replaceChildren(...choices);
    count.value = String(previous?.length ?? min);
    drawNames(previous);
    settings.hidden = settings.disabled = kind !== 'world';
    if (kind === 'world') {
      const rules = games.world?.game.rules ?? defaultWorldRules;
      element<HTMLSelectElement>('world-distance').value = rules.distance;
      element<HTMLSelectElement>('world-direction').value = rules.returnTrip ? 'back' : 'out';
      element<HTMLInputElement>('world-lay-ins').checked = rules.layIns;
      element<HTMLSelectElement>('world-miss-rule').value = rules.retry ? 'retry' : 'stay';
      previewRoute();
    }
  }

  function draw(status = '') {
    const save = games[kind];
    if (!save) { showSetup(); return; }
    const { game, history } = save;
    setup.hidden = true;
    round.hidden = false;
    const rules = game.rules ?? defaultWorldRules;
    const route = worldRoute(rules);
    const step = game.makes[game.turn];
    const returning = rules.returnTrip && step >= Math.ceil(route.length / 2);
    map.hidden = kind !== 'world';
    if (kind === 'world') drawWorldMap(map, game);
    const contenders = kind === 'world' ? game.names.map((_, i) => i) : game.order;
    const top = Math.max(...contenders.map(i => game.makes[i]));
    const leaders = contenders.filter(i => game.makes[i] === top).map(i => game.names[i]).join(', ');
    element('court-game-turn').textContent = game.winner !== null ? game.names[game.winner] + ' wins!'
      : kind === 'world' ? game.names[game.turn] + ' shoots'
      : game.names[game.order[0]] + ' leads · ' + game.names[game.order[1]] + ' follows';
    element('court-game-info').textContent = game.winner !== null ? 'Start a new game to play again.'
      : kind === 'world' ? route[step] + ' · ' + (step + 1) + ' of ' + route.length
        + (returning ? ' · On the way back' : '') + (game.secondTry ? ' · Second try!' : '')
      : game.order.length + ' still in' + (game.order.length > 2 ? ' · Next in line: ' + game.names[game.order[2]] : ' · Final two')
        + (top ? ' · Most makes still in: ' + leaders : '');
    element('court-game-status').textContent = status || (kind === 'world' && game.winner === null
      ? rules.distance + '-point arc · ' + (rules.retry ? 'Two misses send you back to the start.' : 'One miss ends your turn. Keep your spot.') : '');
    scores.replaceChildren();
    game.names.forEach((name, i) => {
      const row = document.createElement('li');
      const title = document.createElement('strong');
      const result = document.createElement('span');
      title.textContent = name;
      result.textContent = kind === 'world' ? game.makes[i] + ' / ' + route.length + ' · ' + (route[game.makes[i]] ?? 'Finished')
        : !game.order.includes(i) ? 'Out · ' + game.makes[i] + ' made' : game.makes[i] + ' made';
      row.classList.toggle('shot-out', kind === 'bump' && !game.order.includes(i));
      row.append(title, result);
      scores.append(row);
    });
    for (const button of buttons) {
      const lane = Number(button.dataset.lane ?? 0);
      button.hidden = kind === 'world' && lane === 1;
      button.disabled = game.winner !== null;
      const shooter = kind === 'bump' && game.winner === null ? game.names[game.order[lane]] : '';
      button.textContent = (shooter ? shooter + ' · ' : '') + (button.dataset.courtShot === 'make' ? 'Made it' : 'Missed');
    }
    undo.disabled = history.length === 0;
  }

  count.onchange = () => drawNames(new FormData(setup).getAll('player').map(String));
  setup.onsubmit = event => {
    event.preventDefault();
    const roster = new FormData(setup).getAll('player').map((name, i) => String(name).trim() || 'Player ' + (i + 1));
    games[kind] = { game: newCourtGame(kind, roster, readRules()), history: [] };
    persist();
    draw();
    buttons[0].focus();
  };
  buttons.forEach(button => {
    button.onclick = () => {
      const save = games[kind];
      if (!save || save.game.winner !== null) return;
      const made = button.dataset.courtShot === 'make';
      const lane = Number(button.dataset.lane ?? 0);
      const before = save.game;
      const result = recordCourtShot(before, made, lane);
      if (result !== before) {
        save.history = [...save.history.slice(-49), before];
        save.game = result;
        persist();
      }
      const note = kind === 'world' && !made && before.secondTry ? before.names[before.turn] + ' goes back to the start.'
        : kind === 'bump' && !made ? 'Miss. Rebound and try a short shot.'
        : kind === 'bump' && lane === 1 ? before.names[before.order[0]] + ' is out.'
        : '';
      draw(note);
    };
  });
  undo.onclick = () => {
    const save = games[kind];
    if (!save) return;
    save.game = save.history.pop() ?? save.game;
    persist();
    draw('Last scoring change undone.');
  };
  element('court-game-new').onclick = showSetup;
  element('court-game-cancel').onclick = () => { if (games[kind]) draw(); else dialog.close(); };
  element('court-game-save').onclick = () => {
    element('court-game-saved').textContent = persist() ? labels[kind] + ' saved on this device.' : labels[kind] + ' is paused in this tab.';
    dialog.close();
  };
  function open(mode: CourtGameKind) {
    kind = mode;
    onOpen();
    element('court-game-saved').textContent = '';
    element('court-game-title').textContent = labels[kind];
    element('court-game-rules').textContent = kind === 'world'
      ? 'Start on the left. Make a shot to move to the next spot and keep shooting. With one shot, a miss passes the turn and you keep your spot. With two shots, try again from the same spot. A second miss sends you back to the start and passes the turn. For out and back, turn around after the farthest spot and shoot your way home. First to finish wins.'
      : 'Use two balls and a single line. The second player shoots after the first releases. A miss means rebound and keep shooting. If the second player scores first, the lead player is out. After a make, hand the ball to the next person in line and go to the back. Last player left wins. Use the non-contact version.';
    draw();
    dialog.showModal();
  }
  element('open-world-game').onclick = () => open('world');
  element('open-bump-game').onclick = () => open('bump');
  return open;
}

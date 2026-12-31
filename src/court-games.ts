import { defaultWorldRules, freeThrowWinners, newCourtGame, newFreeThrowGame, recordCourtShot, worldRoute } from './core/court-games.ts';
import type { CourtGame, CourtGameKind, FreeThrowGame, WorldRules } from './core/court-games.ts';
import { drawWorldMap } from './world-map.ts';
import { drawCourt, drawTarget, freeThrowSpot, playerBadge } from './court-map.ts';
import { element } from './ui.ts';

const labels = { world: 'Around the World', bump: 'Bump / Knockout', free: 'Free Throw Challenge' };

export function installCourtGames(onOpen: () => void) {
  const dialog = element<HTMLDialogElement>('court-game');
  const setup = element<HTMLFormElement>('court-game-setup');
  const count = element<HTMLSelectElement>('court-game-count');
  const names = element('court-game-names');
  const round = element('court-game-round');
  const scores = element('court-game-scores');
  const settings = element<HTMLFieldSetElement>('world-settings');
  const limit = element<HTMLSelectElement>('free-limit');
  const map = element<HTMLCanvasElement>('world-map');
  const buttons = [...dialog.querySelectorAll<HTMLButtonElement>('[data-court-shot]')];
  const undo = element<HTMLButtonElement>('court-game-undo');
  let kind: CourtGameKind = 'world';
  type Save = { game: CourtGame; history: CourtGame[] };
  const games: Partial<Record<CourtGameKind, Save>> = {};
  for (const mode of ['world', 'bump', 'free'] as const) {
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
    const min = kind === 'free' ? 1 : kind === 'world' ? 2 : 3;
    const choices = Array.from({ length: 7 - min }, (_, index) => new Option(String(min + index)));
    count.replaceChildren(...choices);
    count.value = String(previous?.length ?? Math.max(2, min));
    drawNames(previous);
    element('free-settings').hidden = kind !== 'free';
    const free = games.free?.game;
    if (kind === 'free' && free?.kind === 'free') limit.value = String(free.limit);
    settings.hidden = settings.disabled = kind !== 'world';
    if (kind === 'world') {
      const world = games.world?.game;
      const rules = world?.kind === 'world' ? world.rules ?? defaultWorldRules : defaultWorldRules;
      element<HTMLSelectElement>('world-distance').value = rules.distance;
      element<HTMLSelectElement>('world-direction').value = rules.returnTrip ? 'back' : 'out';
      element<HTMLInputElement>('world-lay-ins').checked = rules.layIns;
      element<HTMLSelectElement>('world-miss-rule').value = rules.retry ? 'retry' : 'stay';
      previewRoute();
    }
  }

  function addScore(name: string, result: string, player?: number, active = false, out = false) {
    const row = document.createElement('li');
    const title = document.createElement('strong');
    const tally = document.createElement('span');
    if (player !== undefined) title.append(playerBadge(player));
    title.append(name);
    tally.textContent = result;
    row.classList.toggle('active-shooter', active);
    row.classList.toggle('shot-out', out);
    row.append(title, tally);
    scores.append(row);
  }

  function drawFreeThrows(game: FreeThrowGame, winners: number[]) {
    const { names, turn, attempts, makes, limit } = game;
    const finished = winners.length > 0;
    if (!finished) {
      map.setAttribute('aria-label', names[turn] + ' at the center of the free-throw line');
      const ctx = drawCourt(map);
      if (ctx) drawTarget(ctx, freeThrowSpot, turn);
    }
    element('court-game-turn').textContent = !finished ? names[turn] + ' shoots'
      : names.length === 1 ? 'Finished!'
      : winners.length === 1 ? names[winners[0]] + ' wins!'
      : 'Tie! ' + winners.map(i => names[i]).join(' · ');
    element('court-game-info').textContent = finished ? makes[winners[0]] + ' of ' + limit + ' made'
      : 'Shot ' + (attempts + 1) + ' of ' + limit + ' · ' + makes[turn] + ' made';
    names.forEach((name, i) => {
      const taken = i < turn ? limit : i === turn ? attempts : 0;
      addScore(name, makes[i] + ' made · ' + taken + ' / ' + limit + ' shots', i, !finished && i === turn);
    });
  }

  function drawCourtScores(game: Exclude<CourtGame, FreeThrowGame>, status: string) {
    const { names, makes, turn, winner, order } = game;
    const heading = element('court-game-turn');
    const info = element('court-game-info');
    const message = element('court-game-status');
    heading.textContent = winner !== null ? names[winner] + ' wins!'
      : game.kind === 'world' ? names[turn] + ' shoots'
      : names[order[0]] + ' leads · ' + names[order[1]] + ' follows';
    message.textContent = status;
    if (game.kind === 'world') {
      drawWorldMap(map, game);
      const rules = game.rules ?? defaultWorldRules;
      const route = worldRoute(rules);
      const step = makes[turn];
      const returning = rules.returnTrip && step >= Math.ceil(route.length / 2);
      info.textContent = winner !== null ? 'Start a new game to play again.'
        : route[step] + ' · ' + (step + 1) + ' of ' + route.length
          + (returning ? ' · On the way back' : '') + (game.secondTry ? ' · Second try!' : '');
      if (!status && winner === null) {
        message.textContent = rules.distance + '-point arc · ' + (rules.retry ? 'Two misses send you back to the start.' : 'One miss ends your turn. Keep your spot.');
      }
      names.forEach((name, i) => {
        addScore(name, makes[i] + ' / ' + route.length + ' · ' + (route[makes[i]] ?? 'Finished'), i, winner === null && turn === i);
      });
      return;
    }
    const top = Math.max(...order.map(i => makes[i]));
    const leaders = order.filter(i => makes[i] === top).map(i => names[i]).join(', ');
    info.textContent = winner !== null ? 'Start a new game to play again.'
      : order.length + ' still in' + (order.length > 2 ? ' · Next in line: ' + names[order[2]] : ' · Final two')
        + (top ? ' · Most makes still in: ' + leaders : '');
    names.forEach((name, i) => {
      const out = !order.includes(i);
      addScore(name, (out ? 'Out · ' : '') + makes[i] + ' made', undefined, false, out);
    });
  }

  function draw(status = '') {
    const save = games[kind];
    if (!save) { showSetup(); return; }
    const { game, history } = save;
    setup.hidden = true;
    round.hidden = false;
    scores.replaceChildren();
    const winners = game.kind === 'free' ? freeThrowWinners(game) : [];
    const finished = game.kind === 'free' ? winners.length > 0 : game.winner !== null;
    map.hidden = game.kind === 'bump' || (game.kind === 'free' && finished);
    const key = element('world-key');
    key.hidden = map.hidden;
    key.textContent = game.kind === 'free' ? 'Shoot from the center of the free-throw line'
      : 'Gold ring = next shot · Match player numbers below';
    if (game.kind === 'free') {
      drawFreeThrows(game, winners);
      element('court-game-status').textContent = status;
    } else drawCourtScores(game, status);
    for (const button of buttons) {
      const lane = Number(button.dataset.lane ?? 0);
      button.hidden = game.kind !== 'bump' && lane === 1;
      button.disabled = finished;
      const shooter = game.kind === 'bump' && !finished ? game.names[game.order[lane]] : '';
      button.textContent = (shooter ? shooter + ' · ' : '') + (button.dataset.courtShot === 'make' ? 'Made it' : 'Missed');
    }
    undo.disabled = history.length === 0;
  }

  count.onchange = () => drawNames(new FormData(setup).getAll('player').map(String));
  setup.onsubmit = event => {
    event.preventDefault();
    const roster = new FormData(setup).getAll('player').map((name, i) => String(name).trim() || 'Player ' + (i + 1));
    const game = kind === 'free' ? newFreeThrowGame(roster, Number(limit.value)) : newCourtGame(kind, roster, readRules());
    games[kind] = { game, history: [] };
    persist();
    draw();
    dialog.scrollTop = 0;
    buttons[0].focus({ preventScroll: true });
  };
  buttons.forEach(button => {
    button.onclick = () => {
      const save = games[kind];
      if (!save) return;
      const made = button.dataset.courtShot === 'make';
      const lane = Number(button.dataset.lane ?? 0);
      const before = save.game;
      const result = recordCourtShot(before, made, lane);
      if (result !== before) {
        save.history = [...save.history.slice(-49), before];
        save.game = result;
        persist();
      }
      const note = before.kind === 'world' && !made && before.secondTry ? before.names[before.turn] + ' goes back to the start.'
        : before.kind === 'bump' && !made ? 'Miss. Rebound and try a short shot.'
        : before.kind === 'bump' && lane === 1 ? before.names[before.order[0]] + ' is out.'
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
    element('court-game-rules').textContent = kind === 'free'
      ? 'Each player takes all their free throws in a row. Tap Made it or Missed after each shot. The most makes wins. Players tied for the best score share the win.'
      : kind === 'world'
      ? 'Start on the left. Make a shot to move to the next spot and keep shooting. With one shot, a miss passes the turn and you keep your spot. With two shots, try again from the same spot. A second miss sends you back to the start and passes the turn. For out and back, turn around after the farthest spot and shoot your way home. First to finish wins.'
      : 'Use two balls and a single line. The second player shoots after the first releases. A miss means rebound and keep shooting. If the second player scores first, the lead player is out. After a make, hand the ball to the next person in line and go to the back. Last player left wins. Use the non-contact version.';
    draw();
    dialog.showModal();
  }
  element('open-world-game').onclick = () => open('world');
  element('open-bump-game').onclick = () => open('bump');
  element('open-free-game').onclick = () => open('free');
  return open;
}

import { chooseSpot, newShotGame, recordShot } from './core/shot-game.ts';
import type { FinalLetter, ShotGame, ShotSpot } from './core/shot-game.ts';
import { playerBadge } from './court-map.ts';
import { describeSpot, drawShotMap, movedSpot, tappedSpot } from './shot-map.ts';
import { localVoice, speak, stopSpeaking } from './audio/sound.ts';
import { element } from './ui.ts';
import { installShotTimer } from './shot-timer.ts';
import type { SavedShotClock } from './shot-timer.ts';
import { installPigGameClock } from './pig-game-clock.ts';
import type { SavedGameClock } from './pig-game-clock.ts';

export function installShotBoard(onOpen: () => void) {
  const dialog = element<HTMLDialogElement>('shot-board');
  const setup = element<HTMLFormElement>('shot-setup');
  const picker = element('shot-picker');
  const confirmClear = element('shot-confirm');
  const wordInput = element<HTMLInputElement>('shot-word');
  const wordPresets = setup.querySelectorAll<HTMLButtonElement>('.shot-word-presets button');
  const round = element('shot-round');
  const map = element<HTMLCanvasElement>('shot-map');
  const clearSpot = element<HTMLButtonElement>('shot-clear-spot');
  const entries = element('shot-names');
  const playerCount = element<HTMLSelectElement>('shot-count');
  const change = element<HTMLButtonElement>('shot-edit');
  const error = element('shot-error');
  const madeButton = element<HTMLButtonElement>('shot-made');
  const missedButton = element<HTMLButtonElement>('shot-missed');
  const letterCall = element('shot-letter-call');
  const voice = element<HTMLInputElement>('shot-voice');
  const clockVoice = element<HTMLInputElement>('shot-clock-voice');
  const musicButton = element<HTMLButtonElement>('shot-music');
  const music = new Audio(new URL('./assets/shiny-tech.mp3', import.meta.url).href);
  music.preload = 'none';
  music.loop = true;
  music.volume = .24;
  function musicState() {
    musicButton.setAttribute('aria-pressed', String(!music.paused));
    musicButton.textContent = music.paused ? '♫ Music off' : '♫ Music on';
  }
  music.addEventListener('play', musicState);
  music.addEventListener('pause', musicState);
  musicButton.onclick = async () => {
    if (!music.paused) { music.pause(); return; }
    try { await music.play(); } catch { if (dialog.open) letterCall.textContent = 'Music unavailable on this device.'; }
  };
  function announceClock(text: string) {
    if (!clockVoice.checked || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    const cue = new SpeechSynthesisUtterance(text);
    const preferredVoice = localVoice();
    if (preferredVoice) cue.voice = preferredVoice;
    cue.lang = 'en-US';
    cue.rate = 1.08;
    stopSpeaking();
    window.speechSynthesis.speak(cue);
  }
  const refreshVoice = () => {
    voice.disabled = !localVoice();
    clockVoice.disabled = !window.speechSynthesis || !window.SpeechSynthesisUtterance;
  };
  window.speechSynthesis?.addEventListener('voiceschanged', refreshVoice);
  voice.onchange = () => { if (!voice.checked) stopSpeaking(); };
  clockVoice.onchange = () => { if (!clockVoice.checked) stopSpeaking(); };
  dialog.addEventListener('close', () => { gameClock.pause(); timer.pause(); music.pause(); stopSpeaking(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && dialog.open) { gameClock.pause(); timer.pause(); music.pause(); stopSpeaking(); }
  });
  const storageKey = 'dq.shot-game.v1';
  let game: ShotGame | undefined;
  let history: ShotGame[] = [];
  type SavedGame = {
    game: ShotGame;
    history: ShotGame[];
    clock?: SavedShotClock;
    gameClock?: SavedGameClock;
    updated?: number;
  };
  let games: SavedGame[] = [];
  let selected: SavedGame | undefined;
  let savedInBrowser = true;
  const timer = installShotTimer(announceClock, saveGame);
  const gameClock = installPigGameClock(saveGame, timer.pause);
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const data = JSON.parse(saved);
      // The original scoreboard stored a single game under this key.
      games = Array.isArray(data) ? data : [data];
      games = games.filter(entry => Array.isArray(entry?.game?.names) && Array.isArray(entry.game.letters)
        && typeof entry.game.word === 'string' && Array.isArray(entry.history));
    }
  } catch { savedInBrowser = false; }
  const openBoard = element('open-shot-board');
  window.addEventListener('pagehide', () => { if (dialog.open) { gameClock.pause(); timer.pause(); } });

  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(games));
      savedInBrowser = true;
    } catch { savedInBrowser = false; }
  }

  function saveGame() {
    if (!game || !selected) return;
    Object.assign(selected, { game, history, clock: timer.snapshot(), gameClock: gameClock.snapshot(), updated: Date.now() });
    persist();
  }

  function showPicker() {
    gameClock.setActive(false);
    timer.setActive(false);
    music.pause();
    stopSpeaking();
    selected = undefined;
    game = undefined;
    round.hidden = setup.hidden = confirmClear.hidden = true;
    picker.hidden = false;
    element('shot-storage-status').textContent = savedInBrowser ? '' : 'Changes are only saved in this tab.';
    const saves = element('shot-saves');
    const results = element('shot-results');
    saves.replaceChildren();
    results.replaceChildren();
    for (const entry of [...games].sort((a, b) => (b.updated ?? 0) - (a.updated ?? 0))) {
      const { game: saved } = entry;
      const finished = saved.winner !== null;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'small-button shot-entry';
      const title = document.createElement('strong');
      const shooter = saved.phase === 'prove' ? saved.setter : saved.shooter;
      title.textContent = saved.word + ' · ' + (saved.winner !== null ? saved.names[saved.winner] + ' wins!' : saved.names[shooter] + ' shoots');
      const scores = document.createElement('span');
      scores.textContent = saved.names.map((name, i) => name + ' ' + (saved.word.slice(0, saved.letters[i]) || '0 letters')).join(' · ');
      const date = document.createElement('small');
      date.textContent = (finished ? 'Review' : 'Resume') + (entry.updated ? ' · ' + new Date(entry.updated).toLocaleString() : '');
      button.append(title, scores, date);
      button.onclick = () => {
        selected = entry;
        game = entry.game;
        history = entry.history;
        timer.restore(entry.clock);
        gameClock.restore(entry.gameClock);
        letterCall.textContent = '';
        update();
        dialog.scrollTop = 0;
        (finished ? change : game.phase === 'set' ? map : madeButton).focus({ preventScroll: true });
      };
      (finished ? results : saves).append(button);
    }
    if (!saves.childElementCount) saves.textContent = 'No games in progress.';
    element('shot-clear').hidden = !results.childElementCount;
    if (!results.childElementCount) results.textContent = 'No finished games yet.';
    dialog.scrollTop = 0;
    element('shot-new').focus({ preventScroll: true });
  }

  element('shot-clear').onclick = () => {
    confirmClear.hidden = false;
    element('shot-clear').hidden = true;
    element('shot-keep').focus();
  };
  element('shot-keep').onclick = () => {
    confirmClear.hidden = true;
    element('shot-clear').hidden = false;
    element('shot-clear').focus();
  };
  element('shot-delete').onclick = () => {
    games = games.filter(entry => entry.game.winner === null);
    persist();
    showPicker();
  };
  element('shot-games').onclick = showPicker;
  element('shot-new').onclick = showSetup;

  function renderNames(names: string[] = []) {
    entries.replaceChildren();
    for (let i = 0; i < Number(playerCount.value); i++) {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.name = 'player';
      input.maxLength = 24;
      input.placeholder = 'Player ' + (i + 1);
      input.value = names[i] ?? '';
      label.append('Player ' + (i + 1), input);
      entries.append(label);
    }
  }
  function showSetup() {
    gameClock.setActive(false);
    timer.setActive(false);
    setup.hidden = false;
    picker.hidden = true;
    round.hidden = true;
    dialog.scrollTop = 0;
    error.textContent = '';
    letterCall.textContent = '';
    if (game) {
      wordInput.value = game.word;
      playerCount.value = String(game.names.length);
      element<HTMLSelectElement>('shot-rule').value = game.rule;
    }
    updateWordPresets();
    renderNames(game?.names);
    wordPresets[0].focus({ preventScroll: true });
  }
  function updateSpot(game: ShotGame) {
    const { phase, winner, names, shooter, spot } = game;
    const picking = phase === 'set' && winner === null;
    const location = spot ? describeSpot(spot) : '';
    map.tabIndex = picking ? 0 : -1;
    map.setAttribute('aria-disabled', String(!picking));
    map.setAttribute('aria-label', picking ? 'Choose a shooting spot. Use arrow keys to move the marker.'
      : 'Shot chart' + (location ? ' · ' + location : ''));
    clearSpot.hidden = !picking || !spot;
    element('shot-direction').textContent = winner !== null ? 'Start a new game to play again.' : {
      set: spot ? location + ' · Shoot from the gold ring.' : 'Tap the court to pick a spot. A make sets it for everyone else.',
      match: spot ? location + ' · Copy the shot from the gold ring.' : 'Copy the same shot from the same spot.',
      prove: 'Prove it! Make the original shot again to give ' + names[shooter] + ' the last letter.',
      retry: 'One more try at the same shot. A miss gives you the last letter.',
    }[phase];
    drawShotMap(map, game, history);
  }

  function selectSpot(spot?: ShotSpot) {
    if (!game || game.phase !== 'set' || game.winner !== null) return;
    game = chooseSpot(game, spot);
    updateSpot(game);
    saveGame();
  }
  map.onclick = event => selectSpot(tappedSpot(map, event));
  map.onkeydown = event => {
    const spot = movedSpot(event.key, game?.spot);
    if (!spot) return;
    event.preventDefault();
    selectSpot(spot);
  };
  clearSpot.onclick = () => {
    selectSpot();
    map.focus({ preventScroll: true });
  };

  function update() {
    if (!game) { showSetup(); return; }
    const { winner, phase, names, shooter, setter, word, letters } = game;
    const heading = element('shot-turn');
    setup.hidden = true;
    picker.hidden = true;
    round.hidden = false;
    heading.textContent = winner !== null ? names[winner] + ' wins!'
      : names[phase === 'prove' ? setter : shooter] + ' shoots';
    updateSpot(game);
    const scores = element('shot-scores');
    scores.replaceChildren();
    names.forEach((name, i) => {
      const entry = document.createElement('li');
      const label = document.createElement('strong');
      label.append(playerBadge(i), name);
      entry.classList.toggle('active-shooter', winner === null && i === (phase === 'prove' ? setter : shooter));
      const tally = document.createElement('span');
      tally.textContent = word.slice(0, letters[i]) + '□'.repeat(word.length - letters[i]);
      tally.setAttribute('aria-label', letters[i] + ' of ' + word.length + ' letters');
      if (letters[i] === word.length) entry.className = 'shot-out';
      entry.append(label, tally);
      scores.append(entry);
    });
    madeButton.disabled = missedButton.disabled = winner !== null;
    gameClock.setActive(winner === null);
    timer.setActive(winner === null);
    element('shot-clock-setting').hidden = winner !== null;
    element<HTMLButtonElement>('shot-undo').disabled = history.length === 0;
  }
  function updateWordPresets() {
    const word = wordInput.value.trim().toUpperCase();
    for (const button of wordPresets) {
      button.setAttribute('aria-pressed', String(button.textContent === word));
    }
    error.textContent = '';
  }
  wordInput.oninput = updateWordPresets;
  for (const button of wordPresets) {
    button.onclick = () => {
      wordInput.value = button.textContent ?? '';
      updateWordPresets();
    };
  }
  playerCount.onchange = () => renderNames(new FormData(setup).getAll('player').map(String));
  setup.onsubmit = event => {
    event.preventDefault();
    const form = new FormData(setup);
    const word = String(form.get('word')).trim().toUpperCase();
    if (!/^[A-Z]{2,10}$/.test(word)) { error.textContent = 'Use a word with 2–10 letters.'; return; }
    const names = form.getAll('player').map((name, i) => String(name).trim() || 'Player ' + (i + 1));
    game = newShotGame(word, names, form.get('rule') as FinalLetter);
    history = [];
    selected = { game, history };
    games.unshift(selected);
    update();
    gameClock.reset();
    timer.reset(true);
    dialog.scrollTop = 0;
    map.focus({ preventScroll: true });
  };
  for (const [button, made] of [[madeButton, true], [missedButton, false]] as const) {
    button.onclick = () => {
      if (!game || game.winner !== null) return;
      const before = game;
      history = [...history.slice(-49), game];
      game = recordShot(game, made);
      update();
      dialog.scrollTop = 0;
      timer.reset(true);
      const player = game.letters.findIndex((count, i) => count > before.letters[i]);
      letterCall.textContent = '';
      if (player !== -1) {
        const letters = game.word.slice(0, game.letters[player]);
        const letter = letters.at(-1);
        letterCall.textContent = game.names[player] + ' gets ' + letter + ' · ' + letters.split('').join(' ');
        const tally = letters.length > 1 ? ' They have ' + letters.split('').join(', ') + '.' : '';
        const win = game.winner === null ? '' : ' ' + game.names[game.winner] + ' wins!';
        if (voice.checked) speak(game.names[player] + ' gets ' + letter + '.' + tally + win, localVoice());
      }
    };
  }
  dialog.addEventListener('keydown', event => {
    if (round.hidden || event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.target instanceof HTMLInputElement) return;
    const key = event.key.toLowerCase();
    if (key === 'm') madeButton.click();
    if (key === 'x') missedButton.click();
  });
  element('shot-undo').onclick = () => {
    stopSpeaking();
    letterCall.textContent = '';
    game = history.pop() ?? game;
    update();
    dialog.scrollTop = 0;
    timer.reset(false);
  };
  change.onclick = showSetup;
  element('shot-cancel-edit').onclick = () => { if (game) update(); else showPicker(); };
  element('shot-save').onclick = () => {
    gameClock.pause();
    timer.pause();
    element('shot-save-state').textContent = savedInBrowser
      ? 'Game saved · Open PIG / HORSE to play again' : 'Game paused · Saved for this tab only';
    dialog.close();
  };
  openBoard.onclick = () => {
    element('shot-save-state').textContent = '';
    onOpen();
    refreshVoice();
    dialog.showModal();
    showPicker();
  };
}

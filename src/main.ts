import './style.css';
import { levels, nextAdventure } from './content/levels.ts';
import { createTraining } from './animation/dribble.ts';
import { SessionClock } from './core/clock.ts';
import { Rewards } from './core/rewards.ts';
import { bolt, customCoaches, tributeNumber } from './content/coaches.ts';
import { Sound, localVoice, speak, stopSpeaking } from './audio/sound.ts';
import type { Track } from './audio/sound.ts';
import { createScene } from './world/scene.ts';
import { createUi, element } from './ui.ts';
import type { Mode } from './ui.ts';
import { createWardrobe } from './wardrobe.ts';
import { challengePrizes } from './content/shop.ts';
import { createShop } from './shop.ts';
import { courtFrom } from './world/courts.ts';
import { installShotBoard } from './shot-board.ts';
import { installSkillBoard } from './skill-board.ts';
import { installCourtGames } from './court-games.ts';
import { installCharacterStudio, readCharacter } from './character-studio.ts';
import { gameStorage, hostedPlayer } from './game-storage.ts';
import type { CharacterSettings } from './character-studio.ts';

installShotBoard(stopPreview);
const openCourtGame = installCourtGames(stopPreview);
installSkillBoard(id => {
  levelPicker.value = id;
  configureLesson();
  showDrillPrize();
}, openCourtGame);

const canvas = element<HTMLCanvasElement>('world');
const start = element<HTMLButtonElement>('start');
const pauseButton = element<HTMLButtonElement>('pause');
const reduced = element<HTMLInputElement>('reduced');
const music = element<HTMLInputElement>('music');
const trackPicker = element<HTMLSelectElement>('track');
const previewMusic = element<HTMLButtonElement>('music-preview');
const effects = element<HTMLInputElement>('effects');
const voice = element<HTMLInputElement>('voice');
const step = element<HTMLInputElement>('step');
const wallMode = element<HTMLInputElement>('wall-mode');
const levelPicker = element<HTMLSelectElement>('level');
const ui = createUi();
let court = courtFrom('classic');
try { court = courtFrom(localStorage.getItem('dq-court')); } catch { /* Session selection still works. */ }
const courtPicker = element<HTMLFieldSetElement>('court-picker');
courtPicker.querySelector<HTMLInputElement>(`input[value="${court}"]`)!.checked = true;
document.body.dataset.court = court;
courtPicker.addEventListener('change', () => {
  court = courtFrom(courtPicker.querySelector<HTMLInputElement>('input:checked')?.value);
  document.body.dataset.court = court;
  try { localStorage.setItem('dq-court', court); } catch { /* Storage is optional. */ }
  paint();
});
const clock = new SessionClock();
const sound = new Sound();
const roster = element<HTMLDialogElement>('roster');
const username = element<HTMLInputElement>('username');
const playerError = element('player-error');
const playerRewards = new Map<string, Rewards>();
const oldPlayers = ['Rookie', 'Comet', 'Fox', 'Nova'].map(label => {
  const id = label.toLowerCase();
  return { id, label, name: readPlayerSetting('dq.nickname.' + id) || label };
});
const previousPlayer = oldPlayers.find(player => player.id === readPlayerSetting('dq.active-player'));
let suggestedName = readPlayerSetting('dq.last-username') ?? previousPlayer?.name ?? '';
let playerName = '';
let rewards = new Rewards();
let playerId = '';
let character = readCharacter(null);
const unsavedCharacters = new Map<string, CharacterSettings>();

function readPlayerSetting(key: string) {
  try { return gameStorage().getItem(key); } catch { return null; }
}

function progressFor(id: string) {
  const existing = playerRewards.get(id);
  if (existing) return existing;
  const profile = new Rewards(id);
  playerRewards.set(id, profile);
  return profile;
}

function selectPlayer(name: string, id: string) {
  playerName = suggestedName = name;
  playerId = id;
  character = unsavedCharacters.get(id) ?? readCharacter(readPlayerSetting('dq.character.' + id));
  rewards = progressFor(id);
  if (!hostedPlayer) {
    try { localStorage.setItem('dq.last-username', name); } catch { /* Session only. */ }
  }
  applyProgress();
  roster.close();
  window.scrollTo(0, 0);
  levelPicker.focus({ preventScroll: true });
  paint();
}

function showPlayers() {
  stopPreview();
  username.value = suggestedName;
  username.removeAttribute('aria-invalid');
  playerError.hidden = true;
  element('cancel-player').hidden = !playerName;
  const legacy = element('legacy-list');
  legacy.replaceChildren();
  const saved = oldPlayers.filter(player => progressFor(player.id).snapshot().count || player.name !== player.label);
  for (const player of saved) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'small-button';
    button.textContent = player.name === player.label ? player.name : player.name + ' · ' + player.label;
    button.onclick = () => selectPlayer(player.name, player.id);
    legacy.append(button);
  }
  element('legacy-players').hidden = saved.length === 0;
  roster.showModal();
}

element('player-entry').addEventListener('submit', event => {
  event.preventDefault();
  const name = username.value.trim().normalize('NFC').replace(/ +/g, ' ');
  if (!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} _-]{0,23}$/u.test(name)) {
    playerError.textContent = 'Use up to 24 letters, numbers, spaces, dashes or underscores.';
    playerError.hidden = false;
    username.setAttribute('aria-invalid', 'true');
    username.focus();
    return;
  }
  const key = name.toLowerCase();
  const previous = oldPlayers.find(player => player.name.toLowerCase() === key)
    ?? oldPlayers.find(player => player.id === key);
  selectPlayer(previous?.name ?? name, previous?.id ?? 'username-' + encodeURIComponent(key));
});
roster.addEventListener('cancel', event => { if (!playerName) event.preventDefault(); });
element('cancel-player').addEventListener('click', () => roster.close());
if (hostedPlayer) element('edition').hidden = true;
else element('edition').addEventListener('click', showPlayers);
const shop = createShop(async item => {
  const purchased = await rewards.buy(item);
  applyProgress();
  paint();
  return purchased;
}, item => {
  applyProgress(rewards.equipGear(item));
  paint();
}, (item, back) => {
  if (!scene) return;
  const progress = rewards.snapshot();
  const outfit = { ...progress.gear, [item.kind]: item };
  if (item.kind === 'outfit') { delete outfit.jersey; delete outfit.shorts; }
  scene.wear(progress.equipped, outfit, character.trim, tributeNumber(chosenCharacter(progress)));
  scene.chooseCoach(outfit.character ? bolt : chosenCharacter(progress));
  scene.portrait(element<HTMLCanvasElement>('outfit-view'), back);
  applyCharacter(progress);
  paint();
});
const wardrobe = createWardrobe(id => {
  applyProgress(rewards.equip(id));
  paint();
});
let level = levels.forest;
let stepping = false;
let training = createTraining(level, stepping);
let mode: Mode = 'setup';
let frame: number | undefined;
let narrator: SpeechSynthesisVoice | undefined;
let scene: ReturnType<typeof createScene> | undefined;
let previewing = false;
let previewVersion = 0;
let previewTimer: number | undefined;

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
reduced.checked = motionPreference.matches;
motionPreference.addEventListener('change', event => {
  reduced.checked = event.matches;
  paint();
});

function refreshVoice() {
  narrator = localVoice();
  voice.disabled = !narrator;
  element('voice-note').textContent = narrator
    ? 'Device voice is synthetic and runs offline.'
    : 'This browser has no offline English voice available.';
}

refreshVoice();
window.speechSynthesis?.addEventListener('voiceschanged', refreshVoice);

function applyProgress(progress = rewards.snapshot()) {
  updateDrillPrize(progress);
  element('wallet').textContent = (playerName || 'Player') + ' · ◆ ' + progress.gems + ' gems';
  wardrobe.update(progress);
  shop.update(progress);
  applyCharacter(progress);
  element('character-active-name').textContent = character.nickname || chosenCharacter(progress).name;
  canvas.dataset.jersey = progress.equipped.id;
  canvas.dataset.coach = chosenCharacter(progress).id;
  canvas.dataset.gear = Object.values(progress.gear).map(item => item.id).join(' ');
}

type PlayerProgress = ReturnType<Rewards['snapshot']>;
function chosenCharacter(progress: PlayerProgress, settings = character) {
  return customCoaches.find(coach => coach.id === settings.model) ?? (progress.gear.character ? bolt : progress.coach);
}

function applyCharacter(progress: PlayerProgress, settings = character) {
  const model = chosenCharacter(progress, settings);
  scene?.wear(progress.equipped, progress.gear, settings.trim, tributeNumber(model));
  scene?.chooseCoach(model);
}

installCharacterStudio(() => character, draft => {
  const progress = rewards.snapshot();
  applyCharacter(progress, draft);
  scene?.portrait(element<HTMLCanvasElement>('character-view'), false);
  applyCharacter(progress);
  paint();
}, draft => {
  character = draft;
  try {
    gameStorage().setItem('dq.character.' + playerId, JSON.stringify(draft));
    unsavedCharacters.delete(playerId);
  } catch { unsavedCharacters.set(playerId, draft); }
  applyProgress();
  paint();
});

function selectedTrack(): Track {
  const value = trackPicker.value;
  return value === 'personal' || value === 'trail' || value === 'cipher' || value === 'sequel' || value === 'realizer' ? value : 'shiny';
}

function stopPreview() {
  previewVersion++;
  if (previewTimer !== undefined) window.clearTimeout(previewTimer);
  previewTimer = undefined;
  if (previewing) sound.stop();
  previewing = false;
  previewMusic.textContent = '♪ Preview music';
}

async function togglePreview() {
  if (previewing) {
    stopPreview();
    return;
  }
  if (mode !== 'setup' || document.hidden) return;
  previewing = true;
  const version = ++previewVersion;
  previewMusic.textContent = 'Stop music preview';
  const duration = await sound.preview(selectedTrack());
  if (version !== previewVersion) return;
  if (duration) previewTimer = window.setTimeout(stopPreview, duration);
  else {
    stopPreview();
    previewMusic.textContent = 'Music preview unavailable';
  }
}

function paint(now = performance.now()) {
  const time = Math.min(level.duration, clock.time(now));
  const beat = time / level.beatSeconds;
  if (mode === 'playing') {
    const cue = ui.draw(level, stepping, training.wall, beat, level.duration - time, scene?.hasDetail() ?? false);
    if (cue && voice.checked) speak(cue, narrator);
    sound.update(time, { music: music.checked, effects: effects.checked, track: selectedTrack() });
  }
  scene?.draw(level, training, beat, reduced.checked, mode === 'setup', court);
  return time;
}

function tick(now: number) {
  frame = undefined;
  if (mode !== 'playing') return;
  if (paint(now) >= level.duration) {
    stopTransport();
    const challenge = currentChallenge();
    const prizeWon = rewards.finishChallenge(level.id);
    element('drill-prize-earned-title').textContent = challenge ? challenge.item.name + ' unlocked!' : '';
    element('numbers-earned').hidden = !prizeWon;
    element<HTMLButtonElement>('wear-number-prize').disabled = false;
    element('wear-number-prize').textContent = 'Wear it';
    const { progress, unlocked } = level.practice ? { progress: rewards.snapshot(), unlocked: undefined } : rewards.finish();
    wardrobe.finish(progress, unlocked, !level.practice);
    element('finish-gems').hidden = Boolean(level.practice);
    applyProgress(progress);
    if ((unlocked || prizeWon) && effects.checked) sound.reward();
    show('finished', 'finish-title');
    paint();
  } else {
    frame = requestAnimationFrame(tick);
  }
}

function show(next: Mode, focus?: string) {
  const errorAtSetup = next === 'error' && mode === 'setup';
  mode = next;
  ui.show(mode, errorAtSetup);
  if (focus) element(focus).focus({ preventScroll: true });
}

function stopTransport() {
  clock.pause(performance.now());
  if (frame !== undefined) cancelAnimationFrame(frame);
  frame = undefined;
  sound.stop();
  stopSpeaking();
}

function play(restart: boolean) {
  if (!scene || document.hidden) return;
  if (mode === 'setup') window.scrollTo(0, 0);
  stopPreview();
  stopTransport();
  if (restart) {
    if (level.id === 'look') {
      const digits = ['1', '2', '3', '4', '5'];
      level = { ...level, segments: level.segments.map(part => part.signal
        ? { ...part, signal: digits.splice(Math.floor(Math.random() * digits.length), 1)[0] }
        : part) };
      training = createTraining(level, false);
    }
    clock.reset();
    ui.resetCue();
  }
  if (music.checked || effects.checked) void sound.unlock();
  const now = performance.now();
  sound.start(clock.time(now));
  clock.resume(now);
  show('playing', 'pause');
  paint(now);
  frame = requestAnimationFrame(tick);
}

function pause() {
  if (mode !== 'playing') return;
  stopTransport();
  const time = Math.min(level.duration, clock.time(performance.now()));
  ui.draw(level, stepping, training.wall, time / level.beatSeconds, level.duration - time, scene?.hasDetail() ?? false);
  show('paused', 'resume');
  paint();
}

function back() {
  stopTransport();
  clock.reset();
  show('setup', 'start');
  paint();
}

function currentChallenge() {
  return challengePrizes.find(prize => prize.level === level.id);
}

function updateDrillPrize(progress: ReturnType<Rewards['snapshot']>) {
  const challenge = currentChallenge();
  element('numbers-prize').hidden = !challenge;
  if (!challenge) return;
  const swatch = element('drill-prize-mark');
  swatch.textContent = challenge.item.mark;
  swatch.style.backgroundColor = '#' + challenge.item.color.toString(16).padStart(6, '0');
  element('drill-prize-title').textContent = challenge.item.name;
  element('numbers-prize-status').textContent = progress.items.includes(challenge.item)
    ? 'Unlocked in your Gem Shop.' : 'Finish one round to unlock it.';
}

function showDrillPrize() {
  element('numbers-prize').scrollIntoView({ block: 'nearest' });
  element('preview-number-prize').focus({ preventScroll: true });
}

function configureLesson() {
  stopPreview();
  const selected = levels[levelPicker.value as keyof typeof levels] ?? levels.forest;
  if (selected !== level) step.checked = false;
  level = selected;
  stepping = level.id === 'canyon' && step.checked;
  training = createTraining(level, stepping, level.id === 'wall' || Boolean(level.shooting && wallMode.checked));
  sound.setLesson(level, training.bounces, training.landings, training.shots, training.releases, training.passImpacts);
  updateDrillPrize(rewards.snapshot());
  ui.setLesson(level, stepping, training.wall);
  paint();
}

function sceneError(message?: string) {
  stopPreview();
  stopTransport();
  if (message) element('error-message').textContent = message;
  start.disabled = true;
  previewMusic.disabled = true;
  scene = undefined;
  show('error', 'error-title');
}

canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  sceneError('The 3D canvas was interrupted. Reload the game to return to setup.');
});

start.addEventListener('click', () => play(true));
element('quick-jam').addEventListener('click', () => {
  levelPicker.value = 'stoplight';
  configureLesson();
  play(true);
});
element('play-freeze').addEventListener('click', () => {
  levelPicker.value = 'freeze';
  configureLesson();
  play(true);
});
element('wear-number-prize').onclick = () => {
  const prize = currentChallenge()?.item;
  if (prize && rewards.snapshot().gear[prize.kind] !== prize) applyProgress(rewards.equipGear(prize));
  element('wear-number-prize').textContent = 'Wearing it';
  element<HTMLButtonElement>('wear-number-prize').disabled = true;
  paint();
};
element('preview-number-prize').onclick = () => {
  stopPreview();
  shop.open();
  const prize = currentChallenge()?.item;
  if (prize) element('try-' + prize.id).click();
};
element('play-look').addEventListener('click', () => {
  levelPicker.value = 'look';
  configureLesson();
  showDrillPrize();
});
element('open-shop').addEventListener('click', () => {
  stopPreview();
  applyProgress();
  shop.open();
});
previewMusic.addEventListener('click', () => void togglePreview());
trackPicker.addEventListener('change', stopPreview);
const songFile = element<HTMLInputElement>('song-file');
songFile.onchange = async () => {
  const file = songFile.files?.[0];
  if (!file) return;
  stopPreview();
  songFile.disabled = true;
  const status = element('song-status');
  status.textContent = 'Opening song…';
  try {
    if (file.size > 32 * 1024 * 1024 || !await sound.chooseFile(file)) { status.textContent = 'Choose a playable audio file under 32 MB.'; return; }
    trackPicker.querySelector<HTMLOptionElement>('[value=personal]')!.disabled = false;
    trackPicker.value = 'personal';
    music.checked = true;
    status.textContent = file.name;
  } finally { songFile.disabled = false; }
};
pauseButton.addEventListener('click', pause);
element('resume').addEventListener('click', () => play(false));
element('restart').addEventListener('click', () => play(true));
element('replay').addEventListener('click', () => play(true));
element('exit').addEventListener('click', back);
element('back').addEventListener('click', back);
element('next-level').addEventListener('click', () => {
  const next = nextAdventure(level);
  if (!next) return;
  levelPicker.value = next.id;
  configureLesson();
  back();
});
element('reload').addEventListener('click', () => location.reload());
levelPicker.addEventListener('change', configureLesson);
step.addEventListener('change', configureLesson);
wallMode.addEventListener('change', configureLesson);
reduced.addEventListener('change', () => paint());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopPreview();
    pause();
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mode === 'playing') pause();
});

try {
  scene = createScene(canvas, element<HTMLCanvasElement>('demo-view'));
  start.disabled = false;
  previewMusic.disabled = false;
  applyProgress();
  new ResizeObserver(() => { if (mode !== 'playing') paint(); }).observe(canvas);
  configureLesson();
  if (hostedPlayer) selectPlayer(hostedPlayer.name, 'family-child');
  else showPlayers();
} catch {
  sceneError();
}

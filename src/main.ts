import './style.css';
import { BEAT_SECONDS, DURATION } from './content/rookie-forest.ts';
import { SessionClock } from './core/clock.ts';
import { Sound, localVoice, speak, stopSpeaking } from './audio/sound.ts';
import { createScene } from './world/scene.ts';
import { createUi, element } from './ui.ts';
import type { Mode } from './ui.ts';

const canvas = element<HTMLCanvasElement>('world');
const start = element<HTMLButtonElement>('start');
const pauseButton = element<HTMLButtonElement>('pause');
const reduced = element<HTMLInputElement>('reduced');
const music = element<HTMLInputElement>('music');
const effects = element<HTMLInputElement>('effects');
const voice = element<HTMLInputElement>('voice');
const ui = createUi();
const clock = new SessionClock();
const sound = new Sound();
let mode: Mode = 'setup';
let frame: number | undefined;
let narrator: SpeechSynthesisVoice | undefined;
let scene: ReturnType<typeof createScene> | undefined;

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

function paint(now = performance.now()) {
  const time = Math.min(DURATION, clock.time(now));
  const beat = time / BEAT_SECONDS;
  if (mode === 'playing') {
    const cue = ui.draw(beat, DURATION - time, scene?.hasDetail() ?? false);
    if (cue && voice.checked) speak(cue, narrator);
    sound.update(time, { music: music.checked, effects: effects.checked });
  }
  scene?.draw(beat, reduced.checked, mode === 'setup');
  return time;
}

function tick(now: number) {
  frame = undefined;
  if (mode !== 'playing') return;
  if (paint(now) >= DURATION) {
    stopTransport();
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
  stopTransport();
  if (restart) {
    clock.reset();
    ui.resetCue();
  }
  if (music.checked || effects.checked) sound.unlock();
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
  const time = Math.min(DURATION, clock.time(performance.now()));
  ui.draw(time / BEAT_SECONDS, DURATION - time, scene?.hasDetail() ?? false);
  show('paused', 'resume');
  paint();
}

function back() {
  stopTransport();
  clock.reset();
  show('setup', 'start');
  paint();
}

function sceneError(message?: string) {
  stopTransport();
  if (message) element('error-message').textContent = message;
  start.disabled = true;
  scene = undefined;
  show('error', 'error-title');
}

canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  sceneError('The 3D canvas was interrupted. Reload the game to return to setup.');
});

start.addEventListener('click', () => play(true));
pauseButton.addEventListener('click', pause);
element('resume').addEventListener('click', () => play(false));
element('restart').addEventListener('click', () => play(true));
element('replay').addEventListener('click', () => play(true));
element('exit').addEventListener('click', back);
element('back').addEventListener('click', back);
element('reload').addEventListener('click', () => location.reload());
reduced.addEventListener('change', () => paint());
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mode === 'playing') pause();
});

try {
  scene = createScene(canvas, element<HTMLCanvasElement>('demo-view'));
  start.disabled = false;
  new ResizeObserver(() => { if (mode !== 'playing') paint(); }).observe(canvas);
  paint();
} catch {
  sceneError();
}

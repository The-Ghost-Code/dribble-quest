import { SessionClock } from './core/clock.ts';
import { element } from './ui.ts';

export type SavedGameClock = { elapsed: number; limit: number };

export function installPigGameClock(checkpoint: () => void, pauseShot: () => void) {
  const clock = new SessionClock();
  const time = element('pig-game-time');
  const note = element('pig-game-time-note');
  const toggle = element<HTMLButtonElement>('pig-game-time-toggle');
  const selector = element<HTMLSelectElement>('pig-game-time-limit');
  let interval: number | undefined;
  let active = false;
  let shownSecond = -1;

  function stop() {
    if (interval === undefined) return;
    clock.pause(performance.now());
    window.clearInterval(interval);
    interval = undefined;
  }
  function snapshot(): SavedGameClock {
    const limit = Number(selector.value);
    const elapsed = clock.time(performance.now());
    return { elapsed: limit ? Math.min(elapsed, limit) : elapsed, limit };
  }
  function draw() {
    const { elapsed, limit } = snapshot();
    const expired = limit > 0 && elapsed >= limit;
    if (expired && interval !== undefined) {
      stop();
      clock.reset(limit);
      pauseShot();
      checkpoint();
    }
    const seconds = limit ? Math.max(0, Math.ceil(limit - elapsed)) : Math.floor(elapsed);
    const stamp = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    if (time.textContent !== stamp) time.textContent = stamp;
    time.setAttribute('aria-label', limit ? 'Game time remaining' : 'Game time elapsed');
    const message = expired ? 'Game time’s up' : !active ? 'Game finished' : interval === undefined ? 'Game paused' : '';
    if (note.textContent !== message) note.textContent = message;
    toggle.textContent = interval === undefined ? 'Resume game clock' : 'Pause game clock';
    toggle.disabled = !active || expired;
    selector.disabled = !active;
    if (interval !== undefined && seconds !== shownSecond) checkpoint();
    shownSecond = seconds;
  }
  function start() {
    if (!active || interval !== undefined || toggle.disabled) return;
    clock.resume(performance.now());
    interval = window.setInterval(draw, 200);
    draw();
  }
  function pause() {
    stop();
    draw();
    checkpoint();
  }
  function setActive(value: boolean) {
    active = value;
    if (!value) stop();
    draw();
  }
  function reset() {
    stop();
    clock.reset();
    draw();
    start();
  }
  function restore(saved?: SavedGameClock) {
    stop();
    if (saved && Number.isFinite(saved.elapsed) && saved.elapsed >= 0) {
      if ([...selector.options].some(option => Number(option.value) === saved.limit)) selector.value = String(saved.limit);
      clock.reset(saved.elapsed);
    }
    draw();
  }
  selector.onchange = () => { draw(); checkpoint(); };
  toggle.onclick = () => {
    if (interval === undefined) start();
    else { pause(); pauseShot(); }
  };
  return { pause, restore, reset, setActive, snapshot };
}

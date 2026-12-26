import { SessionClock } from './core/clock.ts';
import { element } from './ui.ts';

export type SavedShotClock = { limit: number; elapsed: number };

export function installShotTimer(announce: (text: string) => void, checkpoint: () => void) {
  const selector = element<HTMLSelectElement>('shot-clock-limit');
  const panel = element('shot-clock');
  const digits = element('shot-clock-time');
  const status = element('shot-clock-status');
  const toggle = element<HTMLButtonElement>('shot-clock-toggle');
  const restart = element<HTMLButtonElement>('shot-clock-reset');
  const clock = new SessionClock();
  const storageKey = 'dq.shot-clock-limit';
  let interval: number | undefined;
  let active = false;
  let lastSecond: number | undefined;
  try {
    const saved = localStorage.getItem(storageKey);
    if ([...selector.options].some(option => option.value === saved)) selector.value = saved!;
  } catch { /* The timer also works for this session. */ }

  function stop() {
    if (interval === undefined) return;
    clock.pause(performance.now());
    window.clearInterval(interval);
    interval = undefined;
  }

  function draw() {
    const limit = Number(selector.value);
    const elapsed = clock.time(performance.now());
    const remaining = Math.max(0, Math.ceil(limit - elapsed));
    if (interval !== undefined && remaining !== lastSecond) {
      lastSecond = remaining;
      const call = ["Time's up!", 'One', 'Two', 'Three'][remaining];
      if (call) announce(call);
      checkpoint();
    }
    if (remaining === 0) stop();
    panel.hidden = !active || limit === 0;
    digits.textContent = String(remaining).padStart(2, '0');
    panel.classList.toggle('clock-expired', remaining === 0);
    const message = remaining === 0 ? 'Time’s up' : interval === undefined && elapsed > 0 ? 'Paused' : '';
    if (status.textContent !== message) status.textContent = message;
    toggle.textContent = interval !== undefined ? 'Pause clock' : elapsed > 0 ? 'Resume clock' : 'Start clock';
    toggle.disabled = remaining === 0;
  }

  function pause() {
    stop();
    draw();
    checkpoint();
  }

  function start() {
    if (!active || !Number(selector.value) || interval !== undefined) return;
    clock.resume(performance.now());
    interval = window.setInterval(draw, 100);
    draw();
  }

  function reset(run: boolean) {
    stop();
    clock.reset();
    lastSecond = undefined;
    if (run) start();
    draw();
    checkpoint();
  }

  function setActive(value: boolean) {
    active = value;
    if (!value) pause();
    draw();
  }

  selector.onchange = () => {
    try { localStorage.setItem(storageKey, selector.value); } catch { /* Session only. */ }
    reset(true);
  };
  restart.onclick = () => reset(true);
  toggle.onclick = () => { if (interval === undefined) start(); else pause(); };

  function snapshot(): SavedShotClock {
    const limit = Number(selector.value);
    return { limit, elapsed: Math.min(limit, clock.time(performance.now())) };
  }

  function restore(saved: SavedShotClock | undefined) {
    if (!saved || !Number.isFinite(saved.elapsed)) return;
    if (![...selector.options].some(option => Number(option.value) === saved.limit)) return;
    selector.value = String(saved.limit);
    clock.reset(Math.min(saved.limit, Math.max(0, saved.elapsed)));
    lastSecond = Math.ceil(saved.limit - clock.time(performance.now()));
    draw();
  }

  return { pause, reset, setActive, snapshot, restore };
}

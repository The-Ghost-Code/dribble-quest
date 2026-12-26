import { defaultWorldRules, worldRoute, worldSpots } from './core/court-games.ts';
import type { CourtGame } from './core/court-games.ts';

// Half court viewed from the shooter's side, with the hoop at the top.
export function drawWorldMap(canvas: HTMLCanvasElement, game: CourtGame) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const rules = game.rules ?? defaultWorldRules;
  const route = worldRoute(rules);
  const step = game.makes[game.turn];
  const current = route[step];
  const outer = rules.distance === '3';
  const points = outer
    ? [[70, 104], [170, 287], [400, 372], [630, 287], [730, 104]]
    : [[180, 104], [244, 222], [400, 284], [556, 222], [620, 104]];
  const spots = rules.layIns ? ['Left lay-in', ...worldSpots, 'Right lay-in'] : worldSpots;
  if (rules.layIns) {
    points.unshift([330, 113]);
    points.push([470, 113]);
  }
  canvas.setAttribute('aria-label', spots.join(', ') + '. ' + (current
    ? game.names[game.turn] + ' at ' + current : 'Route complete'));
  ctx.fillStyle = '#b97342';
  ctx.fillRect(0, 0, 800, 420);
  ctx.fillStyle = '#f7c78c';
  ctx.fillRect(16, 16, 768, 404);
  ctx.fillStyle = '#446a76';
  ctx.fillRect(300, 16, 200, 202);
  ctx.strokeStyle = '#fff9df';
  ctx.lineWidth = 5;
  ctx.strokeRect(16, 16, 768, 404);
  ctx.strokeRect(300, 16, 200, 202);
  ctx.beginPath();
  ctx.arc(400, 218, 80, 0, Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(120, 16);
  ctx.lineTo(120, 80);
  ctx.arc(400, 80, 280, Math.PI, 0, true);
  ctx.lineTo(680, 16);
  ctx.stroke();
  ctx.fillRect(350, 36, 100, 8);
  ctx.strokeStyle = '#ef5929';
  ctx.beginPath();
  ctx.arc(400, 62, 18, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px system-ui';
  points.forEach(([x, y], i) => {
    const active = spots[i] === current;
    const cleared = route.slice(0, step).includes(spots[i]) && !route.slice(step).includes(spots[i]);
    ctx.beginPath();
    ctx.arc(x, y, active ? 38 : 29, 0, Math.PI * 2);
    ctx.fillStyle = active ? '#ffdb5a' : cleared ? '#176149' : '#252139';
    ctx.fill();
    ctx.strokeStyle = active ? '#252139' : '#fff9df';
    ctx.stroke();
    ctx.fillStyle = active ? '#252139' : '#fff';
    ctx.fillText(cleared ? '✓' : String(i + 1), x, y);
    if (active) {
      ctx.beginPath();
      ctx.arc(x, y, 47, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
}

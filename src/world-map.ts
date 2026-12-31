import { defaultWorldRules, worldRoute, worldSpots } from './core/court-games.ts';
import type { CourtGame } from './core/court-games.ts';
import { circle, drawCourt, drawPlayer } from './court-map.ts';

export function drawWorldMap(canvas: HTMLCanvasElement, game: Exclude<CourtGame, { kind: 'free' }>) {
  const rules = game.rules ?? defaultWorldRules;
  const route = worldRoute(rules);
  const spots = rules.layIns ? ['Left lay-in', ...worldSpots, 'Right lay-in'] : worldSpots;
  const points = rules.distance === '3'
    ? [[72, 115], [148, 366], [400, 458], [652, 366], [728, 115]]
    : [[182, 115], [240, 284], [400, 333], [560, 284], [618, 115]];
  if (rules.layIns) {
    points.unshift([320, 115]);
    points.push([480, 115]);
  }
  const positions = game.makes.map(step => route[step] ?? 'Finished');
  const active = game.winner === null ? positions[game.turn] : '';
  canvas.setAttribute('aria-label', game.names.map((name, i) => name + ' at ' + positions[i]).join('. ')
    + (active ? '. ' + game.names[game.turn] + ' shoots next.' : '. Route complete.'));
  const ctx = drawCourt(canvas);
  if (!ctx) return;
  points.forEach(([x, y], i) => {
    const current = spots[i] === active;
    const players = positions.flatMap((position, player) => position === spots[i] ? [player] : []);
    if (current) circle(ctx, { x, y }, 40, '#ffdc63', '#252139');
    circle(ctx, { x, y }, 31, current ? '#ffdc63' : '#fff7e7', '#252139');
    ctx.fillStyle = '#252139';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 36px system-ui';
    ctx.fillText(String(i + 1), x, y);

    // Center each row independently so up to six players can share one spot.
    players.forEach((player, index) => {
      const row = Math.floor(index / 3);
      const count = Math.min(3, players.length - row * 3);
      const offset = (index % 3 - (count - 1) / 2) * 48;
      drawPlayer(ctx, { x: x + offset, y: y + 61 + row * 48 }, player, current && player === game.turn);
    });
  });
}

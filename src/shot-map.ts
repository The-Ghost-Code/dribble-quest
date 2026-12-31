import { circle, courtHeight, courtWidth, drawCourt, drawPlayer } from './court-map.ts';
import type { ShotGame, ShotSpot } from './core/shot-game.ts';

function clampSpot(x: number, y: number): ShotSpot {
  return {
    x: Math.round(Math.max(36, Math.min(courtWidth - 36, x))),
    y: Math.round(Math.max(36, Math.min(courtHeight - 36, y))),
  };
}

export function tappedSpot(canvas: HTMLCanvasElement, event: MouseEvent) {
  const bounds = canvas.getBoundingClientRect();
  return clampSpot((event.clientX - bounds.left) * courtWidth / bounds.width,
    (event.clientY - bounds.top) * courtHeight / bounds.height);
}

export function movedSpot(key: string, spot: ShotSpot = { x: 400, y: 304 }) {
  const step = 24;
  switch (key) {
    case 'ArrowLeft': return clampSpot(spot.x - step, spot.y);
    case 'ArrowRight': return clampSpot(spot.x + step, spot.y);
    case 'ArrowUp': return clampSpot(spot.x, spot.y - step);
    case 'ArrowDown': return clampSpot(spot.x, spot.y + step);
    case 'Enter': return spot;
  }
}

export function describeSpot({ x, y }: ShotSpot) {
  const side = x < 320 ? 'Left' : x > 480 ? 'Right' : 'Center';
  if (y < 190 && (x < 125 || x > 675)) return side + ' corner';
  if (y < 160 && x >= 272 && x <= 528) return side + ' · Near the hoop';
  if (y < 305 && x >= 272 && x <= 528) return side + ' · In the paint';
  if (side === 'Center' && Math.abs(y - 304) < 32) return 'Free-throw line';
  const outside = Math.hypot(x - 400, y - 72) > 372;
  return side + (outside ? ' · Beyond the arc' : ' · Inside the arc');
}

export function drawShotMap(canvas: HTMLCanvasElement, game: ShotGame, history: ShotGame[]) {
  const ctx = drawCourt(canvas);
  if (!ctx) return;
  // Each undo snapshot carries only its latest shot, including its original coordinates.
  for (const { lastShot } of [...history, game]) {
    if (!lastShot) continue;
    const { spot, made } = lastShot;
    if (made) {
      circle(ctx, spot, 13, '#168348', '#fff');
    } else {
      ctx.strokeStyle = '#bc2926';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(spot.x - 10, spot.y - 10);
      ctx.lineTo(spot.x + 10, spot.y + 10);
      ctx.moveTo(spot.x - 10, spot.y + 10);
      ctx.lineTo(spot.x + 10, spot.y - 10);
      ctx.stroke();
    }
  }
  if (!game.spot) return;
  const shooter = game.phase === 'prove' ? game.setter : game.shooter;
  circle(ctx, game.spot, 34, '#ffdc63', '#252139');
  drawPlayer(ctx, game.spot, shooter, false);
}

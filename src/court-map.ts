import type { ShotSpot } from './core/shot-game.ts';

// All boards use the same court coordinates, independent of screen size.
export const courtWidth = 800;
export const courtHeight = 600;
export const freeThrowSpot = { x: courtWidth / 2, y: 304 };
const colors = ['#1467bc', '#c03a37', '#087354', '#803cad', '#9b5206', '#007383'];
export function playerBadge(index: number) {
  const badge = document.createElement('span');
  badge.className = 'court-player';
  badge.style.backgroundColor = colors[index];
  badge.textContent = String(index + 1);
  return badge;
}

export function drawCourt(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#f4dfbc';
  ctx.fillRect(0, 0, courtWidth, courtHeight);
  for (let x = 0; x < courtWidth; x += 22) {
    const seam = (x * 13) % 280;
    ctx.fillStyle = x % 44 ? '#edd4ad' : '#f8e7cc';
    ctx.fillRect(x, 0, 21, seam + 90);
    ctx.fillStyle = x % 66 ? '#f1d9b3' : '#f7e2c3';
    ctx.fillRect(x, seam + 91, 21, courtHeight);
  }
  ctx.strokeStyle = '#76624e';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, courtWidth - 4, courtHeight - 4);
  ctx.strokeRect(272, 2, 256, freeThrowSpot.y - 2);
  ctx.beginPath();
  ctx.moveTo(48, 2);
  ctx.lineTo(48, 192);
  ctx.arc(400, 72, 372, Math.PI - Math.asin(120 / 372), Math.asin(120 / 372), true);
  ctx.lineTo(752, 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(freeThrowSpot.x, freeThrowSpot.y, 96, 0, Math.PI);
  ctx.stroke();
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.arc(freeThrowSpot.x, freeThrowSpot.y, 96, Math.PI, 2 * Math.PI);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(400, 72, 64, 0, Math.PI);
  ctx.stroke();
  ctx.fillStyle = '#24243c';
  ctx.fillRect(350, 47, 100, 8);
  ctx.strokeStyle = '#ce4e21';
  ctx.beginPath();
  ctx.arc(400, 72, 14, 0, Math.PI * 2);
  ctx.stroke();
  return ctx;
}

export function circle(ctx: CanvasRenderingContext2D, point: ShotSpot, radius: number, fill: string, border: string) {
  ctx.beginPath();
  ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = border;
  ctx.stroke();
}

export function drawPlayer(ctx: CanvasRenderingContext2D, point: ShotSpot, index: number, active: boolean) {
  circle(ctx, point, 21, colors[index], active ? '#ffdd58' : '#fff');
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px system-ui';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(index + 1), point.x, point.y);
}

export function drawTarget(ctx: CanvasRenderingContext2D, point: ShotSpot, player: number) {
  circle(ctx, point, 34, '#ffdc63', '#252139');
  drawPlayer(ctx, point, player, false);
}

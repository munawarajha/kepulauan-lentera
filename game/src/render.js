// Canvas rendering for Kepulauan Lentera: sea, islands, decor, boat,
// player, lanterns and the lighthouse. Camera follows the player; only
// what is on screen is drawn.

import { ISLANDS, DOCKS, LIGHTHOUSE, WORLD } from './config.js';

export function makeCamera(view) {
  return { x: 0, y: 0, w: view.w, h: view.h };
}

export function updateCamera(cam, target) {
  cam.x = clamp(target.x - cam.w / 2, 0, Math.max(0, WORLD.w - cam.w));
  cam.y = clamp(target.y - cam.h / 2, 0, Math.max(0, WORLD.h - cam.h));
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function onScreen(cam, x, y, pad = 90) {
  return x > cam.x - pad && x < cam.x + cam.w + pad &&
         y > cam.y - pad && y < cam.y + cam.h + pad;
}

export function drawWorld(ctx, cam, decor, time) {
  drawSea(ctx, cam, decor, time);
  for (const island of ISLANDS) drawIsland(ctx, cam, island);
  drawDocks(ctx, cam);
  drawDecor(ctx, cam, decor);
  drawLighthouse(ctx, cam, time);
}

function drawSea(ctx, cam, decor, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, cam.h);
  grad.addColorStop(0, '#1a6a9e');
  grad.addColorStop(1, '#0f4a78');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, cam.w, cam.h);
  // Drifting foam flecks.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (const f of decor.foam) {
    if (!onScreen(cam, f.x, f.y, 30)) continue;
    const wob = Math.sin(time * 0.001 + f.phase) * 4;
    ctx.beginPath();
    ctx.ellipse(f.x - cam.x + wob, f.y - cam.y, 9 * f.s, 2.4 * f.s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sea rocks with a foam collar.
  for (const r of decor.seaRocks) {
    if (!onScreen(cam, r.x, r.y)) continue;
    const x = r.x - cam.x, y = r.y - cam.y;
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(x, y + 4, 22 * r.s, 7 * r.s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6b7683';
    ctx.beginPath();
    ctx.moveTo(x - 16 * r.s, y + 4);
    ctx.lineTo(x - 6 * r.s, y - 13 * r.s);
    ctx.lineTo(x + 8 * r.s, y - 16 * r.s);
    ctx.lineTo(x + 17 * r.s, y + 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8b96a3';
    ctx.beginPath();
    ctx.moveTo(x - 6 * r.s, y - 13 * r.s);
    ctx.lineTo(x + 8 * r.s, y - 16 * r.s);
    ctx.lineTo(x + 4 * r.s, y - 2);
    ctx.closePath(); ctx.fill();
  }
}

function drawIsland(ctx, cam, island) {
  if (!onScreen(cam, island.x, island.y, Math.max(island.rx, island.ry) + 80)) return;
  const x = island.x - cam.x, y = island.y - cam.y;
  // Shallow ring, sand beach, grass interior with a darker heart.
  ellipse(ctx, x, y, island.rx * 1.14, island.ry * 1.14, 'rgba(126,211,224,0.55)');
  ellipse(ctx, x, y, island.rx * 1.05, island.ry * 1.05, 'rgba(255,255,255,0.5)');
  ellipse(ctx, x, y, island.rx, island.ry, island.sand);
  ellipse(ctx, x, y, island.rx * 0.9, island.ry * 0.88, island.hue);
  ellipse(ctx, x - island.rx * 0.12, y - island.ry * 0.1,
    island.rx * 0.62, island.ry * 0.58, 'rgba(0,0,0,0.08)');
  ellipse(ctx, x + island.rx * 0.2, y + island.ry * 0.16,
    island.rx * 0.4, island.ry * 0.36, 'rgba(255,255,255,0.07)');
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

function drawDocks(ctx, cam) {
  for (const dock of DOCKS) {
    if (!onScreen(cam, dock.x, dock.y, 140)) continue;
    const x = dock.x - cam.x, y = dock.y - cam.y;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#8a6238';
    ctx.fillRect(-52, -9, 104, 18);
    ctx.fillStyle = '#a57647';
    for (let i = -48; i < 52; i += 13) ctx.fillRect(i, -9, 10, 18);
    ctx.fillStyle = '#6e4c28';
    for (const px of [-44, 38]) { ctx.beginPath(); ctx.arc(px, 12, 5, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
}

function drawDecor(ctx, cam, decor) {
  // Ground detail first: grass tufts and flowers.
  ctx.strokeStyle = 'rgba(30,90,40,0.55)';
  ctx.lineWidth = 2;
  for (const g of decor.grass) {
    if (!onScreen(cam, g.x, g.y, 30)) continue;
    const x = g.x - cam.x, y = g.y - cam.y;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x - 3, y - 8 * g.s);
    ctx.moveTo(x + 3, y); ctx.lineTo(x + 5, y - 9 * g.s);
    ctx.stroke();
  }
  const petal = ['#f28bb4', '#ffd166', '#ffffff', '#c39bd3', '#ff8c69'];
  for (const f of decor.flowers) {
    if (!onScreen(cam, f.x, f.y, 30)) continue;
    ctx.fillStyle = petal[Math.floor(f.seed * petal.length)];
    ctx.beginPath(); ctx.arc(f.x - cam.x, f.y - cam.y, 3.4 * f.s, 0, Math.PI * 2); ctx.fill();
  }
  // Standing things sorted by y so nearer ones overlap farther ones.
  const standing = [
    ...decor.rocks.map((r) => ({ ...r, kind: 'rock' })),
    ...decor.houses.map((h) => ({ ...h, kind: 'house' })),
    ...decor.trees.map((t) => ({ ...t, kind: 'tree' })),
    ...decor.pines.map((t) => ({ ...t, kind: 'pine' })),
  ].sort((a, b) => a.y - b.y);
  for (const item of standing) {
    if (!onScreen(cam, item.x, item.y)) continue;
    const x = item.x - cam.x, y = item.y - cam.y;
    if (item.kind === 'tree') drawTree(ctx, x, y, item.s, item.seed);
    else if (item.kind === 'pine') drawPine(ctx, x, y, item.s);
    else if (item.kind === 'house') drawHouse(ctx, x, y, item.s, item.roof);
    else drawRock(ctx, x, y, item.s);
  }
}

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

function drawTree(ctx, x, y, s, seed) {
  shadow(ctx, x + 4, y + 3, 20 * s, 7 * s);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(x - 3 * s, y - 16 * s, 6 * s, 18 * s);
  const greens = ['#2e7d3b', '#359147', '#43a355'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = greens[i];
    const off = (seed - 0.5) * 10;
    ctx.beginPath();
    ctx.arc(x + off * (i - 1), y - (26 + i * 9) * s, (19 - i * 3.5) * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.arc(x - 6 * s, y - 42 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
}

function drawPine(ctx, x, y, s) {
  shadow(ctx, x + 4, y + 3, 16 * s, 6 * s);
  ctx.fillStyle = '#6b4527';
  ctx.fillRect(x - 2.5 * s, y - 12 * s, 5 * s, 14 * s);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = ['#1f5c33', '#276b3c', '#2f7d46'][i];
    const w = (22 - i * 5) * s, top = y - (24 + i * 16) * s;
    ctx.beginPath();
    ctx.moveTo(x - w, y - i * 13 * s);
    ctx.lineTo(x, top);
    ctx.lineTo(x + w, y - i * 13 * s);
    ctx.closePath(); ctx.fill();
  }
}

function drawHouse(ctx, x, y, s, roof) {
  shadow(ctx, x + 5, y + 4, 34 * s, 10 * s);
  ctx.fillStyle = '#f3e5c8';
  ctx.fillRect(x - 26 * s, y - 30 * s, 52 * s, 32 * s);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 32 * s, y - 28 * s);
  ctx.lineTo(x, y - 54 * s);
  ctx.lineTo(x + 32 * s, y - 28 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(x - 6 * s, y - 18 * s, 12 * s, 20 * s);
  ctx.fillStyle = '#ffe9a3';
  ctx.fillRect(x - 20 * s, y - 22 * s, 9 * s, 9 * s);
  ctx.fillRect(x + 12 * s, y - 22 * s, 9 * s, 9 * s);
}

function drawRock(ctx, x, y, s) {
  shadow(ctx, x + 3, y + 3, 15 * s, 5 * s);
  ctx.fillStyle = '#7c8794';
  ctx.beginPath();
  ctx.moveTo(x - 14 * s, y + 2);
  ctx.lineTo(x - 5 * s, y - 12 * s);
  ctx.lineTo(x + 7 * s, y - 14 * s);
  ctx.lineTo(x + 15 * s, y + 2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9aa5b1';
  ctx.beginPath();
  ctx.moveTo(x - 5 * s, y - 12 * s);
  ctx.lineTo(x + 7 * s, y - 14 * s);
  ctx.lineTo(x + 3 * s, y - 2);
  ctx.closePath(); ctx.fill();
}

export function drawLighthouse(ctx, cam, time, lit = false) {
  const x = LIGHTHOUSE.x - cam.x, y = LIGHTHOUSE.y - cam.y;
  if (!onScreen(cam, LIGHTHOUSE.x, LIGHTHOUSE.y, 220)) return;
  shadow(ctx, x + 8, y + 6, 46, 13);
  // Striped tower.
  for (let i = 0; i < 5; i++) {
    const wTop = 26 - i * 2.4, wBot = 28.4 - i * 2.4;
    const yTop = y - 34 - (i + 1) * 30, yBot = y - 34 - i * 30;
    ctx.fillStyle = i % 2 ? '#e8e2d4' : '#c94f42';
    ctx.beginPath();
    ctx.moveTo(x - wBot, yBot); ctx.lineTo(x - wTop, yTop);
    ctx.lineTo(x + wTop, yTop); ctx.lineTo(x + wBot, yBot);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(x - 30, y - 36, 60, 8);
  ctx.fillRect(x - 8, y - 30, 16, 30);
  // Lamp room and roof.
  const lampY = y - 196;
  ctx.fillStyle = lit ? '#ffe27a' : '#cfd8dc';
  ctx.fillRect(x - 15, lampY, 30, 24);
  ctx.strokeStyle = '#37474f'; ctx.lineWidth = 3;
  ctx.strokeRect(x - 15, lampY, 30, 24);
  ctx.fillStyle = '#37474f';
  ctx.beginPath();
  ctx.moveTo(x - 21, lampY); ctx.lineTo(x, lampY - 24); ctx.lineTo(x + 21, lampY);
  ctx.closePath(); ctx.fill();
  if (lit) {
    const glow = ctx.createRadialGradient(x, lampY + 12, 4, x, lampY + 12, 130);
    glow.addColorStop(0, 'rgba(255,226,122,0.75)');
    glow.addColorStop(1, 'rgba(255,226,122,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, lampY + 12, 130, 0, Math.PI * 2); ctx.fill();
    const ang = time * 0.0006;
    ctx.fillStyle = 'rgba(255,240,170,0.28)';
    for (const dir of [ang, ang + Math.PI]) {
      ctx.beginPath();
      ctx.moveTo(x, lampY + 12);
      ctx.lineTo(x + Math.cos(dir - 0.14) * 460, lampY + 12 + Math.sin(dir - 0.14) * 460);
      ctx.lineTo(x + Math.cos(dir + 0.14) * 460, lampY + 12 + Math.sin(dir + 0.14) * 460);
      ctx.closePath(); ctx.fill();
    }
  }
}

export function drawLantern(ctx, cam, lantern, time) {
  if (lantern.taken || !onScreen(cam, lantern.x, lantern.y)) return;
  const x = lantern.x - cam.x;
  const bob = Math.sin(time * 0.003 + lantern.x) * 4;
  const y = lantern.y - cam.y + bob;
  const glow = ctx.createRadialGradient(x, y - 16, 2, x, y - 16, 52);
  glow.addColorStop(0, 'rgba(255,214,100,0.8)');
  glow.addColorStop(1, 'rgba(255,214,100,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y - 16, 52, 0, Math.PI * 2); ctx.fill();
  shadow(ctx, x, lantern.y - cam.y + 4, 13, 4);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x - 2, y - 44, 4, 14);
  ctx.fillStyle = '#ffd664';
  ctx.fillRect(x - 10, y - 32, 20, 26);
  ctx.strokeStyle = '#7a4a1e'; ctx.lineWidth = 2.5;
  ctx.strokeRect(x - 10, y - 32, 20, 26);
  ctx.beginPath();
  ctx.moveTo(x, y - 32); ctx.lineTo(x, y - 6);
  ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(x, y - 19, 5.5, 0, Math.PI * 2); ctx.fill();
}

export function drawBoat(ctx, cam, boat, time, occupied) {
  const x = boat.x - cam.x, y = boat.y - cam.y + Math.sin(time * 0.002 + boat.x) * 2.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(boat.angle);
  shadow(ctx, 0, 8, 40, 12);
  // Hull, deck, mast and sail.
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.moveTo(-42, -12); ctx.lineTo(30, -14); ctx.lineTo(48, 0);
  ctx.lineTo(30, 14); ctx.lineTo(-42, 12); ctx.lineTo(-50, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b07d4a';
  ctx.beginPath();
  ctx.moveTo(-36, -8); ctx.lineTo(28, -9); ctx.lineTo(40, 0);
  ctx.lineTo(28, 9); ctx.lineTo(-36, 8);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(-2, -52); ctx.stroke();
  ctx.fillStyle = '#fff7e0';
  ctx.beginPath();
  ctx.moveTo(1, -50); ctx.lineTo(1, -6); ctx.lineTo(30, -8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f3dfae';
  ctx.beginPath();
  ctx.moveTo(-5, -46); ctx.lineTo(-5, -8); ctx.lineTo(-26, -10);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c94f42';
  ctx.beginPath();
  ctx.moveTo(-2, -52); ctx.lineTo(14, -47); ctx.lineTo(-2, -42);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  if (!occupied) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Perahu', x, y - 66);
  }
}

export function drawPlayer(ctx, cam, player, time) {
  const x = player.x - cam.x, y = player.y - cam.y;
  const step = player.moving ? Math.sin(time * 0.014) : 0;
  shadow(ctx, x, y + 4, 15, 5);
  // Legs, tunic, head, straw hat, lantern in hand.
  ctx.strokeStyle = '#4a3b63'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 12); ctx.lineTo(x - 5 + step * 6, y + 2);
  ctx.moveTo(x + 4, y - 12); ctx.lineTo(x + 5 - step * 6, y + 2);
  ctx.stroke();
  ctx.fillStyle = '#2e8b8b';
  ctx.beginPath();
  ctx.moveTo(x - 11, y - 12); ctx.lineTo(x - 8, y - 34);
  ctx.lineTo(x + 8, y - 34); ctx.lineTo(x + 11, y - 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(x, y - 43, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath(); ctx.ellipse(x, y - 50, 17, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 51, 9, Math.PI, 0); ctx.fill();
  const handX = x + 15, handY = y - 20 + step * 2;
  ctx.strokeStyle = '#f2c79b'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 8, y - 30); ctx.lineTo(handX, handY); ctx.stroke();
  const glow = ctx.createRadialGradient(handX + 3, handY + 8, 1, handX + 3, handY + 8, 30);
  glow.addColorStop(0, 'rgba(255,214,100,0.85)');
  glow.addColorStop(1, 'rgba(255,214,100,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(handX + 3, handY + 8, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd664';
  ctx.fillRect(handX - 3, handY + 2, 12, 14);
  ctx.strokeStyle = '#7a4a1e'; ctx.lineWidth = 2;
  ctx.strokeRect(handX - 3, handY + 2, 12, 14);
}

export function drawLandmarkSigns(ctx, cam, landmarks, discovered) {
  ctx.textAlign = 'center';
  for (const mark of landmarks) {
    if (!onScreen(cam, mark.x, mark.y, 200)) continue;
    const x = mark.x - cam.x, y = mark.y - cam.y;
    ctx.font = 'bold 19px system-ui, sans-serif';
    const label = discovered.has(mark.name) ? mark.name : '? ? ?';
    const w = ctx.measureText(label).width + 26;
    ctx.fillStyle = 'rgba(43,32,18,0.72)';
    roundRect(ctx, x - w / 2, y - 118, w, 32, 8); ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText(label, x, y - 96);
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

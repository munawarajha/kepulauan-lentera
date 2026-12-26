// HUD for Kepulauan Lentera: quest tracker, minimap, big map (M),
// title screen, discovery toast and the win screen.

import { ISLANDS, LANDMARKS, WORLD, VIEW } from './config.js';
import { roundRect } from './render.js';

function panel(ctx, x, y, w, h, alpha = 0.72) {
  ctx.fillStyle = `rgba(16,34,52,${alpha})`;
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,233,176,0.5)'; ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 12); ctx.stroke();
}

export function drawQuestTracker(ctx, state) {
  panel(ctx, 18, 16, 392, 104);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText('🏮 Kepulauan Lentera', 36, 46);
  ctx.fillStyle = '#eaf4ff';
  ctx.font = '17px system-ui, sans-serif';
  const objective = state.lanterns < 5
    ? `Kumpulkan lentera hilang: ${state.lanterns} / 5`
    : 'Antar 5 lentera ke Mercusuar Gunung Lentera!';
  ctx.fillText(objective, 36, 74);
  ctx.fillStyle = '#b9d6ee';
  ctx.font = '14.5px system-ui, sans-serif';
  ctx.fillText(state.inBoat
    ? 'Berlayar: WASD / panah · E turun di dermaga · M peta'
    : 'Jalan: WASD / panah · Shift lari · E naik perahu · M peta', 36, 98);
  // Lantern pips: collected lanterns glow, the rest stay dim outlines.
  for (let i = 0; i < 5; i++) {
    const x = 332 + i * 15, y = 40;
    ctx.fillStyle = i < state.lanterns ? '#ffd664' : 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
    if (i < state.lanterns) {
      ctx.strokeStyle = 'rgba(255,214,100,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // Timer.
  ctx.fillStyle = '#eaf4ff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(formatTime(state.elapsed), VIEW.w - 24, 40);
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function drawMinimap(ctx, state) {
  const w = 252, h = 168, x0 = VIEW.w - w - 18, y0 = 54;
  panel(ctx, x0 - 6, y0 - 6, w + 12, h + 12, 0.8);
  ctx.save();
  roundRect(ctx, x0, y0, w, h, 8); ctx.clip();
  ctx.fillStyle = '#14507e';
  ctx.fillRect(x0, y0, w, h);
  const sx = w / WORLD.w, sy = h / WORLD.h;
  for (const island of ISLANDS) {
    ctx.fillStyle = island.hue;
    ctx.beginPath();
    ctx.ellipse(x0 + island.x * sx, y0 + island.y * sy,
      island.rx * sx, island.ry * sy, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const lantern of state.lanternList) {
    if (lantern.taken) continue;
    ctx.fillStyle = '#ffd664';
    ctx.beginPath();
    ctx.arc(x0 + lantern.x * sx, y0 + lantern.y * sy, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Objective star: nearest lantern, or the lighthouse when carrying all five.
  const target = state.objective;
  if (target) drawStar(ctx, x0 + target.x * sx, y0 + target.y * sy, 7, '#ffe27a');
  // Player dot with a white ring.
  const px = x0 + state.player.x * sx, py = y0 + state.player.y * sy;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(px, py, 5.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e04b3a';
  ctx.beginPath(); ctx.arc(px, py, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawStar(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}

// Compass arrow at the screen edge pointing toward the current objective.
export function drawCompass(ctx, state) {
  const target = state.objective;
  if (!target) return;
  const dx = target.x - state.player.x, dy = target.y - state.player.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 260) return;
  const ang = Math.atan2(dy, dx);
  const cx = VIEW.w / 2, cy = VIEW.h / 2;
  const rx = VIEW.w / 2 - 64, ry = VIEW.h / 2 - 64;
  const x = cx + Math.cos(ang) * rx, y = cy + Math.sin(ang) * ry;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = 'rgba(255,214,100,0.95)';
  ctx.beginPath();
  ctx.moveTo(20, 0); ctx.lineTo(-12, -11); ctx.lineTo(-6, 0); ctx.lineTo(-12, 11);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.round(dist)}m`, x, y + 34);
}

export function drawBigMap(ctx, state) {
  ctx.fillStyle = 'rgba(6,20,36,0.82)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 1040, h = 640, x0 = (VIEW.w - w) / 2, y0 = 44;
  panel(ctx, x0 - 10, y0 - 10, w + 20, h + 20, 0.92);
  ctx.save();
  roundRect(ctx, x0, y0, w, h, 10); ctx.clip();
  const sea = ctx.createLinearGradient(0, y0, 0, y0 + h);
  sea.addColorStop(0, '#1d74a8'); sea.addColorStop(1, '#0f4a78');
  ctx.fillStyle = sea; ctx.fillRect(x0, y0, w, h);
  const sx = w / WORLD.w, sy = h / WORLD.h;
  for (const island of ISLANDS) {
    ctx.fillStyle = island.sand;
    ctx.beginPath();
    ctx.ellipse(x0 + island.x * sx, y0 + island.y * sy,
      island.rx * sx, island.ry * sy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = island.hue;
    ctx.beginPath();
    ctx.ellipse(x0 + island.x * sx, y0 + island.y * sy,
      island.rx * 0.88 * sx, island.ry * 0.86 * sy, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sailing routes between docks, dashed.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2; ctx.setLineDash([7, 7]);
  const route = [0, 3, 1, 4, 2, 5, 0];
  ctx.beginPath();
  route.forEach((dockIndex, i) => {
    const dock = state.docks[dockIndex];
    const x = x0 + dock.x * sx, y = y0 + dock.y * sy;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke(); ctx.setLineDash([]);
  for (const dock of state.docks) {
    ctx.fillStyle = '#a57647';
    ctx.fillRect(x0 + dock.x * sx - 5, y0 + dock.y * sy - 3, 10, 6);
  }
  for (const lantern of state.lanternList) {
    if (lantern.taken) continue;
    drawStar(ctx, x0 + lantern.x * sx, y0 + lantern.y * sy, 9, '#ffd664');
  }
  ctx.textAlign = 'center';
  for (const mark of LANDMARKS) {
    const known = state.discovered.has(mark.name);
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillStyle = known ? '#ffffff' : 'rgba(255,255,255,0.55)';
    ctx.fillText(known ? mark.name : '? ? ?', x0 + mark.x * sx, y0 + mark.y * sy - 8);
  }
  const px = x0 + state.player.x * sx, py = y0 + state.player.y * sy;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e04b3a';
  ctx.beginPath(); ctx.arc(px, py, 5.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🗺️ Peta Kepulauan Lentera', VIEW.w / 2, 34);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#b9d6ee';
  ctx.fillText('★ lentera hilang · garis putus-putus rute perahu · M / Esc tutup peta',
    VIEW.w / 2, VIEW.h - 14);
}

export function drawToast(ctx, toast, time) {
  if (!toast || time > toast.until) return;
  const remain = toast.until - time;
  const alpha = Math.min(1, remain / 500);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = 'bold 24px system-ui, sans-serif';
  const w = ctx.measureText(toast.text).width + 56;
  panel(ctx, (VIEW.w - w) / 2, 140, w, 52, 0.85);
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'center';
  ctx.fillText(toast.text, VIEW.w / 2, 175);
  ctx.restore();
}

export function drawTitle(ctx, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, 'rgba(8,32,58,0.25)');
  grad.addColorStop(1, 'rgba(8,32,58,0.78)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 76px Georgia, serif';
  ctx.fillText('Kepulauan Lentera', VIEW.w / 2, 210);
  ctx.fillStyle = '#eaf4ff';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('Jelajahi 6 pulau, berlayar antar-pulau, kumpulkan 5 lentera hilang,', VIEW.w / 2, 262);
  ctx.fillText('lalu nyalakan kembali Mercusuar Gunung Lentera.', VIEW.w / 2, 296);
  const pulse = 0.75 + Math.sin(time * 0.004) * 0.25;
  ctx.save(); ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd664';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('▶  Klik atau tekan Enter untuk berlayar', VIEW.w / 2, 400);
  ctx.restore();
  ctx.fillStyle = '#b9d6ee';
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('WASD / panah jalan & berlayar · Shift lari · E naik/turun perahu · M peta · klik untuk berjalan ke titik',
    VIEW.w / 2, 470);
  ctx.fillText('Dunia terbuka: Desa Awal · Hutan Pinus · Pelabuhan Timur · Padang Bunga · Pulau Karang · Gunung Lentera',
    VIEW.w / 2, 502);
}

export function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(8,28,50,0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, VIEW.w / 2 - 330, 190, 660, 300, 0.92);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('🏮 Mercusuar Menyala!', VIEW.w / 2, 272);
  ctx.fillStyle = '#eaf4ff';
  ctx.font = '23px system-ui, sans-serif';
  ctx.fillText('Kelima lentera kembali dan kepulauan terang lagi.', VIEW.w / 2, 322);
  ctx.fillText(`Waktu: ${formatTime(state.elapsed)} · Tempat ditemukan: ${state.discovered.size} / ${LANDMARKS.length}`,
    VIEW.w / 2, 362);
  ctx.fillStyle = '#ffd664';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('Tekan Enter untuk berlayar lagi', VIEW.w / 2, 430);
}

// Kepulauan Lentera — an open-world archipelago adventure.
// Walk six islands, sail a boat between their docks, discover landmarks,
// collect five lost lanterns and relight the lighthouse. Keyboard + mouse,
// fully offline, no libraries.

import { VIEW, LANDMARKS, LANTERNS, DOCKS, LIGHTHOUSE, PLAYER_START, BOAT_START } from './config.js';
import { generateDecor, isLand, clampToWorld } from './world.js';
import {
  makeCamera, updateCamera, drawWorld, drawLantern, drawBoat, drawPlayer,
  drawLandmarkSigns, drawLighthouse,
} from './render.js';
import {
  drawQuestTracker, drawMinimap, drawCompass, drawBigMap, drawToast,
  drawTitle, drawWin,
} from './hud.js';
import { ensureAudio, chimePickup, chimeBoard, chimeDiscover, fanfareWin } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const decor = generateDecor();
const cam = makeCamera(VIEW);
const keys = new Set();

const state = {
  mode: 'title', // title | play | win
  player: { x: PLAYER_START.x, y: PLAYER_START.y, moving: false },
  boat: { x: BOAT_START.x, y: BOAT_START.y, angle: -0.4 },
  inBoat: false,
  lanternList: LANTERNS.map((l) => ({ ...l, taken: false })),
  lanterns: 0,
  discovered: new Set(['Desa Awal']),
  docks: DOCKS,
  objective: null,
  elapsed: 0,
  toast: null,
  mapOpen: false,
  clickTarget: null,
  particles: [],
};

function resetGame() {
  state.player = { x: PLAYER_START.x, y: PLAYER_START.y, moving: false };
  state.boat = { x: BOAT_START.x, y: BOAT_START.y, angle: -0.4 };
  state.inBoat = false;
  state.lanternList = LANTERNS.map((l) => ({ ...l, taken: false }));
  state.lanterns = 0;
  state.discovered = new Set(['Desa Awal']);
  state.elapsed = 0;
  state.mapOpen = false;
  state.clickTarget = null;
  state.particles = [];
  state.mode = 'play';
  toast('🏮 Kumpulkan 5 lentera hilang di kepulauan ini!');
}

function toast(text) {
  state.toast = { text, until: performance.now() + 3400 };
}

function nearestObjective() {
  if (state.lanterns >= 5) return LIGHTHOUSE;
  let best = null, bestDist = Infinity;
  for (const lantern of state.lanternList) {
    if (lantern.taken) continue;
    const d = Math.hypot(lantern.x - state.player.x, lantern.y - state.player.y);
    if (d < bestDist) { bestDist = d; best = lantern; }
  }
  return best;
}

function inputVector() {
  let dx = 0, dy = 0;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;
  if (keys.has('w') || keys.has('arrowup')) dy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dy += 1;
  if (dx || dy) state.clickTarget = null;
  if (!dx && !dy && state.clickTarget) {
    const tx = state.clickTarget.x - state.player.x;
    const ty = state.clickTarget.y - state.player.y;
    if (Math.hypot(tx, ty) < 14) state.clickTarget = null;
    else { dx = tx; dy = ty; }
  }
  const len = Math.hypot(dx, dy);
  return len ? { x: dx / len, y: dy / len } : { x: 0, y: 0 };
}

function tryBoardOrLeave() {
  if (state.inBoat) {
    // Step ashore: only where the boat floats beside land.
    for (const dock of DOCKS) {
      if (Math.hypot(dock.x - state.boat.x, dock.y - state.boat.y) < 150) {
        state.inBoat = false;
        state.player.x = dock.x - 90;
        state.player.y = dock.y - 30;
        if (!isLand(state.player.x, state.player.y)) {
          state.player.x = dock.x; state.player.y = dock.y - 60;
        }
        chimeBoard();
        toast(`⚓ Turun di ${dock.island}`);
        return;
      }
    }
    toast('⚓ Dekati dermaga dulu untuk turun');
    return;
  }
  if (Math.hypot(state.boat.x - state.player.x, state.boat.y - state.player.y) < 130) {
    state.inBoat = true;
    chimeBoard();
    toast('⛵ Berlayar! WASD untuk mengemudi, E untuk turun di dermaga');
  }
}

function burst(x, y, colour) {
  for (let i = 0; i < 26; i++) {
    const ang = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 130;
    state.particles.push({
      x, y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed - 40,
      life: 0.9, colour,
    });
  }
}

function update(dt) {
  if (state.mode !== 'play') return;
  state.elapsed += dt;
  const v = inputVector();
  const sprint = keys.has('shift');
  if (state.inBoat) {
    const speed = sprint ? 330 : 235;
    const nx = state.boat.x + v.x * speed * dt;
    const ny = state.boat.y + v.y * speed * dt;
    // The boat floats: it may nose into the shallows but not onto land.
    if (!isLand(nx, state.boat.y)) state.boat.x = nx;
    if (!isLand(state.boat.x, ny)) state.boat.y = ny;
    clampToWorld(state.boat, 60);
    if (v.x || v.y) state.boat.angle = Math.atan2(v.y, v.x);
    state.player.x = state.boat.x;
    state.player.y = state.boat.y - 6;
    state.player.moving = false;
    if ((v.x || v.y) && Math.random() < 0.5) {
      state.particles.push({
        x: state.boat.x - Math.cos(state.boat.angle) * 44,
        y: state.boat.y - Math.sin(state.boat.angle) * 44 + 8,
        vx: -v.x * 30, vy: -v.y * 30, life: 0.7, colour: 'rgba(255,255,255,0.8)',
      });
    }
  } else {
    const speed = sprint ? 305 : 205;
    const nx = state.player.x + v.x * speed * dt;
    const ny = state.player.y + v.y * speed * dt;
    // On foot you stay on land; slide along the shoreline instead of sticking.
    if (isLand(nx, state.player.y)) state.player.x = nx;
    if (isLand(state.player.x, ny)) state.player.y = ny;
    clampToWorld(state.player, 40);
    state.player.moving = Boolean(v.x || v.y);
  }
  // Lantern pickups.
  for (const lantern of state.lanternList) {
    if (!lantern.taken &&
        Math.hypot(lantern.x - state.player.x, lantern.y - state.player.y) < 52) {
      lantern.taken = true;
      state.lanterns++;
      burst(lantern.x, lantern.y - 20, '#ffd664');
      chimePickup();
      toast(state.lanterns >= 5
        ? '🏮 Semua lentera terkumpul! Antar ke Mercusuar Gunung Lentera'
        : `🏮 Lentera ${state.lanterns}/5 dari ${lantern.island}`);
    }
  }
  // Landmark discovery.
  for (const mark of LANDMARKS) {
    if (!state.discovered.has(mark.name) &&
        Math.hypot(mark.x - state.player.x, mark.y - state.player.y) < 330) {
      state.discovered.add(mark.name);
      chimeDiscover();
      toast(`🧭 Tempat baru ditemukan: ${mark.name}`);
    }
  }
  // Deliver the lanterns.
  if (state.lanterns >= 5 &&
      Math.hypot(LIGHTHOUSE.x - state.player.x, LIGHTHOUSE.y - state.player.y) < 130) {
    state.mode = 'win';
    fanfareWin();
    burst(LIGHTHOUSE.x, LIGHTHOUSE.y - 180, '#ffe27a');
  }
  state.objective = nearestObjective();
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
}

function drawParticles() {
  for (const p of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.arc(p.x - cam.x, p.y - cam.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawClickMarker(time) {
  if (!state.clickTarget) return;
  const x = state.clickTarget.x - cam.x, y = state.clickTarget.y - cam.y;
  const r = 12 + Math.sin(time * 0.008) * 3;
  ctx.strokeStyle = 'rgba(255,233,176,0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fillStyle = '#ffe9b0'; ctx.fill();
}

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
  frame.last = now;
  update(dt);
  updateCamera(cam, state.player);
  drawWorld(ctx, cam, decor, now);
  if (state.mode === 'win') drawLighthouse(ctx, cam, now, true);
  for (const lantern of state.lanternList) drawLantern(ctx, cam, lantern, now);
  drawLandmarkSigns(ctx, cam, LANDMARKS, state.discovered);
  drawBoat(ctx, cam, state.boat, now, state.inBoat);
  if (!state.inBoat) drawPlayer(ctx, cam, state.player, now);
  else drawPlayer(ctx, cam, { ...state.player, y: state.player.y - 14 }, now);
  drawClickMarker(now);
  drawParticles();
  if (state.mode === 'title') drawTitle(ctx, now);
  else {
    drawQuestTracker(ctx, state);
    drawMinimap(ctx, state);
    drawCompass(ctx, state);
    drawToast(ctx, state.toast, now);
    if (state.mapOpen) drawBigMap(ctx, state);
    if (state.mode === 'win') drawWin(ctx, state);
  }
  requestAnimationFrame(frame);
}

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  ensureAudio();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
  if (key === 'enter' && state.mode !== 'play') { resetGame(); return; }
  if (state.mode !== 'play') return;
  if (key === 'e') tryBoardOrLeave();
  if (key === 'm' || key === 'escape') state.mapOpen = key === 'm' ? !state.mapOpen : false;
  keys.add(key === 'shift' ? 'shift' : key);
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  if (state.mode !== 'play') { resetGame(); return; }
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (VIEW.w / rect.width) + cam.x;
  const y = (e.clientY - rect.top) * (VIEW.h / rect.height) + cam.y;
  state.clickTarget = { x, y };
});

// Screenshot staging: ?shot=title|village|boat|map|lighthouse places the
// player in a representative scene so the maker can capture real renders.
function stageShot(name) {
  resetGame();
  state.toast = null;
  if (name === 'title') { state.mode = 'title'; }
  if (name === 'village') {
    state.player = { x: 700, y: 1480, moving: false };
    state.lanterns = 1; state.lanternList[0].taken = true;
  }
  if (name === 'boat') {
    state.inBoat = true;
    state.boat = { x: 1500, y: 1250, angle: -0.5 };
    state.player = { x: 1500, y: 1244, moving: false };
    state.lanterns = 3;
    state.lanternList.slice(0, 3).forEach((l) => { l.taken = true; });
    state.discovered = new Set(['Desa Awal', 'Padang Bunga', 'Hutan Pinus']);
  }
  if (name === 'map') {
    state.mapOpen = true;
    state.lanterns = 2;
    state.lanternList.slice(0, 2).forEach((l) => { l.taken = true; });
    state.discovered = new Set(['Desa Awal', 'Padang Bunga', 'Hutan Pinus', 'Pelabuhan Timur']);
  }
  if (name === 'lighthouse') {
    state.lanterns = 5;
    state.lanternList.forEach((l) => { l.taken = true; });
    state.player = { x: 1630, y: 1880, moving: false };
    state.discovered = new Set(LANDMARKS.map((m) => m.name));
  }
  state.objective = nearestObjective();
  updateCamera(cam, state.player);
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else state.objective = nearestObjective();

requestAnimationFrame(frame);

// Terrain queries and seeded decoration for Kepulauan Lentera.
// Decoration is generated once from a fixed seed so the world is identical
// on every load (and in every screenshot).

import { ISLANDS, WORLD } from './config.js';

// Small deterministic PRNG (mulberry32) so decor never changes between runs.
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Normalised ellipse distance: < 1 is inside the island, 1 is the shoreline.
export function islandDistance(island, x, y) {
  const dx = (x - island.x) / island.rx;
  const dy = (y - island.y) / island.ry;
  return Math.sqrt(dx * dx + dy * dy);
}

export function islandAt(x, y) {
  for (const island of ISLANDS) {
    if (islandDistance(island, x, y) < 1) return island;
  }
  return null;
}

export function isLand(x, y) {
  return islandAt(x, y) !== null;
}

// Shallow water ring around each island, used for the pale shore band.
export function isShallow(x, y) {
  for (const island of ISLANDS) {
    const d = islandDistance(island, x, y);
    if (d >= 1 && d < 1.14) return true;
  }
  return false;
}

export function clampToWorld(p, margin = 30) {
  p.x = Math.max(margin, Math.min(WORLD.w - margin, p.x));
  p.y = Math.max(margin, Math.min(WORLD.h - margin, p.y));
}

// Scatter trees, flowers, rocks and houses over the islands. Houses cluster
// near the village and port; pines fill Hutan Pinus; flowers cover the meadow.
export function generateDecor() {
  const rand = seededRandom(20261226);
  const trees = [], pines = [], flowers = [], rocks = [], houses = [], grass = [];
  const scatter = (island, count, maxD) => {
    const pts = [];
    let guard = 0;
    while (pts.length < count && guard++ < count * 30) {
      const ang = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * maxD;
      const x = island.x + Math.cos(ang) * island.rx * r;
      const y = island.y + Math.sin(ang) * island.ry * r;
      pts.push({ x, y, s: 0.75 + rand() * 0.6, seed: rand() });
    }
    return pts;
  };
  for (const island of ISLANDS) {
    trees.push(...scatter(island, island.name === 'Hutan Pinus' ? 26 : 46, 0.88));
    grass.push(...scatter(island, 90, 0.92));
    rocks.push(...scatter(island, island.name === 'Pulau Karang' ? 34 : 8, 0.9));
    if (island.name === 'Hutan Pinus') pines.push(...scatter(island, 90, 0.9));
    if (island.name === 'Padang Bunga') flowers.push(...scatter(island, 220, 0.9));
    if (island.name === 'Desa Awal' || island.name === 'Pelabuhan Timur') {
      const n = island.name === 'Desa Awal' ? 9 : 11;
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2 + rand() * 0.5;
        const r = 0.28 + rand() * 0.34;
        houses.push({
          x: island.x + Math.cos(ang) * island.rx * r,
          y: island.y + Math.sin(ang) * island.ry * r - 40,
          s: 0.85 + rand() * 0.4,
          roof: ['#b5523c', '#a34a63', '#c2703d', '#7d5aa0'][Math.floor(rand() * 4)],
        });
      }
    }
  }
  // Sea rocks and drifting foam flecks out on the open water.
  const seaRocks = [], foam = [];
  let guard = 0;
  while (seaRocks.length < 42 && guard++ < 3000) {
    const x = rand() * WORLD.w, y = rand() * WORLD.h;
    if (!isLand(x, y) && !isShallow(x, y)) seaRocks.push({ x, y, s: 0.6 + rand() });
  }
  guard = 0;
  while (foam.length < 260 && guard++ < 6000) {
    const x = rand() * WORLD.w, y = rand() * WORLD.h;
    if (!isLand(x, y)) foam.push({ x, y, s: 0.5 + rand(), phase: rand() * Math.PI * 2 });
  }
  const byY = (a, b) => a.y - b.y;
  trees.sort(byY); pines.sort(byY); houses.sort(byY); rocks.sort(byY);
  return { trees, pines, flowers, rocks, houses, grass, seaRocks, foam };
}

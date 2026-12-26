// Kepulauan Lentera — world layout: islands, landmarks, lanterns, docks.
// The world is 3600x2400 units of open sea with six islands. Each island is
// an ellipse; everything (terrain, collision, minimap) derives from these.

export const WORLD = { w: 3600, h: 2400 };
export const VIEW = { w: 1280, h: 720 };

export const ISLANDS = [
  { name: 'Desa Awal',          x: 620,  y: 1500, rx: 430, ry: 300, hue: '#57a85a', sand: '#ecd9a0' },
  { name: 'Hutan Pinus',        x: 1050, y: 620,  rx: 380, ry: 270, hue: '#3e7d46', sand: '#e6d29a' },
  { name: 'Pelabuhan Timur',    x: 2650, y: 1650, rx: 460, ry: 320, hue: '#5fae62', sand: '#f0dda6' },
  { name: 'Padang Bunga',       x: 1900, y: 950,  rx: 400, ry: 280, hue: '#6fbf6a', sand: '#eedca8' },
  { name: 'Pulau Karang',       x: 3100, y: 560,  rx: 330, ry: 240, hue: '#7d9b6a', sand: '#e2d2a4' },
  { name: 'Gunung Lentera',     x: 1750, y: 1900, rx: 420, ry: 300, hue: '#4c8a55', sand: '#e9d8a2' },
];

// Named places the player can discover; drawn as signs in the world and
// labelled on the big map once visited.
export const LANDMARKS = [
  { name: 'Desa Awal', x: 620, y: 1420, kind: 'village' },
  { name: 'Hutan Pinus', x: 1050, y: 560, kind: 'forest' },
  { name: 'Pelabuhan Timur', x: 2650, y: 1560, kind: 'port' },
  { name: 'Padang Bunga', x: 1900, y: 900, kind: 'meadow' },
  { name: 'Pulau Karang', x: 3100, y: 520, kind: 'rocks' },
  { name: 'Mercusuar Gunung Lentera', x: 1750, y: 1760, kind: 'lighthouse' },
];

// Five lost lanterns, one per outer island. Collect them all, then carry
// them to the lighthouse on Gunung Lentera to relight it.
export const LANTERNS = [
  { x: 520, y: 1330, island: 'Desa Awal' },
  { x: 1150, y: 520, island: 'Hutan Pinus' },
  { x: 2780, y: 1500, island: 'Pelabuhan Timur' },
  { x: 1980, y: 860, island: 'Padang Bunga' },
  { x: 3180, y: 470, island: 'Pulau Karang' },
];

export const LIGHTHOUSE = { x: 1750, y: 1760 };

// Wooden docks where the boat can be boarded / left. Each dock sits just
// off its island's shore; the boat starts moored at Desa Awal.
export const DOCKS = [
  { x: 1010, y: 1620, island: 'Desa Awal' },
  { x: 1330, y: 760, island: 'Hutan Pinus' },
  { x: 2260, y: 1760, island: 'Pelabuhan Timur' },
  { x: 1560, y: 1060, island: 'Padang Bunga' },
  { x: 2820, y: 680, island: 'Pulau Karang' },
  { x: 1380, y: 2010, island: 'Gunung Lentera' },
];

export const PLAYER_START = { x: 700, y: 1500 };
export const BOAT_START = { x: 1030, y: 1640 };

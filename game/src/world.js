// Tidebound world data: a flooded lantern archipelago, 3200 x 2400 world units.
// Islands are ellipses; landmarks, people, shells and the quest chain sit on them.

export const WORLD = { w: 3200, h: 2400 };

// kind drives the palette and the landmark art in render.js.
export const ISLANDS = [
  { id: 'harbor',   name: 'Lantern Harbor',   x: 480,  y: 1750, rx: 380, ry: 270, kind: 'town',    hue: '#57a773' },
  { id: 'lighthouse', name: 'Coral Lighthouse', x: 560, y: 520, rx: 340, ry: 270, kind: 'rock', hue: '#6aae7f' },
  { id: 'volcano',  name: 'Ember Volcano',    x: 2620, y: 480,  rx: 520, ry: 380, kind: 'ember',   hue: '#7d8c5c' },
  { id: 'market',   name: 'Moon Night Market', x: 2450, y: 1450, rx: 430, ry: 320, kind: 'market', hue: '#4f9d76' },
  { id: 'shrine',   name: 'Tide Shrine',      x: 1560, y: 1050, rx: 380, ry: 290, kind: 'shrine',  hue: '#63b08a' },
  { id: 'windmill', name: 'Windmill Isle',    x: 1350, y: 2050, rx: 360, ry: 250, kind: 'meadow',  hue: '#79b657' },
  { id: 'atoll',    name: 'Palm Atoll',       x: 1500, y: 420,  rx: 300, ry: 200, kind: 'palm',    hue: '#8fbf6a' },
  { id: 'cove',     name: 'Gull Cove',        x: 2850, y: 2050, rx: 330, ry: 240, kind: 'palm',    hue: '#6faf72' },
  { id: 'reef',     name: 'Singing Reef',     x: 900,  y: 1250, rx: 220, ry: 165, kind: 'palm',    hue: '#93c46d' },
];

export const LANDMARKS = [
  { id: 'harbor',     name: 'Lantern Harbor',    x: 480,  y: 1670, icon: '⚓' },
  { id: 'lighthouse', name: 'Coral Lighthouse',  x: 560,  y: 470,  icon: '✦' },
  { id: 'volcano',    name: 'Ember Volcano',     x: 2620, y: 430,  icon: '▲' },
  { id: 'market',     name: 'Moon Night Market', x: 2450, y: 1390, icon: '☾' },
  { id: 'shrine',     name: 'Tide Shrine',       x: 1560, y: 980,  icon: '⛩' },
  { id: 'windmill',   name: 'Windmill Isle',     x: 1350, y: 1970, icon: '✿' },
];

// The festival route: pick up, sail, deliver, light — every leg crosses open water.
export const QUESTS = [
  { title: 'A parcel for the light', verb: 'Take the parcel from Mara', x: 610, y: 1740, carry: null,
    say: 'Mara: "Lamp oil and letters for Keeper Lio, up at the Coral Lighthouse. Mind the tide!"' },
  { title: 'Deliver to Keeper Lio', verb: 'Give the parcel to Keeper Lio', x: 640, y: 560, carry: 'parcel',
    say: 'Lio: "The light will burn all festival week. Take this moon-spice to the Night Market."' },
  { title: 'Moon-spice for the market', verb: 'Deliver moon-spice to Chef Suki', x: 2320, y: 1440, carry: 'spice',
    say: 'Suki: "Perfect! Now carry this shrine candle to the Tide Shrine and light it at dusk."' },
  { title: 'Light the shrine candle', verb: 'Light the candle at the Tide Shrine', x: 1560, y: 1010, carry: 'candle',
    say: 'The shrine bell rings once. A sailcloth bundle waits for the Windmill miller.' },
  { title: 'Sailcloth for the miller', verb: 'Deliver sailcloth to Miller Bram', x: 1420, y: 2030, carry: 'sailcloth',
    say: 'Bram: "She will spin again! Last job: hang the star lantern on the Harbor beacon."' },
  { title: 'Hang the star lantern', verb: 'Hang the star lantern at Lantern Harbor', x: 480, y: 1610, carry: 'lantern',
    say: 'Every lantern in the archipelago answers. The Tide Festival begins!' },
];

export const PEOPLE = [
  { name: 'Mara',  x: 610, y: 1740, color: '#e4572e', home: 'harbor' },
  { name: 'Pip',   x: 430, y: 1840, color: '#f2c14e', home: 'harbor' },
  { name: 'Lio',   x: 640, y: 560,  color: '#4361ee', home: 'lighthouse' },
  { name: 'Suki',  x: 2320, y: 1440, color: '#ef476f', home: 'market' },
  { name: 'Noor',  x: 2480, y: 1500, color: '#06d6a0', home: 'market' },
  { name: 'Aya',   x: 1480, y: 1100, color: '#9b5de5', home: 'shrine' },
  { name: 'Bram',  x: 1420, y: 2030, color: '#8a5a2b', home: 'windmill' },
  { name: 'Fenn',  x: 2620, y: 700,  color: '#d1495b', home: 'volcano' },
];

// Deterministic scatter (seeded) so screenshots and play agree run to run.
export function makeRng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function islandAt(x, y, pad = 0) {
  for (const isle of ISLANDS) {
    const dx = (x - isle.x) / (isle.rx + pad), dy = (y - isle.y) / (isle.ry + pad);
    if (dx * dx + dy * dy <= 1) return isle;
  }
  return null;
}
export const onLand = (x, y) => islandAt(x, y, -14) !== null;
export const inShallows = (x, y) => islandAt(x, y, 90) !== null;

function scatter(count, seed, accept) {
  const rnd = makeRng(seed), out = [];
  let guard = count * 40;
  while (out.length < count && guard-- > 0) {
    const x = 80 + rnd() * (WORLD.w - 160), y = 80 + rnd() * (WORLD.h - 160);
    if (accept(x, y)) out.push({ x, y, r: rnd(), a: rnd() * Math.PI * 2 });
  }
  return out;
}

export const TREES = scatter(240, 1234567, (x, y) => {
  const isle = islandAt(x, y, -70);
  return isle && isle.kind !== 'ember';
});
export const ROCKS = scatter(90, 7654321, (x, y) => islandAt(x, y, -40) !== null);
export const SHELLS = scatter(36, 2468135, (x, y) => {
  const inner = islandAt(x, y, -30), outer = islandAt(x, y, 26);
  return outer && !inner; // along the shoreline
});
export const HOUSES = [
  { x: 380, y: 1680, c: '#f4e3c1', roof: '#c75146' }, { x: 470, y: 1880, c: '#f7ead2', roof: '#2a9d8f' },
  { x: 700, y: 1850, c: '#f4e3c1', roof: '#e9c46a' }, { x: 330, y: 1900, c: '#efe0c8', roof: '#4361ee' },
  { x: 720, y: 1660, c: '#f7ead2', roof: '#c75146' }, { x: 1200, y: 2150, c: '#f4e3c1', roof: '#8a5a2b' },
  { x: 2520, y: 1320, c: '#f7ead2', roof: '#9b5de5' }, { x: 2240, y: 1280, c: '#f4e3c1', roof: '#ef476f' },
];
export const STALLS = [
  { x: 2260, y: 1380, c: '#ef476f' }, { x: 2400, y: 1300, c: '#f2c14e' }, { x: 2520, y: 1420, c: '#06d6a0' },
  { x: 2300, y: 1540, c: '#4361ee' }, { x: 2460, y: 1560, c: '#ff8c42' }, { x: 2180, y: 1480, c: '#9b5de5' },
];
export const LANTERNS = scatter(70, 1357924, (x, y) => islandAt(x, y, -50) !== null);
export const DOCKS = [
  { x: 800, y: 1900, a: 0.5 }, { x: 860, y: 700, a: -0.4 }, { x: 2020, y: 1500, a: 3.1 },
  { x: 1900, y: 1120, a: 0.2 }, { x: 1720, y: 2100, a: 0.2 }, { x: 2280, y: 760, a: 2.6 },
];

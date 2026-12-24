// Handcrafted starter days (1-4) + infinite generator with:
//   - Mini-boss (Big Gus the Bulldog) on every 5th day (5, 15, 25...)
//   - Full boss (Rival Van V8) on every 10th day (10, 20, 30...)

const SEASONS = [
  { grass: '#88c070', grassAlt: '#7db566', tree: '#5ca365', treeHi: '#7ec479', roofs: ['#d95d43', '#e08e45', '#4d8b6f', '#c94c5b'] },
  { grass: '#9ec26e', grassAlt: '#92b663', tree: '#74a85d', treeHi: '#96c97a', roofs: ['#5a7fb8', '#e08e45', '#d95d43', '#4d8b6f'] },
  { grass: '#c9b46d', grassAlt: '#bda862', tree: '#d96e43', treeHi: '#f29563', roofs: ['#b84a39', '#d97a3a', '#4d8b6f', '#5a7fb8'] },
  { grass: '#79a88c', grassAlt: '#6d9b80', tree: '#4d8b6f', treeHi: '#73b596', roofs: ['#d94c3d', '#3b6ea5', '#f4b942', '#c94c5b'] },
];

const PLACE_NAMES = [
  'Clover Bend', 'Harbor Loop', 'Maple Row', 'Bakery Hill', 'Lantern Quay',
  'Orchard Way', 'Copper Lane', 'Pine Crossing', 'Breeze Point', 'Daisy Square',
  'Pebble Cove', 'Cedar Turn', 'Sunrise Ave', 'Bellflower Ct', 'Hollow Run',
];

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const LEVELS = [
  {
    name: 'Morning Lane',
    time: 55,
    grass: '#88c070',
    grassAlt: '#7db566',
    roadWidth: 74,
    post: { x: 500, y: 505, w: 120, h: 72, zoneX: 485, zoneY: 455, zoneW: 150, zoneH: 50 },
    spawn: { x: 560, y: 472, angle: 0 },
    roadLoop: [
      { x: 560, y: 475 },
      { x: 860, y: 475 },
      { x: 890, y: 205 },
      { x: 230, y: 205 },
      { x: 260, y: 475 },
    ],
    houses: [
      { x: 185, y: 95, w: 94, h: 66, roof: '#d95d43', mx: 245, my: 182 },
      { x: 470, y: 90, w: 98, h: 68, roof: '#e08e45', mx: 520, my: 180 },
      { x: 810, y: 95, w: 94, h: 66, roof: '#c94c5b', mx: 845, my: 182 },
      { x: 935, y: 315, w: 86, h: 64, roof: '#4d8b6f', mx: 912, my: 360 },
    ],
    puddles: [{ x: 380, y: 478, rx: 36, ry: 18, rot: 0.1 }],
    dogs: [],
    trees: [
      { x: 125, y: 225, r: 28 },
      { x: 140, y: 430, r: 30 },
      { x: 385, y: 330, r: 26 },
      { x: 560, y: 325, r: 32 },
      { x: 725, y: 330, r: 26 },
      { x: 995, y: 180, r: 28 },
      { x: 980, y: 495, r: 26 },
    ],
  },
  {
    name: 'Mill Pond',
    time: 60,
    grass: '#82bc75',
    grassAlt: '#77b06b',
    roadWidth: 70,
    post: { x: 500, y: 520, w: 120, h: 72, zoneX: 485, zoneY: 470, zoneW: 150, zoneH: 50 },
    spawn: { x: 560, y: 485, angle: 0 },
    roadLoop: [
      { x: 560, y: 490 },
      { x: 910, y: 490 },
      { x: 930, y: 175 },
      { x: 560, y: 165 },
      { x: 190, y: 175 },
      { x: 210, y: 490 },
    ],
    houses: [
      { x: 100, y: 270, w: 86, h: 62, roof: '#e08e45', mx: 196, my: 315 },
      { x: 245, y: 72, w: 94, h: 62, roof: '#d95d43', mx: 292, my: 155 },
      { x: 730, y: 72, w: 98, h: 62, roof: '#5a7fb8', mx: 778, my: 155 },
      { x: 955, y: 260, w: 86, h: 62, roof: '#c94c5b', mx: 932, my: 300 },
      { x: 675, y: 315, w: 86, h: 62, roof: '#4d8b6f', mx: 720, my: 400 },
    ],
    puddles: [
      { x: 540, y: 330, rx: 78, ry: 48, rot: -0.05 },
      { x: 350, y: 490, rx: 32, ry: 16, rot: 0 },
      { x: 790, y: 492, rx: 34, ry: 16, rot: 0.1 },
    ],
    dogs: [{ x: 420, y: 175, ax: 320, ay: 175, bx: 590, by: 175, speed: 92 }],
    trees: [
      { x: 118, y: 140, r: 26 },
      { x: 120, y: 465, r: 28 },
      { x: 385, y: 295, r: 24 },
      { x: 405, y: 365, r: 28 },
      { x: 830, y: 290, r: 24 },
      { x: 1005, y: 455, r: 27 },
      { x: 560, y: 80, r: 24 },
    ],
  },
  {
    name: 'Market Square',
    time: 62,
    grass: '#9ec26e',
    grassAlt: '#92b663',
    roadWidth: 68,
    post: { x: 120, y: 315, w: 112, h: 72, zoneX: 232, zoneY: 310, zoneW: 54, zoneH: 82 },
    spawn: { x: 260, y: 350, angle: -Math.PI / 2 },
    roadLoop: [
      { x: 260, y: 350 },
      { x: 260, y: 155 },
      { x: 910, y: 155 },
      { x: 910, y: 540 },
      { x: 260, y: 540 },
    ],
    houses: [
      { x: 330, y: 58, w: 92, h: 60, roof: '#d95d43', mx: 376, my: 136 },
      { x: 640, y: 58, w: 94, h: 60, roof: '#5a7fb8', mx: 686, my: 136 },
      { x: 945, y: 175, w: 88, h: 62, roof: '#e08e45', mx: 922, my: 222 },
      { x: 945, y: 410, w: 88, h: 62, roof: '#c94c5b', mx: 922, my: 455 },
      { x: 650, y: 575, w: 96, h: 60, roof: '#4d8b6f', mx: 696, my: 560 },
      { x: 350, y: 575, w: 92, h: 60, roof: '#d95d43', mx: 396, my: 560 },
    ],
    puddles: [
      { x: 560, y: 155, rx: 32, ry: 17, rot: 0.1 },
      { x: 540, y: 540, rx: 34, ry: 16, rot: -0.08 },
    ],
    dogs: [
      { x: 580, y: 300, ax: 430, ay: 300, bx: 750, by: 300, speed: 108 },
      { x: 910, y: 340, ax: 910, ay: 220, bx: 910, by: 480, speed: 102 },
    ],
    trees: [
      { x: 460, y: 360, r: 28, c: '#74a85d', hi: '#96c97a' },
      { x: 680, y: 395, r: 26, c: '#e08e45', hi: '#f2b166' },
      { x: 570, y: 430, r: 22, c: '#d96e43', hi: '#f09467' },
      { x: 160, y: 160, r: 28 },
      { x: 160, y: 525, r: 28 },
    ],
  },
  {
    name: 'Autumn Lane',
    time: 64,
    grass: '#c9b46d',
    grassAlt: '#bda862',
    roadWidth: 66,
    post: { x: 500, y: 525, w: 120, h: 72, zoneX: 485, zoneY: 472, zoneW: 150, zoneH: 52 },
    spawn: { x: 560, y: 488, angle: 0 },
    roadLoop: [
      { x: 560, y: 495 },
      { x: 940, y: 495 },
      { x: 940, y: 160 },
      { x: 560, y: 160 },
      { x: 180, y: 160 },
      { x: 180, y: 495 },
    ],
    houses: [
      { x: 80, y: 210, w: 80, h: 60, roof: '#b84a39', mx: 164, my: 255 },
      { x: 250, y: 62, w: 92, h: 60, roof: '#d97a3a', mx: 296, my: 142 },
      { x: 515, y: 58, w: 92, h: 60, roof: '#4d8b6f', mx: 560, my: 140 },
      { x: 785, y: 62, w: 92, h: 60, roof: '#b84a39', mx: 830, my: 142 },
      { x: 960, y: 245, w: 80, h: 60, roof: '#5a7fb8', mx: 942, my: 290 },
      { x: 345, y: 295, w: 90, h: 62, roof: '#d97a3a', mx: 390, my: 378 },
      { x: 710, y: 295, w: 90, h: 62, roof: '#c94c5b', mx: 755, my: 378 },
    ],
    puddles: [
      { x: 295, y: 495, rx: 36, ry: 17, rot: 0 },
      { x: 825, y: 495, rx: 38, ry: 17, rot: 0.05 },
      { x: 560, y: 330, rx: 32, ry: 22, rot: 0.2 },
    ],
    dogs: [
      { x: 380, y: 160, ax: 240, ay: 160, bx: 530, by: 160, speed: 120 },
      { x: 780, y: 160, ax: 620, ay: 160, bx: 900, by: 160, speed: 120 },
      { x: 560, y: 400, ax: 440, ay: 400, bx: 680, by: 400, speed: 112 },
    ],
    trees: [
      { x: 105, y: 425, r: 28, c: '#d96e43', hi: '#f29563' },
      { x: 1005, y: 430, r: 28, c: '#e09a3e', hi: '#f7c165' },
      { x: 560, y: 250, r: 24, c: '#c9563c', hi: '#e87e64' },
      { x: 255, y: 330, r: 22, c: '#e09a3e', hi: '#f7c165' },
      { x: 865, y: 330, r: 22, c: '#c9563c', hi: '#e87e64' },
    ],
  },
];

// Anchor slots around the island perimeter for safe, clean procedural placement
const HOUSE_SLOTS = [
  { x: 72, y: 185, w: 78, h: 58, mx: 152, my: 226 },
  { x: 72, y: 355, w: 78, h: 58, mx: 152, my: 396 },
  { x: 245, y: 54, w: 92, h: 58, mx: 292, my: 132 },
  { x: 514, y: 54, w: 92, h: 58, mx: 560, my: 132 },
  { x: 780, y: 54, w: 92, h: 58, mx: 826, my: 132 },
  { x: 970, y: 185, w: 78, h: 58, mx: 960, my: 226 },
  { x: 970, y: 355, w: 78, h: 58, mx: 960, my: 396 },
  { x: 335, y: 292, w: 86, h: 60, mx: 378, my: 374 },
  { x: 695, y: 292, w: 86, h: 60, mx: 738, my: 374 },
];

function makeMiniBossLevel(dayNum) {
  const tier = Math.floor(dayNum / 10) + 1;
  const s = SEASONS[(Math.floor(dayNum / 5)) % SEASONS.length];
  return {
    day: dayNum,
    bossType: 'mini',
    bossName: `BIG GUS Lv.${tier}`,
    name: `Big Gus's Yard`,
    time: 75 + tier * 6,
    grass: s.grass,
    grassAlt: s.grassAlt,
    roadWidth: 74,
    post: { x: 500, y: 530, w: 120, h: 68, zoneX: 485, zoneY: 478, zoneW: 150, zoneH: 50 },
    spawn: { x: 560, y: 492, angle: 0 },
    roadLoop: [
      { x: 560, y: 495 },
      { x: 950, y: 495 },
      { x: 950, y: 150 },
      { x: 170, y: 150 },
      { x: 170, y: 495 },
    ],
    houses: [
      { x: 185, y: 54, w: 88, h: 56, roof: s.roofs[0], mx: 229, my: 130 },
      { x: 845, y: 54, w: 88, h: 56, roof: s.roofs[1], mx: 889, my: 130 },
      { x: 68, y: 280, w: 78, h: 58, roof: s.roofs[2], mx: 152, my: 320 },
      { x: 974, y: 280, w: 78, h: 58, roof: s.roofs[3], mx: 966, my: 320 },
    ],
    puddles: [
      { x: 350, y: 495, rx: 32, ry: 16, rot: 0 },
      { x: 770, y: 495, rx: 32, ry: 16, rot: 0 },
    ],
    dogs: [],
    trees: [
      { x: 100, y: 120, r: 24, c: s.tree, hi: s.treeHi },
      { x: 1020, y: 120, r: 24, c: s.tree, hi: s.treeHi },
      { x: 100, y: 480, r: 24, c: s.tree, hi: s.treeHi },
      { x: 1020, y: 480, r: 24, c: s.tree, hi: s.treeHi },
    ],
    boss: {
      kind: 'mini',
      x: 560,
      y: 300,
      maxHp: 3 + Math.floor(dayNum / 15),
      speed: 260 + Math.min(120, tier * 24),
    },
  };
}

function makeBossLevel(dayNum) {
  const tier = Math.floor(dayNum / 10);
  const s = SEASONS[(tier + 2) % SEASONS.length];
  return {
    day: dayNum,
    bossType: 'boss',
    bossName: `RIVAL VAN V8 Mk.${tier}`,
    name: `Express Showdown`,
    time: 95 + tier * 8,
    grass: '#5f8d78',
    grassAlt: '#55806c',
    roadWidth: 78,
    post: { x: 500, y: 536, w: 120, h: 66, zoneX: 485, zoneY: 486, zoneW: 150, zoneH: 48 },
    spawn: { x: 560, y: 496, angle: 0 },
    roadLoop: [
      { x: 560, y: 500 },
      { x: 965, y: 500 },
      { x: 965, y: 138 },
      { x: 155, y: 138 },
      { x: 155, y: 500 },
    ],
    houses: [
      { x: 220, y: 48, w: 84, h: 52, roof: '#d94c3d', mx: 262, my: 118 },
      { x: 518, y: 48, w: 84, h: 52, roof: '#f4b942', mx: 560, my: 118 },
      { x: 816, y: 48, w: 84, h: 52, roof: '#3b6ea5', mx: 858, my: 118 },
      { x: 64, y: 280, w: 72, h: 54, roof: '#c94c5b', mx: 140, my: 320 },
      { x: 984, y: 280, w: 72, h: 54, roof: '#4d8b6f', mx: 978, my: 320 },
    ],
    puddles: [
      { x: 340, y: 500, rx: 32, ry: 15, rot: 0 },
      { x: 780, y: 500, rx: 32, ry: 15, rot: 0 },
    ],
    dogs: [],
    trees: [
      { x: 96, y: 105, r: 22, c: s.tree, hi: s.treeHi },
      { x: 1024, y: 105, r: 22, c: s.tree, hi: s.treeHi },
    ],
    boss: {
      kind: 'boss',
      x: 560,
      y: 295,
      maxHp: 5 + tier,
      speed: 290 + Math.min(130, tier * 20),
    },
  };
}

function getLevel(dayNum) {
  if (dayNum <= LEVELS.length) {
    return { ...LEVELS[dayNum - 1], day: dayNum, bossType: null };
  }
  if (dayNum % 10 === 0) return makeBossLevel(dayNum);
  if (dayNum % 5 === 0) return makeMiniBossLevel(dayNum);

  // Infinite procedural village shift!
  const rng = seededRand(dayNum * 7919 + 42);
  const season = SEASONS[Math.floor(dayNum / 2) % SEASONS.length];
  const name = PLACE_NAMES[(dayNum * 3) % PLACE_NAMES.length];

  const pool = [...HOUSE_SLOTS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const houseCount = Math.min(HOUSE_SLOTS.length, 4 + Math.min(4, Math.floor(dayNum / 3)));
  const houses = pool.slice(0, houseCount).map((slot, i) => ({
    ...slot,
    roof: season.roofs[i % season.roofs.length],
  }));

  const dogCount = Math.min(4, 1 + Math.floor(dayNum / 4));
  const dogSpeed = 100 + Math.min(68, dayNum * 4);
  const dogRoutes = [
    { ax: 220, ay: 155, bx: 530, by: 155 },
    { ax: 610, ay: 155, bx: 900, by: 155 },
    { ax: 290, ay: 425, bx: 520, by: 425 },
    { ax: 610, ay: 425, bx: 840, by: 425 },
  ];
  const dogs = dogRoutes.slice(0, dogCount).map((r) => ({
    x: (r.ax + r.bx) / 2,
    y: r.ay,
    ...r,
    speed: dogSpeed + Math.floor(rng() * 18),
  }));

  const puddles = [
    { x: 290 + rng() * 140, y: 495, rx: 32, ry: 16, rot: (rng() - 0.5) * 0.2 },
    { x: 700 + rng() * 140, y: 495, rx: 32, ry: 16, rot: (rng() - 0.5) * 0.2 },
  ];
  if (dayNum >= 6) {
    puddles.push({ x: 560, y: 315, rx: 40 + rng() * 20, ry: 22 + rng() * 10, rot: (rng() - 0.5) * 0.2 });
  }

  return {
    day: dayNum,
    bossType: null,
    name,
    time: 58 + houseCount * 3,
    grass: season.grass,
    grassAlt: season.grassAlt,
    roadWidth: 68,
    post: { x: 500, y: 525, w: 120, h: 72, zoneX: 485, zoneY: 472, zoneW: 150, zoneH: 52 },
    spawn: { x: 560, y: 488, angle: 0 },
    roadLoop: [
      { x: 560, y: 495 },
      { x: 945, y: 495 },
      { x: 945, y: 155 },
      { x: 560, y: 155 },
      { x: 175, y: 155 },
      { x: 175, y: 495 },
    ],
    houses,
    puddles,
    dogs,
    trees: [
      { x: 100, y: 118, r: 24, c: season.tree, hi: season.treeHi },
      { x: 1018, y: 118, r: 24, c: season.tree, hi: season.treeHi },
      { x: 105, y: 465, r: 24, c: season.tree, hi: season.treeHi },
      { x: 1015, y: 465, r: 24, c: season.tree, hi: season.treeHi },
      { x: 560, y: 240, r: 22, c: season.tree, hi: season.treeHi },
    ],
  };
}

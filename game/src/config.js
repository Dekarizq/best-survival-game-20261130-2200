// Every tuning number and colour in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 660 };

/** Fixed simulation step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** One full day: 55 s of daylight, 35 s of night. Survive 3 days to win. */
export const DAY = { daylight: 55, night: 35, toWin: 3 };

export const PLAYER = {
  radius: 16, speed: 230, swingRange: 78, swingArc: 1.9,
  swingCooldown: 0.42, gatherRange: 92, gatherTime: 0.55,
};

export const NEEDS = {
  hungerDrain: 100 / 150,          // hunger 100 -> 0 in 150 s without eating
  hungerDrainNight: 100 / 120,
  starveDamage: 2.2,               // health / s while hunger is 0
  berryHunger: 34, berryHealth: 6,
  meatHunger: 55, meatHealth: 12,
  campfireHeal: 1.6,               // health / s near a lit campfire
  shelterHeal: 1.0,
};

export const COST = {
  campfire: { wood: 5, stone: 3 },
  shelter: { wood: 8, stone: 4 },
  torch: { wood: 2, berries: 1 },
  spear: { wood: 3, stone: 2 },
};

export const WOLF = {
  radius: 15, speed: 132, nightSpeed: 168, health: 3,
  damage: 6, attackCooldown: 1.5, spawnPerNight: 3,
};

export const WORLD = {
  trees: 9, rocks: 7, bushes: 7, maxWolves: 4,
  treeWood: 3, rockStone: 3, bushBerries: 3,
};

export const PALETTE = {
  skyDay: ['#7ec8e3', '#bfe8f2'], skyDusk: ['#f2a35e', '#7e6bb0'],
  skyNight: ['#0b1026', '#1d2b53'], groundDay: '#5da24a', groundNight: '#2c4630',
  sand: '#e0c98f', water: '#2f7fb8', tree: '#2e6b34', trunk: '#6b4a2b',
  rock: '#8d97a3', bush: '#3f8f3a', berry: '#d94f6a', player: '#f2b544',
  playerShirt: '#3e7cb1', wolf: '#5a5f6e', wolfEye: '#ff5a4e',
  fire: '#ff9a2a', fireCore: '#ffd94a', panel: 'rgba(12,18,28,0.82)',
  text: '#f4f1e6', muted: '#c9c2ae', good: '#7ee081', bad: '#ff6b5e',
  gold: '#ffd94a',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const BEST_KEY = 'emberfall-isle.best-days';

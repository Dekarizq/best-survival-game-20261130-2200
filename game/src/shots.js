// Deterministic staged scenes for screenshots: ?shot=day|build|night|dawn
// (with &seed=N) paints one scene instead of running the loop, twice, then
// sets window.__shotReady so a headless browser can capture it.
import { SCREEN_PLAY } from './render.js';

function stage(world, setup) {
  const s = world.state;
  setup(s, world);
  return { screen: SCREEN_PLAY, best: 2 };
}

export function stageShot(name, world) {
  const s = world.state;
  if (name === 'day') {
    return stage(world, (st) => {
      st.day = 1; st.dayTime = 18; st.isNight = false;
      st.player.x = 560; st.player.y = 380; st.player.facing = 1;
      st.inv = { wood: 3, stone: 2, berries: 2, meat: 0, torch: 0 };
      st.trees[0].x = 640; st.trees[0].y = 360; st.trees[0].wood = 3;
      st.bushes[0].x = 700; st.bushes[0].y = 430; st.bushes[0].berries = 3;
      st.rocks[0].x = 480; st.rocks[0].y = 430; st.rocks[0].stone = 3;
      st.message = 'Click the pine to chop wood — gather before dark!'; st.messageLife = 99;
      st.floaters.push({ x: 640, y: 300, text: '+1 WOOD', life: 99, color: '#ffd94a' });
    });
  }
  if (name === 'build') {
    return stage(world, (st, w) => {
      st.day = 1; st.dayTime = 50; st.isNight = false;
      st.player.x = 620; st.player.y = 400; st.player.facing = -1;
      st.inv = { wood: 6, stone: 5, berries: 4, meat: 1, torch: 1 };
      st.campfires.push({ x: 700, y: 430, lit: true });
      st.shelters.push({ x: 520, y: 420 });
      st.message = 'Campfire + shelter built! Rest by the fire to heal.'; st.messageLife = 99;
      st.floaters.push({ x: 700, y: 380, text: 'CAMPFIRE BUILT', life: 99, color: '#ffd94a' });
    });
  }
  if (name === 'night') {
    return stage(world, (st) => {
      st.day = 2; st.dayTime = 68; st.isNight = true;
      st.player.x = 620; st.player.y = 420; st.player.facing = 1; st.player.swing = 0.2;
      st.health = 62; st.hunger = 41;
      st.inv = { wood: 4, stone: 3, berries: 1, meat: 2, torch: 1 };
      st.campfires.push({ x: 700, y: 450, lit: true });
      st.shelters.push({ x: 500, y: 440 });
      st.wolves.push({ x: 760, y: 400, hp: 2, cd: 0, flash: 0, kind: 'wolf' });
      st.wolves.push({ x: 480, y: 350, hp: 3, cd: 0, flash: 0.15, kind: 'wolf' });
      st.wolves.push({ x: 880, y: 470, hp: 3, cd: 0, flash: 0, kind: 'wolf' });
      st.message = 'Night falls — wolves hunt in the dark!'; st.messageLife = 99;
      st.floaters.push({ x: 760, y: 360, text: 'HIT!', life: 99, color: '#fff' });
    });
  }
  if (name === 'dawn') {
    return stage(world, (st) => {
      st.day = 3; st.dayTime = 2; st.isNight = false;
      st.player.x = 600; st.player.y = 400; st.player.facing = 1;
      st.health = 88; st.hunger = 76;
      st.inv = { wood: 9, stone: 6, berries: 5, meat: 2, torch: 1 };
      st.campfires.push({ x: 700, y: 440, lit: true });
      st.shelters.push({ x: 500, y: 430 });
      st.kills = 2; st.gathered = 21; st.built = 2;
      st.message = 'Day 3 — the isle wakes. One more dawn to rescue!'; st.messageLife = 99;
    });
  }
  return null;
}

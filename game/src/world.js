// The island simulation: player, resources, buildings, wolves, day/night,
// hunger and health. Pure state + step(); rendering lives in render.js.
import { COST, DAY, FIELD, NEEDS, PLAYER, WOLF, WORLD } from './config.js';

export const EVENT_PICKUP = 'pickup';
export const EVENT_BUILD = 'build';
export const EVENT_HURT = 'hurt';
export const EVENT_WOLF_DIE = 'wolfDie';
export const EVENT_GROWL = 'growl';
export const EVENT_DAWN = 'dawn';
export const EVENT_DUSK = 'dusk';

function scatter(rng, count, margin) {
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push({
      x: rng.range(margin, FIELD.width - margin),
      y: rng.range(150, FIELD.groundY - 30),
      id: i,
    });
  }
  return out;
}

export function createWorld(rng) {
  const state = {
    time: 0, day: 1, dayTime: 0, isNight: false,
    player: { x: FIELD.width / 2, y: 380, vx: 0, vy: 0, facing: 1, swing: 0, swingCd: 0, walk: 0, target: null },
    health: 100, hunger: 100,
    inv: { wood: 0, stone: 0, berries: 0, meat: 0, torch: 0 },
    trees: scatter(rng, WORLD.trees, 70).map((p) => ({ ...p, wood: WORLD.treeWood, kind: 'tree' })),
    rocks: scatter(rng, WORLD.rocks, 70).map((p) => ({ ...p, stone: WORLD.rockStone, kind: 'rock' })),
    bushes: scatter(rng, WORLD.bushes, 70).map((p) => ({ ...p, berries: WORLD.bushBerries, kind: 'bush' })),
    campfires: [], shelters: [], wolves: [],
    floaters: [], // {x,y,text,life,color}
    wolvesSpawnedTonight: 0, nightTimer: 0,
    over: false, won: false, message: '', messageLife: 0,
    kills: 0, gathered: 0, built: 0, log: [],
  };
  const events = [];
  const emit = (e) => events.push(e);
  const say = (text) => { state.message = text; state.messageLife = 3; };
  const float = (x, y, text, color) => state.floaters.push({ x, y, text, life: 1.1, color: color || '#fff' });

  function nearestResource(x, y) {
    let best = null; let bd = Infinity;
    for (const list of [state.trees, state.rocks, state.bushes]) {
      for (const r of list) {
        const amt = r.wood ?? r.stone ?? r.berries;
        if (amt <= 0) continue;
        const d = Math.hypot(r.x - x, r.y - y);
        if (d < bd) { bd = d; best = r; }
      }
    }
    return best ? { res: best, dist: bd } : null;
  }

  function gather(res) {
    if (res.kind === 'tree') { res.wood -= 1; state.inv.wood += 1; float(res.x, res.y - 46, '+1 WOOD', '#ffd94a'); }
    if (res.kind === 'rock') { res.stone -= 1; state.inv.stone += 1; float(res.x, res.y - 34, '+1 STONE', '#cfd8e3'); }
    if (res.kind === 'bush') { res.berries -= 1; state.inv.berries += 1; float(res.x, res.y - 30, '+1 BERRY', '#ff7d9c'); }
    state.gathered += 1; emit(EVENT_PICKUP);
  }

  function tryBuild(kind) {
    const cost = COST[kind === 'fire' ? 'campfire' : kind === 'shelter' ? 'shelter' : 'torch'];
    for (const [k, v] of Object.entries(cost)) if ((state.inv[k] || 0) < v) { say(`Need ${v} ${k.toUpperCase()} — gather more!`); return false; }
    for (const [k, v] of Object.entries(cost)) state.inv[k] -= v;
    const p = state.player;
    if (kind === 'torch') { state.inv.torch += 1; say('Torch crafted — light pushes the dark back.'); }
    else if (kind === 'fire') {
      state.campfires.push({ x: p.x + 44 * p.facing, y: p.y + 18, lit: true });
      say('Campfire built! Rest near it to heal.');
    } else {
      state.shelters.push({ x: p.x + 70 * p.facing, y: p.y + 10 });
      say('Shelter built! Sleep safe from the night.');
    }
    state.built += 1; emit(EVENT_BUILD);
    return true;
  }

  function eat() {
    if (state.inv.meat > 0) {
      state.inv.meat -= 1; state.hunger = Math.min(100, state.hunger + NEEDS.meatHunger); state.health = Math.min(100, state.health + NEEDS.meatHealth);
      float(state.player.x, state.player.y - 34, 'ATE MEAT +55', '#7ee081'); say('Roast wolf meat — filling!');
    } else if (state.inv.berries > 0) {
      state.inv.berries -= 1; state.hunger = Math.min(100, state.hunger + NEEDS.berryHunger); state.health = Math.min(100, state.health + NEEDS.berryHealth);
      float(state.player.x, state.player.y - 34, 'ATE BERRY +34', '#ff7d9c'); say('Sweet emberberries.');
    } else { say('Nothing to eat — gather berries (pink bushes)!'); return false; }
    return true;
  }

  function spawnWolf() {
    const edge = rng.pick(['left', 'right']);
    const w = {
      x: edge === 'left' ? -30 : FIELD.width + 30, y: rng.range(220, FIELD.groundY - 20),
      hp: WOLF.health, cd: 0, flash: 0, kind: 'wolf',
    };
    state.wolves.push(w); state.wolvesSpawnedTonight += 1; emit(EVENT_GROWL);
  }

  function swing() {
    const p = state.player;
    if (p.swingCd > 0) return;
    p.swingCd = PLAYER.swingCooldown; p.swing = 0.28;
    let hit = false;
    for (const w of state.wolves) {
      const d = Math.hypot(w.x - p.x, w.y - p.y);
      const ang = Math.atan2(w.y - p.y, w.x - p.x);
      const facingAng = p.facing === 1 ? 0 : Math.PI;
      let diff = Math.abs(ang - facingAng); if (diff > Math.PI) diff = 2 * Math.PI - diff;
      if (d < PLAYER.swingRange + 18 && diff < PLAYER.swingArc) {
        w.hp -= 1; w.flash = 0.15; hit = true;
        float(w.x, w.y - 24, 'HIT!', '#fff');
        if (w.hp <= 0) {
          state.kills += 1; state.inv.meat += 2;
          float(w.x, w.y - 40, '+2 MEAT', '#7ee081');
          state.wolves = state.wolves.filter((x) => x !== w);
          emit(EVENT_WOLF_DIE);
        }
      }
    }
    if (!hit) {
      const near = nearestResource(p.x, p.y);
      if (near && near.dist < PLAYER.gatherRange) gather(near.res);
    }
  }

  function step(dt, input) {
    if (state.over || state.won) return events.splice(0);
    state.time += dt;
    const p = state.player;
    // --- clock: day then night, then next day ---
    state.dayTime += dt;
    const dayLen = DAY.daylight + DAY.night;
    if (state.dayTime >= dayLen) {
      state.dayTime -= dayLen; state.day += 1; state.wolvesSpawnedTonight = 0;
      emit(EVENT_DAWN); say(`Day ${state.day} — the isle wakes.`);
      if (state.day > DAY.toWin) { state.won = true; return events.splice(0); }
    }
    const wasNight = state.isNight;
    state.isNight = state.dayTime >= DAY.daylight;
    if (state.isNight && !wasNight) { emit(EVENT_DUSK); say('Night falls — wolves hunt in the dark!'); }
    if (!state.isNight && wasNight) { state.wolves = []; }

    // --- movement: keys, or click-to-walk target ---
    const ax = input.axis();
    if (ax.active) { p.target = null; p.vx = ax.x * PLAYER.speed; p.vy = ax.y * PLAYER.speed; if (ax.x !== 0) p.facing = ax.x > 0 ? 1 : -1; }
    else if (p.target) {
      const dx = p.target.x - p.x; const dy = p.target.y - p.y; const d = Math.hypot(dx, dy);
      if (d < 8) { p.target = null; p.vx = 0; p.vy = 0; }
      else { p.vx = (dx / d) * PLAYER.speed; p.vy = (dy / d) * PLAYER.speed; p.facing = dx > 0 ? 1 : -1; }
    } else { p.vx = 0; p.vy = 0; }
    p.x = Math.max(24, Math.min(FIELD.width - 24, p.x + p.vx * dt));
    p.y = Math.max(130, Math.min(FIELD.groundY - 8, p.y + p.vy * dt));
    p.walk += Math.hypot(p.vx, p.vy) * dt;
    p.swingCd = Math.max(0, p.swingCd - dt);
    p.swing = Math.max(0, p.swing - dt);
    p.hurtCd = Math.max(0, (p.hurtCd || 0) - dt);

    // --- click: gather / attack in range, else walk there ---
    const click = input.takeClickWorld ? input.takeClickWorld() : null;
    if (click) {
      const wx = Math.max(0, Math.min(FIELD.width, click.x));
      const wy = Math.max(0, Math.min(FIELD.groundY, click.y));
      const nearWolf = state.wolves.find((w) => Math.hypot(w.x - wx, w.y - wy) < 46);
      const near = nearestResource(wx, wy);
      if (nearWolf && Math.hypot(nearWolf.x - p.x, nearWolf.y - p.y) < PLAYER.swingRange + 30) { p.facing = nearWolf.x >= p.x ? 1 : -1; swing(); }
      else if (near && near.dist < PLAYER.gatherRange + 40 && Math.hypot(near.res.x - p.x, near.res.y - p.y) < PLAYER.gatherRange + 30) { gather(near.res); }
      else p.target = { x: wx, y: wy };
    }
    if (input.takeAction && input.takeAction('swing')) swing();
    if (input.takeAction && input.takeAction('eat')) eat();
    if (input.takeAction && input.takeAction('buildFire')) tryBuild('fire');
    if (input.takeAction && input.takeAction('buildShelter')) tryBuild('shelter');
    if (input.takeAction && input.takeAction('buildTorch')) tryBuild('torch');

    // --- needs: hunger drains, starving hurts, fire/shelter heal ---
    const drain = (state.isNight ? NEEDS.hungerDrainNight : NEEDS.hungerDrain) * dt;
    state.hunger = Math.max(0, state.hunger - drain);
    if (state.hunger <= 0) state.health -= NEEDS.starveDamage * dt;
    const nearFire = state.campfires.some((f) => Math.hypot(f.x - p.x, f.y - p.y) < 130);
    const nearShelter = state.shelters.some((s) => Math.hypot(s.x - p.x, s.y - p.y) < 120);
    if (nearFire) state.health = Math.min(100, state.health + NEEDS.campfireHeal * dt);
    if (nearShelter && state.isNight) state.health = Math.min(100, state.health + NEEDS.shelterHeal * dt);
    if (state.health <= 0) { state.health = 0; state.over = true; return events.splice(0); }

    // --- wolves: spawn at night, chase, bite ---
    if (state.isNight) {
      state.nightTimer += dt;
      const want = Math.min(WOLF.spawnPerNight, 1 + Math.floor(state.day / 1));
      if (state.wolvesSpawnedTonight < want && state.nightTimer > 2 + state.wolvesSpawnedTonight * 6) spawnWolf();
      for (const w of state.wolves) {
        const d = Math.hypot(p.x - w.x, p.y - w.y) || 1;
        const sp = WOLF.nightSpeed * (state.inv.torch > 0 ? 0.85 : 1);
        // Wolves fear fire: they will not close within 100 px of a lit campfire.
        const fire = state.campfires.find((f) => Math.hypot(f.x - w.x, f.y - w.y) < 110);
        if (fire) {
          const fd = Math.hypot(fire.x - w.x, fire.y - w.y) || 1;
          w.x += ((w.x - fire.x) / fd) * sp * 0.6 * dt; w.y += ((w.y - fire.y) / fd) * sp * 0.6 * dt;
        } else {
          w.x += ((p.x - w.x) / d) * sp * dt; w.y += ((p.y - w.y) / d) * sp * dt;
        }
        w.cd -= dt; w.flash = Math.max(0, w.flash - dt);
        if (d < 34 && w.cd <= 0 && (p.hurtCd || 0) <= 0) {
          w.cd = WOLF.attackCooldown; p.hurtCd = 0.9; state.health -= WOLF.damage;
          float(p.x, p.y - 34, `-${WOLF.damage} HP`, '#ff6b5e'); emit(EVENT_HURT);
          if (state.health <= 0) { state.health = 0; state.over = true; return events.splice(0); }
        }
      }
    }

    // --- regrow: the isle provides again ---
    if (Math.floor(state.time) !== Math.floor(state.time - dt)) {
      for (const list of [state.trees, state.rocks, state.bushes]) {
        for (const r of list) {
          const key = r.kind === 'tree' ? 'wood' : r.kind === 'rock' ? 'stone' : 'berries';
          const max = r.kind === 'tree' ? WORLD.treeWood : r.kind === 'rock' ? WORLD.rockStone : WORLD.bushBerries;
          if (r[key] < max && rng.next() < 0.02) r[key] += 1;
        }
      }
    }

    for (const f of state.floaters) f.life -= dt;
    state.floaters = state.floaters.filter((f) => f.life > 0);
    if (state.messageLife > 0) state.messageLife -= dt;
    return events.splice(0);
  }

  return {
    state, step, tryBuild, eat, swing, gather, say,
    dayProgress() { return state.dayTime / (DAY.daylight + DAY.night); },
    light() {
      // 0 = full day, 1 = deep night. Smooth through dusk/dawn.
      const t = state.dayTime;
      if (t < DAY.daylight - 8) return 0;
      if (t < DAY.daylight) return (t - (DAY.daylight - 8)) / 8;
      if (t < DAY.daylight + DAY.night - 6) return 1;
      return 1 - (t - (DAY.daylight + DAY.night - 6)) / 6;
    },
  };
}

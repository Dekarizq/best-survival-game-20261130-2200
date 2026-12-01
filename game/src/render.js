// Canvas painting for Emberfall Isle. One logical 1280x720 field, scaled to
// the window by CSS. Day/night is a real light value from the world.
import { COST, FIELD, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_WON = 'won';

function lerp(a, b, t) { return a + (b - a) * t; }
function mix(c1, c2, t) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const a = p(c1); const b = p(c2);
  return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = FIELD.width; canvas.height = FIELD.height;

  function bar(x, y, w, h, frac, color, label) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; roundRect(ctx, x - 2, y - 2, w + 4, h + 4, 5); ctx.fill();
    ctx.fillStyle = '#222'; roundRect(ctx, x, y, w, h, 4); ctx.fill();
    ctx.fillStyle = color; if (frac > 0) { roundRect(ctx, x, y, w * Math.max(0, Math.min(1, frac)), h, 4); ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px ' + 'system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 6, y + h / 2 + 0.5);
  }

  function drawTree(x, y, wood, light) {
    ctx.fillStyle = mix('#6b4a2b', '#3a2a18', light); ctx.fillRect(x - 5, y - 26, 10, 28);
    ctx.fillStyle = mix('#2e6b34', '#162e1c', light);
    ctx.beginPath(); ctx.arc(x, y - 44, 26, 0, Math.PI * 2); ctx.arc(x - 16, y - 28, 17, 0, Math.PI * 2); ctx.arc(x + 16, y - 28, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd94a'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🪵'.repeat(0) + (wood > 0 ? '●'.repeat(wood) : '○'), x, y - 72);
    if (wood > 0) { ctx.fillStyle = '#fff'; ctx.font = '11px system-ui, sans-serif'; ctx.fillText(`WOOD x${wood}`, x, y - 84); }
  }
  function drawRock(x, y, stone, light) {
    ctx.fillStyle = mix('#8d97a3', '#4a5058', light);
    ctx.beginPath(); ctx.moveTo(x - 24, y); ctx.lineTo(x - 12, y - 26); ctx.lineTo(x + 10, y - 28); ctx.lineTo(x + 24, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = mix('#aab4c0', '#5d656f', light); ctx.beginPath(); ctx.moveTo(x - 12, y - 26); ctx.lineTo(x + 10, y - 28); ctx.lineTo(x + 4, y - 8); ctx.lineTo(x - 14, y - 6); ctx.closePath(); ctx.fill();
    if (stone > 0) { ctx.fillStyle = '#fff'; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`STONE x${stone}`, x, y - 38); }
  }
  function drawBush(x, y, berries, light) {
    ctx.fillStyle = mix('#3f8f3a', '#1e4420', light);
    ctx.beginPath(); ctx.arc(x - 12, y - 8, 14, 0, Math.PI * 2); ctx.arc(x + 12, y - 8, 14, 0, Math.PI * 2); ctx.arc(x, y - 18, 15, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < berries; i++) {
      ctx.fillStyle = '#ff5d7e'; ctx.beginPath(); ctx.arc(x - 14 + i * 13, y - 12 - (i % 2) * 8, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    if (berries > 0) { ctx.fillStyle = '#fff'; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`BERRIES x${berries}`, x, y - 36); }
  }
  function drawFire(f, t, light) {
    const glow = ctx.createRadialGradient(f.x, f.y - 10, 4, f.x, f.y - 10, 110);
    glow.addColorStop(0, 'rgba(255,180,60,0.55)'); glow.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(f.x, f.y - 10, 110, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(f.x - 16, f.y + 4); ctx.lineTo(f.x + 16, f.y - 6); ctx.moveTo(f.x + 16, f.y + 4); ctx.lineTo(f.x - 16, f.y - 6); ctx.stroke();
    const fl = 1 + Math.sin(t * 9 + f.x) * 0.15;
    ctx.fillStyle = '#ff9a2a'; ctx.beginPath(); ctx.ellipse(f.x, f.y - 14, 12 * fl, 20 * fl, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd94a'; ctx.beginPath(); ctx.ellipse(f.x, f.y - 8, 7 * fl, 12 * fl, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('CAMPFIRE', f.x, f.y + 22);
  }
  function drawShelter(s, light) {
    ctx.fillStyle = mix('#8a6b45', '#4a3a26', light);
    ctx.beginPath(); ctx.moveTo(s.x - 44, s.y + 6); ctx.lineTo(s.x, s.y - 46); ctx.lineTo(s.x + 44, s.y + 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = mix('#5d4630', '#33241a', light);
    ctx.beginPath(); ctx.moveTo(s.x - 14, s.y + 6); ctx.lineTo(s.x, s.y - 22); ctx.lineTo(s.x + 14, s.y + 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SHELTER', s.x, s.y + 22);
  }
  function drawWolf(w, t) {
    const bob = Math.sin(t * 10 + w.x) * 2;
    ctx.fillStyle = w.flash > 0 ? '#c96a5e' : '#5a5f6e';
    ctx.beginPath(); ctx.ellipse(w.x, w.y + bob, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(w.x + 20, w.y - 8 + bob, 11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(w.x + 14, w.y - 16 + bob); ctx.lineTo(w.x + 17, w.y - 26 + bob); ctx.lineTo(w.x + 22, w.y - 16 + bob); ctx.fill();
    ctx.beginPath(); ctx.moveTo(w.x + 24, w.y - 16 + bob); ctx.lineTo(w.x + 27, w.y - 26 + bob); ctx.lineTo(w.x + 30, w.y - 15 + bob); ctx.fill();
    ctx.fillStyle = '#ff5a4e'; ctx.beginPath(); ctx.arc(w.x + 23, w.y - 10 + bob, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('WOLF!', w.x, w.y - 32 + bob);
    ctx.fillStyle = '#ff6b5e'; ctx.fillRect(w.x - 14, w.y - 44 + bob, 28 * (w.hp / 3), 4);
  }
  function drawPlayer(p, t, isNight) {
    const bob = Math.hypot(p.vx, p.vy) > 10 ? Math.sin(p.walk * 0.09) * 3 : Math.sin(t * 2) * 1;
    const x = p.x; const y = p.y + bob * 0.3;
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, p.y + 16, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
    // legs
    ctx.fillStyle = '#4a3220'; ctx.fillRect(x - 9, y + 2, 7, 14); ctx.fillRect(x + 2, y + 2, 7, 14);
    // body / shirt
    ctx.fillStyle = '#3e7cb1'; roundRect(ctx, x - 13, y - 14, 26, 18, 6); ctx.fill();
    // head + hair + hat
    ctx.fillStyle = '#f0c08a'; ctx.beginPath(); ctx.arc(x, y - 24, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a5a2e'; ctx.beginPath(); ctx.arc(x, y - 28, 11, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#c98f2e'; ctx.beginPath(); ctx.ellipse(x, y - 32, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
    // axe when swinging
    if (p.swing > 0) {
      const a = p.facing === 1 ? -0.9 + (0.28 - p.swing) * 6 : Math.PI + 0.9 - (0.28 - p.swing) * 6;
      ctx.save(); ctx.translate(x, y - 6); ctx.rotate(a);
      ctx.strokeStyle = '#8a6b45'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(30, 0); ctx.stroke();
      ctx.fillStyle = '#cfd8e3'; ctx.beginPath(); ctx.moveTo(30, -8); ctx.lineTo(42, 0); ctx.lineTo(30, 8); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    if (isNight) { // torch light
      const g = ctx.createRadialGradient(x, y - 10, 6, x, y - 10, 90);
      g.addColorStop(0, 'rgba(255,200,90,0.28)'); g.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 10, 90, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('YOU — RANI', x, y - 48);
  }

  function drawHUD(s, world) {
    const inv = s.inv;
    ctx.fillStyle = PALETTE.panel; roundRect(ctx, 12, 10, 1256, 64, 10); ctx.fill();
    bar(24, 22, 210, 20, s.health / 100, s.health > 30 ? '#e5534b' : '#ff2e1f', `♥ HEALTH ${Math.round(s.health)}`);
    bar(24, 48, 210, 20, s.hunger / 100, s.hunger > 30 ? '#f2a35e' : '#ff2e1f', `🍖 HUNGER ${Math.round(s.hunger)}`);
    // day / time
    const dayLen = 90; const prog = world.dayProgress();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 17px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(`${s.isNight ? '☾ NIGHT' : '☀ DAY'} ${s.day} / 3`, 260, 32);
    ctx.fillStyle = '#222'; roundRect(ctx, 260, 42, 200, 12, 6); ctx.fill();
    ctx.fillStyle = s.isNight ? '#7e6bb0' : '#ffd94a'; roundRect(ctx, 260, 42, 200 * prog, 12, 6); ctx.fill();
    ctx.fillStyle = PALETTE.muted; ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(s.isNight ? 'Wolves hunt — stay by the fire!' : 'Gather wood, stone & berries before dark', 260, 68);
    // inventory slots
    const slots = [['🪵 WOOD', inv.wood], ['🪶 STONE', inv.stone], ['🫐 BERRY', inv.berries], ['🍖 MEAT', inv.meat], ['🔥 TORCH', inv.torch]];
    slots.forEach(([label, n], i) => {
      const x = 500 + i * 104;
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; roundRect(ctx, x, 20, 96, 36, 8); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(label, x + 8, 34); ctx.fillStyle = PALETTE.gold; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.fillText('x' + n, x + 8, 50);
    });
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.muted; ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('Survive 3 days — Day 3 dawn wins', 1256, 52);
  }

  function drawBuildBar(s) {
    const items = [
      ['1', 'CAMPFIRE', `🪵${COST.campfire.wood} 🪶${COST.campfire.stone}`, s.inv.wood >= COST.campfire.wood && s.inv.stone >= COST.campfire.stone],
      ['2', 'SHELTER', `🪵${COST.shelter.wood} 🪶${COST.shelter.stone}`, s.inv.wood >= COST.shelter.wood && s.inv.stone >= COST.shelter.stone],
      ['3', 'TORCH', `🪵${COST.torch.wood} 🫐${COST.torch.berries}`, s.inv.wood >= COST.torch.wood && s.inv.berries >= COST.torch.berries],
      ['E', 'EAT', 'berry / meat', s.inv.berries + s.inv.meat > 0],
      ['SPACE', 'SWING AXE', 'chop · fight', true],
    ];
    ctx.fillStyle = PALETTE.panel; roundRect(ctx, 12, 646, 1256, 62, 10); ctx.fill();
    items.forEach(([key, name, cost, ok], i) => {
      const x = 28 + i * 248;
      ctx.fillStyle = ok ? '#2e6b34' : 'rgba(255,255,255,0.14)'; roundRect(ctx, x, 656, 232, 42, 8); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(`[${key}] ${name}`, x + 10, 671);
      ctx.fillStyle = ok ? PALETTE.good : PALETTE.muted; ctx.font = '12px system-ui, sans-serif';
      ctx.fillText(cost, x + 10, 689);
    });
    ctx.fillStyle = PALETTE.muted; ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('WASD / arrows move · click a tree, rock or bush to gather · click a wolf to fight · P pause · M mute', 28, 638);
  }

  function drawWorld(s, world, t) {
    const light = world.light();
    // sky
    const sky = ctx.createLinearGradient(0, 0, 0, 300);
    const top = light < 0.5 ? mix('#7ec8e3', '#f2a35e', light * 2) : mix('#f2a35e', '#0b1026', (light - 0.5) * 2);
    const bot = light < 0.5 ? mix('#bfe8f2', '#7e6bb0', light * 2) : mix('#7e6bb0', '#1d2b53', (light - 0.5) * 2);
    sky.addColorStop(0, top); sky.addColorStop(1, bot); ctx.fillStyle = sky; ctx.fillRect(0, 0, FIELD.width, 300);
    // sun / moon + stars
    if (!s.isNight) {
      ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(1120, 90 - light * 30, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd94a'; ctx.beginPath(); ctx.arc(1120, 90 - light * 30, 26, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#e8ecff'; ctx.beginPath(); ctx.arc(1120, 70, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 40; i++) { const sx = (i * 173) % 1280; const sy = (i * 97) % 180; ctx.fillRect(sx, sy, 2, 2); }
    }
    // sea + beach + grass
    ctx.fillStyle = mix('#2f7fb8', '#16324a', light); ctx.fillRect(0, 96, FIELD.width, 44);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 8; i++) ctx.fillRect(((i * 211 + t * 12) % 1320) - 40, 108 + (i % 3) * 10, 60, 3);
    ctx.fillStyle = mix('#e0c98f', '#8a7a52', light); ctx.fillRect(0, 140, FIELD.width, 26);
    ctx.fillStyle = mix('#5da24a', '#2c4630', light); ctx.fillRect(0, 166, FIELD.width, FIELD.groundY - 166);
    // grass tufts
    ctx.fillStyle = mix('#4a8a3e', '#24401f', light);
    for (let i = 0; i < 60; i++) { const gx = (i * 137) % 1280; const gy = 190 + ((i * 61) % 440); ctx.fillRect(gx, gy, 3, 10); ctx.fillRect(gx + 4, gy + 2, 3, 8); }
    // world objects, sorted by y so nearer things overlap
    const items = [
      ...s.trees.map((r) => ({ y: r.y, draw: () => drawTree(r.x, r.y, r.wood, light) })),
      ...s.rocks.map((r) => ({ y: r.y, draw: () => drawRock(r.x, r.y, r.stone, light) })),
      ...s.bushes.map((r) => ({ y: r.y, draw: () => drawBush(r.x, r.y, r.berries, light) })),
      ...s.shelters.map((r) => ({ y: r.y, draw: () => drawShelter(r, light) })),
      ...s.campfires.map((r) => ({ y: r.y, draw: () => drawFire(r, t, light) })),
      ...s.wolves.map((w) => ({ y: w.y, draw: () => drawWolf(w, t) })),
      { y: s.player.y, draw: () => drawPlayer(s.player, t, s.isNight) },
    ].sort((a, b) => a.y - b.y);
    for (const it of items) it.draw();
    // walk target marker
    if (s.player.target) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(s.player.target.x, s.player.target.y, 8 + Math.sin(t * 6) * 2, 0, Math.PI * 2); ctx.stroke();
    }
    // floaters
    ctx.textAlign = 'center'; ctx.font = 'bold 15px system-ui, sans-serif';
    for (const f of s.floaters) { ctx.globalAlpha = Math.min(1, f.life); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y - (1.1 - f.life) * 30); }
    ctx.globalAlpha = 1;
    // night darkness (fires and player torch already glow above it? draw after: dim everything, then re-glow)
    if (light > 0.05) { ctx.fillStyle = `rgba(6,10,30,${(light * 0.55).toFixed(2)})`; ctx.fillRect(0, 0, FIELD.width, FIELD.height); }
    // message toast
    if (s.messageLife > 0 && s.message) {
      ctx.globalAlpha = Math.min(1, s.messageLife);
      ctx.fillStyle = 'rgba(0,0,0,0.7)'; const w = ctx.measureText(s.message).width + 36;
      roundRect(ctx, FIELD.width / 2 - 260, 84, 520, 34, 8); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(s.message, FIELD.width / 2, 106);
      ctx.globalAlpha = 1;
    }
  }

  function overlay(title, lines, hint, color) {
    ctx.fillStyle = 'rgba(8,12,22,0.72)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = color || '#ffd94a'; ctx.font = 'bold 52px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, 240);
    ctx.fillStyle = '#fff'; ctx.font = '19px system-ui, sans-serif';
    lines.forEach((ln, i) => ctx.fillText(ln, FIELD.width / 2, 300 + i * 32));
    ctx.fillStyle = PALETTE.gold; ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(hint, FIELD.width / 2, 300 + lines.length * 32 + 44);
  }

  return {
    draw(state, screen, best, time) {
      const s = state; const t = time || 0;
      ctx.clearRect(0, 0, FIELD.width, FIELD.height);
      // The world object is passed via state.__world in main.js for light()/dayProgress()
      const world = s.__world;
      drawWorld(s, world, t);
      if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
        drawHUD(s, world); drawBuildBar(s);
        if (screen === SCREEN_PAUSED) overlay('PAUSED', ['Take a breath, castaway.', 'The isle waits for you.'], 'Press P or Enter to keep surviving');
      }
      if (screen === SCREEN_TITLE) {
        overlay('EMBERFALL ISLE', [
          'Shipwrecked at dusk. The isle gives wood, stone and berries —',
          'and wolves, hunger and the long night. Gather, build a campfire',
          'and a shelter, and survive 3 days until the rescue dawn.',
          '',
          'WASD move · Click to gather & fight · 1 campfire · 2 shelter · 3 torch · E eat · Space swing',
        ], 'Press Enter or click to begin', '#ffd94a');
        ctx.fillStyle = PALETTE.muted; ctx.font = '13px system-ui, sans-serif';
        ctx.fillText(best > 0 ? `Best so far: survived ${best} day${best === 1 ? '' : 's'}` : 'A brand-new isle, a brand-new castaway.', FIELD.width / 2, 560);
      }
      if (screen === SCREEN_OVER) {
        overlay('THE ISLE CLAIMS YOU', [
          `You survived ${s.day - 1} day${s.day - 1 === 1 ? '' : 's'} — gathered ${s.gathered}, built ${s.built}, slew ${s.kills} ${s.kills === 1 ? 'wolf' : 'wolves'}.`,
          'Hunger and the night are patient. Next time, eat sooner and keep the fire lit.',
        ], 'Press R to try again', '#ff6b5e');
      }
      if (screen === SCREEN_WON) {
        overlay('RESCUED AT DAWN!', [
          `Three days on Emberfall Isle — ${s.gathered} gathered, ${s.built} built, ${s.kills} ${s.kills === 1 ? 'wolf' : 'wolves'} slain.`,
          'A sail on the horizon. Rani the castaway goes home — alive.',
        ], 'Press R to play again', '#7ee081');
      }
    },
  };
}

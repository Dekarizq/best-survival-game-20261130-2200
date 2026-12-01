// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. Screens:
// title, play, paused, game over, won.
//
// ?seed=N fixes the isle. ?shot=day|build|night|dawn (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { createWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
world.state.__world = world;
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* storage can be off */ }
}

function runShot(name) {
  const scene = stageShot(name, world);
  if (!scene) { window.__shotReady = true; return; }
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, 1.2);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0; let last = performance.now(); let time = 0;

  function playSound(ev) {
    if (ev === 'pickup') audio.pickup();
    else if (ev === 'build') audio.build();
    else if (ev === 'hurt') audio.hurt();
    else if (ev === 'wolfDie') audio.wolfDie();
    else if (ev === 'growl') audio.growl();
    else if (ev === 'dawn') audio.dawn();
    else if (ev === 'dusk') audio.dusk();
  }

  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000); last = now; time += elapsed;
    if (input.takeAction('mute')) { const m = audio.toggleMute(); world.say(m ? 'Sound off.' : 'Sound on.'); }
    if (screen === SCREEN_TITLE) {
      if (input.takeAction(ACTION_CONFIRM) || input.takeClick()) { audio.unlock(); screen = SCREEN_PLAY; world.say('Day 1 — gather wood, stone & berries before dark!'); }
    } else if (screen === SCREEN_PLAY) {
      if (input.takeAction(ACTION_PAUSE)) screen = SCREEN_PAUSED;
      else {
        accumulator += elapsed;
        while (accumulator >= STEP) {
          const events = world.step(STEP, input); accumulator -= STEP;
          for (const e of events) playSound(e);
        }
        if (world.state.over) { screen = SCREEN_OVER; audio.lose(); best = Math.max(best, world.state.day - 1); saveBest(best); }
        if (world.state.won) { screen = SCREEN_WON; audio.win(); best = Math.max(best, 3); saveBest(best); }
      }
    } else if (screen === SCREEN_PAUSED) {
      if (input.takeAction(ACTION_PAUSE) || input.takeAction(ACTION_CONFIRM)) screen = SCREEN_PLAY;
    } else if (screen === SCREEN_OVER || screen === SCREEN_WON) {
      if (input.takeAction(ACTION_CONFIRM) || (window.event && false)) screen = SCREEN_TITLE;
      const restart = input.takeAction('r') || input.takeAction('R');
      if (restart || input.takeClick()) { location.reload(); }
    }
    // 'r' key is not in KEY_ACTIONS; check held keys via a direct listener instead (see below).
    renderer.draw(world.state, screen, best, time);
    status.textContent = screen === SCREEN_PLAY
      ? `Day ${world.state.day}, health ${Math.round(world.state.health)}, hunger ${Math.round(world.state.hunger)}.`
      : screen;
    requestAnimationFrame(frame);
  }
  // Restart on R from end screens, handled by keydown here (input maps only named actions).
  window.addEventListener('keydown', (e) => {
    if ((e.key === 'r' || e.key === 'R') && (screen === SCREEN_OVER || screen === SCREEN_WON)) location.reload();
    if (e.key === 'Enter' && (screen === SCREEN_OVER || screen === SCREEN_WON)) location.reload();
  });
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

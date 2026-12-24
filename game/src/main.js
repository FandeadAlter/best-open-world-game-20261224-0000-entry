// Tidebound game loop: walking, sailing, the festival quest chain, input and shot presets.
import { WORLD, QUESTS, PEOPLE, SHELLS, onLand, islandAt } from './world.js';
import { drawScene, drawHud, drawMinimap, drawTitle, drawWin, questTarget } from './render.js';
import { wakeAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let W = 1280, H = 480;
function resize() {
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = W; canvas.height = H;
}
window.addEventListener('resize', resize); resize();

const state = {
  mode: 'title',               // title | play | win
  t: 0, day: 0.38,             // day: 0.5 noon-ish cycle, 0.75 dusk, 1.0 midnight
  player: { x: 540, y: 1800, face: 1 },
  boat: { x: 925, y: 1905, a: -0.5 },
  sailing: false, moving: false,
  questIdx: 0, shells: new Set(), shellCount: 0,
  people: PEOPLE.map(p => ({ ...p, ax: p.x, ay: p.y })),
  prompt: '', dialog: '', dialogUntil: 0, toast: '', toastUntil: 0,
  showMap: false, camX: 0, camY: 0,
};
const keys = new Set();
let mouse = { x: W / 2, y: H / 2, down: false };

function say(text, secs = 6) { state.dialog = text; state.dialogUntil = state.t + secs; }
function toast(text) { state.toast = text; state.toastUntil = state.t + 3.2; }

function advanceQuest() {
  const q = QUESTS[state.questIdx];
  state.questIdx++;
  say(q.say, 7);
  if (state.questIdx >= QUESTS.length) { state.mode = 'win'; sfx.win(); }
  else { toast(`✓ Task done — next: ${QUESTS[state.questIdx].title}`); sfx.deliver(); }
}

function nearestLand(x, y) {
  for (let d = 40; d <= 220; d += 20)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, lx = x + Math.cos(a) * d, ly = y + Math.sin(a) * d;
      if (onLand(lx, ly)) return { x: lx, y: ly };
    }
  return null;
}

function interact() {
  wakeAudio();
  if (state.mode === 'title') { state.mode = 'play'; say('Mara waves from the harbor: "Take my parcel, then sail north to the lighthouse!"'); return; }
  if (state.mode === 'win') { state.mode = 'play'; toast('Free roam — collect all 36 shells!'); return; }
  if (state.sailing) {
    const land = nearestLand(state.boat.x, state.boat.y);
    if (land) {
      state.sailing = false;
      state.player.x = land.x; state.player.y = land.y;
      toast(`Ashore on ${islandAt(land.x, land.y)?.name ?? 'the island'}`); sfx.splash();
    } else toast('Sail closer to a shore to step ashore');
    return;
  }
  const q = questTarget(state);
  if (state.questIdx < QUESTS.length && Math.hypot(q.x - state.player.x, q.y - state.player.y) < 110) {
    advanceQuest(); return;
  }
  if (Math.hypot(state.boat.x - state.player.x, state.boat.y - state.player.y) < 170) {
    state.sailing = true;
    state.player.x = state.boat.x; state.player.y = state.boat.y;
    toast('Aboard! WASD to sail, E near a shore to land'); sfx.splash();
  }
}

window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  keys.add(e.code); wakeAudio();
  if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') interact();
  if (e.code === 'KeyM') state.showMap = !state.showMap;
  if (e.code === 'KeyR' && state.mode === 'play') location.search = '';
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
canvas.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
canvas.addEventListener('mousedown', (e) => {
  mouse.down = true; mouse.x = e.clientX; mouse.y = e.clientY; wakeAudio();
  const q = questTarget(state);
  const nearTask = state.questIdx < QUESTS.length && Math.hypot(q.x - state.player.x, q.y - state.player.y) < 130;
  const nearBoat = Math.hypot(state.boat.x - state.player.x, state.boat.y - state.player.y) < 190;
  if (state.mode !== 'play' || nearTask || nearBoat || state.sailing) interact();
});
window.addEventListener('mouseup', () => { mouse.down = false; });

function step(dt) {
  state.t += dt;
  state.day = (state.day + dt / 260) % 1;               // a full day in about 4 minutes
  for (const p of state.people) {                        // gentle village wandering
    p.x = p.ax + Math.sin(state.t * 0.24 + p.ax) * 46;
    p.y = p.ay + Math.cos(state.t * 0.19 + p.ay) * 30;
    if (!onLand(p.x, p.y)) { p.x = p.ax; p.y = p.ay; }
  }
  if (state.mode !== 'play') { state.moving = false; return; }

  let dx = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  let dy = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
  if (mouse.down && dx === 0 && dy === 0) {              // hold mouse: steer toward pointer
    const wx = state.camX + mouse.x, wy = state.camY + mouse.y;
    const d = Math.hypot(wx - state.player.x, wy - state.player.y);
    if (d > 26) { dx = (wx - state.player.x) / d; dy = (wy - state.player.y) / d; }
  }
  const len = Math.hypot(dx, dy);
  state.moving = len > 0;
  if (len > 0) {
    dx /= len; dy /= len;
    const hurry = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 1.55 : 1;
    const speed = (state.sailing ? 335 : 238) * hurry;
    const actor = state.sailing ? state.boat : state.player;
    const tryMove = (nx, ny) => state.sailing
      ? !islandAt(nx, ny, -58) && nx > 40 && ny > 40 && nx < WORLD.w - 40 && ny < WORLD.h - 40
      : onLand(nx, ny);
    if (tryMove(actor.x + dx * speed * dt, actor.y)) actor.x += dx * speed * dt;
    if (tryMove(actor.x, actor.y + dy * speed * dt)) actor.y += dy * speed * dt;
    if (state.sailing) {
      state.boat.a = Math.atan2(dy, dx);
      state.player.x = state.boat.x; state.player.y = state.boat.y;
    } else if (dx !== 0) state.player.face = dx > 0 ? 1 : -1;
  }
  // shells along the shore
  SHELLS.forEach((sh, i) => {
    if (!state.shells.has(i) && Math.hypot(sh.x - state.player.x, sh.y - state.player.y) < 46) {
      state.shells.add(i); state.shellCount++;
      toast(`Shell ${state.shellCount} / ${SHELLS.length}`); sfx.shell();
    }
  });
  // context prompt
  const q = questTarget(state);
  if (state.sailing) state.prompt = nearestLand(state.boat.x, state.boat.y) ? 'E — step ashore' : '';
  else if (state.questIdx < QUESTS.length && Math.hypot(q.x - state.player.x, q.y - state.player.y) < 110)
    state.prompt = `E — ${q.verb} ★`;
  else if (Math.hypot(state.boat.x - state.player.x, state.boat.y - state.player.y) < 170)
    state.prompt = 'E — board your boat';
  else state.prompt = '';
}

// Deterministic screenshot presets: ?shot=cover|sail|market|map|win
function applyShot(name) {
  const S = state;
  if (name === 'cover') {
    S.mode = 'title'; S.day = 0.5; S.t = 12.4; S.questIdx = 1;
    S.player = { x: 640, y: 1890, face: 1 }; S.boat = { x: 925, y: 1905, a: -0.45 }; S.sailing = false;
    S.shellCount = 3; S.shells = new Set([0, 1, 2]);
  } else if (name === 'sail') {
    S.mode = 'play'; S.day = 0.25; S.t = 30.2; S.questIdx = 2; S.sailing = true;
    S.boat = { x: 1985, y: 1335, a: 0.32 }; S.player = { x: 1985, y: 1335, face: 1 };
    S.shellCount = 7; S.shells = new Set([0, 1, 2, 3, 4, 5, 6]);
    say('Lio: "Moon-spice for Chef Suki at the Night Market — follow the golden route!"', 999);
  } else if (name === 'market') {
    S.mode = 'play'; S.day = 0.78; S.t = 48.6; S.questIdx = 3; S.sailing = false;
    S.player = { x: 2370, y: 1485, face: 1 }; S.boat = { x: 2010, y: 1520, a: 0.1 };
    S.shellCount = 12; S.shells = new Set(Array.from({ length: 12 }, (_, i) => i));
    say('Suki: "Carry this shrine candle to the Tide Shrine and light it under the stars."', 999);
  } else if (name === 'map') {
    S.mode = 'play'; S.day = 0.3; S.t = 66.1; S.questIdx = 4; S.sailing = true; S.showMap = true;
    S.boat = { x: 1620, y: 1520, a: 2.2 }; S.player = { x: 1620, y: 1520, face: -1 };
    S.shellCount = 18; S.shells = new Set(Array.from({ length: 18 }, (_, i) => i));
  } else if (name === 'win') {
    S.mode = 'win'; S.day = 0.55; S.t = 90; S.questIdx = QUESTS.length;
    S.player = { x: 520, y: 1740, face: 1 }; S.shellCount = 24;
  } else return false;
  snapCamera();
  if (name === 'cover') { state.camX = Math.max(0, state.player.x - 430); state.camY = Math.max(0, state.player.y - 355); }
  return true;
}
function snapCamera() {
  state.camX = Math.max(0, Math.min(WORLD.w - W, state.player.x - W / 2));
  state.camY = Math.max(0, Math.min(WORLD.h - H, state.player.y - H / 2));
}

const shot = new URLSearchParams(location.search).get('shot');
const frozen = shot ? applyShot(shot) : false;
if (!frozen) snapCamera();
window.__tidebound = state;   // playtest hook

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!frozen) step(dt); else { state.t += dt * 0.35; }  // shots: gentle life, fixed scene
  if (!frozen) {
    const tx = Math.max(0, Math.min(WORLD.w - W, state.player.x - W / 2));
    const ty = Math.max(0, Math.min(WORLD.h - H, state.player.y - H / 2));
    state.camX += (tx - state.camX) * Math.min(1, dt * 5);
    state.camY += (ty - state.camY) * Math.min(1, dt * 5);
  }
  const cam = { x: state.camX, y: state.camY, w: W, h: H };
  drawScene(ctx, cam, state);
  if (state.showMap) {
    ctx.fillStyle = 'rgba(6,24,38,.45)'; ctx.fillRect(0, 0, W, H);
    drawMinimap(ctx, cam, state, W / 2 - 400, 74, 800, Math.min(330, H - 150), true);
  } else {
    drawMinimap(ctx, cam, state, W - 286, 46, 272, 204, false);
  }
  drawHud(ctx, cam, state, state.showMap);
  if (state.mode === 'title') drawTitle(ctx, cam, state);
  if (state.mode === 'win') drawWin(ctx, cam, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

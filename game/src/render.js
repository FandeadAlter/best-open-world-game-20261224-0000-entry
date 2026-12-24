// Tidebound renderer: sea, islands, landmark art, people, boat, HUD and maps.
// Everything is drawn with canvas paths — no images, no fonts, no network.
import { WORLD, ISLANDS, LANDMARKS, QUESTS, TREES, ROCKS, SHELLS, HOUSES, STALLS, LANTERNS, DOCKS, islandAt } from './world.js';

const TAU = Math.PI * 2;
export const questTarget = (s) => QUESTS[Math.min(s.questIdx, QUESTS.length - 1)];

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function pill(c, x, y, text, fg = '#fff8e7', bg = 'rgba(16,42,52,.82)', size = 15) {
  c.font = `700 ${size}px system-ui, sans-serif`;
  const w = c.measureText(text).width + 22;
  rr(c, x - w / 2, y - size - 7, w, size + 14, 11); c.fillStyle = bg; c.fill();
  c.strokeStyle = 'rgba(255,214,140,.75)'; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, x, y - size / 2 + 1);
}
function ellipse(c, x, y, rx, ry, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = fill; c.fill();
}

function drawSea(c, cam, s) {
  const g = c.createLinearGradient(0, 0, 0, cam.h);
  g.addColorStop(0, '#0e6e8c'); g.addColorStop(0.55, '#0a5d7d'); g.addColorStop(1, '#084a6b');
  c.fillStyle = g; c.fillRect(0, 0, cam.w, cam.h);
  c.strokeStyle = 'rgba(190,240,255,.34)'; c.lineWidth = 2; c.lineCap = 'round';
  const step = 92, ox = -((cam.x % step) + step) % step, oy = -((cam.y % step) + step) % step;
  for (let x = ox; x < cam.w + step; x += step) for (let y = oy; y < cam.h + step; y += step) {
    const wx = x + cam.x, wy = y + cam.y;
    if (islandAt(wx, wy, 60)) continue;
    const ph = Math.sin(s.t * 1.4 + wx * 0.02 + wy * 0.013) * 5;
    c.beginPath(); c.arc(x + ph, y, 17, Math.PI * 1.12, Math.PI * 1.72); c.stroke();
    c.beginPath(); c.arc(x + 34 - ph, y + 38, 12, Math.PI * 1.1, Math.PI * 1.7); c.stroke();
  }
}

function drawIsland(c, isle, cam, s) {
  const x = isle.x - cam.x, y = isle.y - cam.y;
  if (x + isle.rx + 130 < 0 || x - isle.rx - 130 > cam.w || y + isle.ry + 130 < 0 || y - isle.ry - 130 > cam.h) return;
  ellipse(c, x, y + 10, isle.rx + 96, isle.ry + 76, 'rgba(64,196,190,.42)');       // shallows
  ellipse(c, x, y + 6, isle.rx + 44, isle.ry + 34, 'rgba(120,224,205,.5)');
  ellipse(c, x, y, isle.rx + 16, isle.ry + 13, '#f2d492');                        // sand rim
  const g = c.createRadialGradient(x - isle.rx * 0.3, y - isle.ry * 0.4, 40, x, y, isle.rx);
  g.addColorStop(0, '#8fce6e'); g.addColorStop(0.7, isle.hue); g.addColorStop(1, '#3e7d52');
  ellipse(c, x, y, isle.rx, isle.ry, g);
  c.save(); c.beginPath(); c.ellipse(x, y, isle.rx, isle.ry, 0, 0, TAU); c.clip();
  c.fillStyle = 'rgba(255,255,255,.10)';
  for (let i = 0; i < 7; i++) ellipse(c, x + Math.sin(i * 2.4 + isle.x) * isle.rx * 0.62,
    y + Math.cos(i * 1.9 + isle.y) * isle.ry * 0.58, 90, 34, 'rgba(255,255,255,.10)');
  c.restore();
}

function drawTree(c, x, y, r, palm) {
  c.fillStyle = 'rgba(0,0,0,.18)'; ellipse(c, x + 5, y + 7, 17, 6, 'rgba(0,0,0,.18)');
  c.strokeStyle = '#7a4a24'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y + 8); c.lineTo(x + (palm ? 7 : 0), y - 14); c.stroke();
  if (palm) {
    c.strokeStyle = '#2e9e5b'; c.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI * 0.92 + i * 0.36;
      c.beginPath(); c.moveTo(x + 7, y - 14);
      c.quadraticCurveTo(x + 7 + Math.cos(a) * 24, y - 14 + Math.sin(a) * 20 - 8,
        x + 7 + Math.cos(a) * 36, y - 14 + Math.sin(a) * 26 + 8); c.stroke();
    }
  } else {
    const cols = ['#2e7d4f', '#3da35d', '#57b96a'];
    for (let i = 0; i < 3; i++) ellipse(c, x + (i - 1) * 12, y - 22 - (i === 1 ? 9 : 0), 17 + r * 6, 15 + r * 5, cols[i]);
    ellipse(c, x - 6, y - 34, 7, 5, 'rgba(255,255,255,.28)');
  }
}

function drawHouse(c, h, cam) {
  const x = h.x - cam.x, y = h.y - cam.y;
  c.fillStyle = 'rgba(0,0,0,.2)'; rr(c, x - 34, y + 16, 76, 14, 7); c.fill();
  c.fillStyle = h.c; rr(c, x - 36, y - 22, 72, 44, 5); c.fill();
  c.fillStyle = h.roof; c.beginPath();
  c.moveTo(x - 45, y - 20); c.lineTo(x, y - 54); c.lineTo(x + 45, y - 20); c.closePath(); c.fill();
  c.fillStyle = '#6b4226'; rr(c, x - 9, y - 2, 18, 24, 4); c.fill();
  c.fillStyle = '#ffd97a'; rr(c, x - 28, y - 10, 13, 13, 2); c.fill(); rr(c, x + 16, y - 10, 13, 13, 2); c.fill();
}

function drawStall(c, st, cam, s) {
  const x = st.x - cam.x, y = st.y - cam.y;
  c.fillStyle = 'rgba(0,0,0,.22)'; rr(c, x - 42, y + 18, 90, 13, 6); c.fill();
  c.fillStyle = '#7a4a24'; rr(c, x - 38, y - 4, 76, 28, 4); c.fill();
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff3d6' : st.c; c.fillRect(x - 46 + i * 15.4, y - 34, 15.4, 22); }
  c.fillStyle = st.c; c.beginPath(); c.moveTo(x - 50, y - 12); c.lineTo(x, y - 48); c.lineTo(x + 50, y - 12); c.closePath();
  c.globalAlpha = 0.28; c.fill(); c.globalAlpha = 1;
  const goods = ['#ff8c42', '#ffd166', '#ef476f', '#06d6a0', '#f2c14e'];
  goods.forEach((col, i) => ellipse(c, x - 26 + i * 13, y + 4 + Math.sin(s.t * 2 + i) * 1.5, 6, 5, col));
}

function glow(c, x, y, r, color = '255,190,90') {
  const g = c.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, `rgba(${color},.85)`); g.addColorStop(1, `rgba(${color},0)`);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}

function drawLandmarkArt(c, cam, s) {
  const P = (x, y) => [x - cam.x, y - cam.y];
  // Coral Lighthouse + rotating beam
  let [x, y] = P(560, 470);
  const beamA = s.t * 0.45;
  const bg = c.createLinearGradient(x, y - 105, x + Math.cos(beamA) * 430, y - 105 + Math.sin(beamA) * 430);
  bg.addColorStop(0, 'rgba(255,236,170,.55)'); bg.addColorStop(1, 'rgba(255,236,170,0)');
  c.fillStyle = bg; c.beginPath(); c.moveTo(x, y - 105);
  c.lineTo(x + Math.cos(beamA - 0.09) * 430, y - 105 + Math.sin(beamA - 0.09) * 430);
  c.lineTo(x + Math.cos(beamA + 0.09) * 430, y - 105 + Math.sin(beamA + 0.09) * 430); c.closePath(); c.fill();
  for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#fff3d6' : '#e4572e'; const w = 46 - i * 5; c.fillRect(x - w / 2, y - i * 24, w, 24); }
  c.fillStyle = '#173f4d'; c.fillRect(x - 17, y - 138, 34, 20);
  glow(c, x, y - 128, 54); ellipse(c, x, y - 128, 10, 10, '#ffe9a8');
  c.fillStyle = '#c75146'; c.beginPath(); c.moveTo(x - 24, y - 138); c.lineTo(x, y - 164); c.lineTo(x + 24, y - 138); c.closePath(); c.fill();

  // Ember Volcano
  [x, y] = P(2620, 430);
  c.fillStyle = '#6d5a52'; c.beginPath(); c.moveTo(x - 250, y + 150); c.lineTo(x - 52, y - 150);
  c.lineTo(x + 58, y - 150); c.lineTo(x + 260, y + 150); c.closePath(); c.fill();
  c.fillStyle = '#57463f'; c.beginPath(); c.moveTo(x, y - 150); c.lineTo(x + 58, y - 150); c.lineTo(x + 260, y + 150); c.lineTo(x + 40, y + 150); c.closePath(); c.fill();
  ellipse(c, x + 3, y - 150, 58, 17, '#ff7b33'); ellipse(c, x + 3, y - 152, 36, 10, '#ffd166');
  glow(c, x, y - 150, 110, '255,110,50');
  c.strokeStyle = '#ff8c42'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 18, y - 138); c.quadraticCurveTo(x - 60, y - 30, x - 96, y + 110); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 4; i++) ellipse(c, x + 18 + i * 26 + Math.sin(s.t + i) * 6, y - 186 - i * 20, 24 + i * 7, 13 + i * 3, 'rgba(255,255,255,.72)');

  // Tide Shrine gate
  [x, y] = P(1560, 980);
  c.fillStyle = '#c75146';
  c.fillRect(x - 72, y - 78, 15, 104); c.fillRect(x + 57, y - 78, 15, 104);
  rr(c, x - 102, y - 104, 204, 17, 8); c.fill(); rr(c, x - 82, y - 66, 164, 12, 6); c.fill();
  glow(c, x, y - 18, 64); ellipse(c, x, y - 18, 13, 17, '#ffd97a');
  c.strokeStyle = '#8a5a2b'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 54); c.lineTo(x, y - 36); c.stroke();

  // Windmill
  [x, y] = P(1350, 1970);
  c.fillStyle = '#f4e3c1'; c.beginPath(); c.moveTo(x - 34, y + 52); c.lineTo(x - 17, y - 62); c.lineTo(x + 17, y - 62); c.lineTo(x + 34, y + 52); c.closePath(); c.fill();
  c.fillStyle = '#8a5a2b'; c.beginPath(); c.moveTo(x - 26, y - 60); c.lineTo(x, y - 92); c.lineTo(x + 26, y - 60); c.closePath(); c.fill();
  c.save(); c.translate(x, y - 58); c.rotate(s.t * 0.7);
  for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.fillStyle = '#fff3d6'; rr(c, -7, -96, 24, 88, 7); c.fill(); c.strokeStyle = '#8a5a2b'; c.lineWidth = 2; c.stroke(); }
  c.restore(); ellipse(c, x, y - 58, 9, 9, '#6b4226');

  // Harbor beacon (final lantern hangs here)
  [x, y] = P(480, 1610);
  c.strokeStyle = '#5d3a1a'; c.lineWidth = 9; c.beginPath(); c.moveTo(x, y + 44); c.lineTo(x, y - 74); c.stroke();
  c.lineWidth = 6; c.beginPath(); c.moveTo(x - 44, y - 62); c.lineTo(x + 44, y - 62); c.stroke();
  glow(c, x, y - 40, s.questIdx >= 6 ? 130 : 62);
  ellipse(c, x, y - 40, 17, 21, s.questIdx >= 6 ? '#ffe9a8' : '#ffb45e');
  c.strokeStyle = '#c75146'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y - 40, 17, 21, 0, 0, TAU); c.stroke();
}

function drawPerson(c, x, y, color, name, bob = 0, face = 1, carry = false) {
  const yy = y + Math.sin(bob) * 2.2;
  ellipse(c, x, y + 20, 17, 6, 'rgba(0,0,0,.28)');
  c.fillStyle = color; c.beginPath();
  c.moveTo(x - 14, yy + 19); c.quadraticCurveTo(x - 13, yy - 12, x, yy - 14);
  c.quadraticCurveTo(x + 13, yy - 12, x + 14, yy + 19); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(x - 14, yy + 11, 28, 5);
  ellipse(c, x, yy - 24, 11, 12, '#f2c49b');                       // head
  c.fillStyle = '#173f4d'; c.beginPath(); c.arc(x, yy - 28, 12, Math.PI, TAU); c.fill(); // hat brim top
  c.fillRect(x - 16, yy - 30, 32, 5);
  c.fillStyle = '#ff8c42'; rr(c, x - 11, yy - 15, 22, 7, 3); c.fill(); // scarf
  c.fillStyle = '#173f4d';
  ellipse(c, x + face * 4 - 4, yy - 23, 1.8, 2.4, '#173f4d'); ellipse(c, x + face * 4 + 4, yy - 23, 1.8, 2.4, '#173f4d');
  if (carry) { c.fillStyle = '#c98a4b'; rr(c, x - 13, yy - 8, 26, 20, 4); c.fill(); c.strokeStyle = '#7a4a24'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.moveTo(x - 13, yy + 2); c.lineTo(x + 13, yy + 2); c.stroke(); }
  if (name) pill(c, x, yy - 48, name, '#ffffff', 'rgba(16,42,52,.72)', 13);
}

function drawBoat(c, x, y, a, s, aboard) {
  c.save(); c.translate(x, y); c.rotate(a);
  // wake
  c.strokeStyle = 'rgba(220,250,255,.55)'; c.lineWidth = 3;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-38 - i * 20, 0, 12 + i * 9, -0.7, 0.7); c.stroke(); }
  ellipse(c, 0, 8, 48, 15, 'rgba(0,40,60,.3)');
  c.fillStyle = '#8a5a2b'; c.beginPath();
  c.moveTo(-46, -13); c.quadraticCurveTo(18, -24, 54, 0); c.quadraticCurveTo(18, 24, -46, 13);
  c.quadraticCurveTo(-34, 0, -46, -13); c.fill();
  c.fillStyle = '#c98a4b'; c.beginPath();
  c.moveTo(-38, -9); c.quadraticCurveTo(14, -17, 44, 0); c.quadraticCurveTo(14, 17, -38, 9);
  c.quadraticCurveTo(-28, 0, -38, -9); c.fill();
  c.strokeStyle = '#5d3a1a'; c.lineWidth = 5; c.beginPath(); c.moveTo(-2, 0); c.lineTo(-2, -62); c.stroke();
  c.fillStyle = '#fff3d6'; c.beginPath(); c.moveTo(2, -60); c.quadraticCurveTo(38, -34, 4, -6); c.closePath(); c.fill();
  c.strokeStyle = '#e9c46a'; c.lineWidth = 2; c.stroke();
  ellipse(c, 16, -32, 8, 10, '#ffb45e'); // lantern emblem on sail
  glow(c, -40, -16, 30);
  ellipse(c, -40, -16, 6, 8, '#ffd97a'); // stern lantern
  c.restore();
  if (aboard) drawPerson(c, x - Math.cos(a) * 16, y - Math.sin(a) * 16 - 4, '#12808a', null, s.t * 3, Math.cos(a) >= 0 ? 1 : -1, !!questTarget(s).carry && s.questIdx > 0);
}

export function drawScene(c, cam, s) {
  drawSea(c, cam, s);
  for (const isle of ISLANDS) drawIsland(c, isle, cam, s);
  // docks
  for (const d of DOCKS) {
    const x = d.x - cam.x, y = d.y - cam.y;
    c.save(); c.translate(x, y); c.rotate(d.a);
    c.fillStyle = '#a9743f'; c.fillRect(-8, -14, 118, 28);
    c.strokeStyle = 'rgba(90,55,25,.7)'; c.lineWidth = 2;
    for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(i * 17, -14); c.lineTo(i * 17, 14); c.stroke(); }
    c.restore();
  }
  // shoreline shells
  SHELLS.forEach((sh, i) => {
    if (s.shells.has(i)) return;
    const x = sh.x - cam.x, y = sh.y - cam.y;
    if (x < -30 || y < -30 || x > cam.w + 30 || y > cam.h + 30) return;
    glow(c, x, y, 20, '255,170,200');
    c.fillStyle = '#ffb7c9'; c.beginPath(); c.arc(x, y, 9, Math.PI, TAU); c.fill();
    c.strokeStyle = '#e56b8c'; c.lineWidth = 2;
    for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + k * 4, y - 8); c.stroke(); }
  });
  for (const r of ROCKS) {
    const x = r.x - cam.x, y = r.y - cam.y;
    if (x < -40 || y < -40 || x > cam.w + 40 || y > cam.h + 40) continue;
    ellipse(c, x, y, 13 + r.r * 12, 9 + r.r * 7, '#8d99a6'); ellipse(c, x - 4, y - 4, 8, 5, '#aeb9c4');
  }
  const sortedTrees = TREES.filter(t => t.x > cam.x - 70 && t.x < cam.x + cam.w + 70 && t.y > cam.y - 70 && t.y < cam.y + cam.h + 70)
    .sort((a, b) => a.y - b.y);
  for (const t of sortedTrees) drawTree(c, t.x - cam.x, t.y - cam.y, t.r, islandAt(t.x, t.y)?.kind === 'palm');
  for (const h of HOUSES) drawHouse(c, h, cam);
  for (const st of STALLS) drawStall(c, st, cam, s);
  // market string lights
  c.strokeStyle = 'rgba(255,220,150,.8)'; c.lineWidth = 2;
  for (let i = 0; i < STALLS.length - 1; i++) {
    const a = STALLS[i], b = STALLS[i + 1];
    c.beginPath(); c.moveTo(a.x - cam.x, a.y - cam.y - 46);
    c.quadraticCurveTo((a.x + b.x) / 2 - cam.x, (a.y + b.y) / 2 - cam.y - 16, b.x - cam.x, b.y - cam.y - 46); c.stroke();
    for (let k = 1; k < 6; k++) {
      const u = k / 6, lx = a.x + (b.x - a.x) * u - cam.x, ly = a.y + (b.y - a.y) * u - cam.y - 46 + Math.sin(u * Math.PI) * 24;
      glow(c, lx, ly, 17); ellipse(c, lx, ly, 4.5, 5.5, ['#ffd97a', '#ff9db1', '#8be9d8'][k % 3]);
    }
  }
  drawLandmarkArt(c, cam, s);
  // lantern posts
  for (const l of LANTERNS) {
    const x = l.x - cam.x, y = l.y - cam.y;
    if (x < -50 || y < -50 || x > cam.w + 50 || y > cam.h + 50) continue;
    c.strokeStyle = '#5d3a1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + 10); c.lineTo(x, y - 16); c.stroke();
    glow(c, x, y - 20, 26); ellipse(c, x, y - 20, 5.5, 7, '#ffd97a');
  }
  // quest target beacon + route dots in the world
  if (s.questIdx < QUESTS.length) {
    const q = questTarget(s), tx = q.x - cam.x, ty = q.y - cam.y;
    const px = s.player.x - cam.x, py = s.player.y - cam.y;
    c.save(); c.setLineDash([4, 14]); c.strokeStyle = 'rgba(255,209,102,.9)'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(px, py); c.lineTo(tx, ty); c.stroke(); c.restore();
    const pulse = 30 + Math.sin(s.t * 3.2) * 7;
    c.strokeStyle = '#ffd166'; c.lineWidth = 4;
    c.beginPath(); c.ellipse(tx, ty + 16, pulse, pulse * 0.42, 0, 0, TAU); c.stroke();
    glow(c, tx, ty - 30, 52);
    c.fillStyle = '#ffd166'; c.font = '900 34px system-ui, sans-serif'; c.textAlign = 'center';
    c.fillText('★', tx, ty - 44 + Math.sin(s.t * 3) * 5);
    // off-screen direction arrow
    if (tx < 40 || tx > cam.w - 40 || ty < 40 || ty > cam.h - 40) {
      const a = Math.atan2(ty - cam.h / 2, tx - cam.w / 2);
      const ax = cam.w / 2 + Math.cos(a) * (cam.w / 2 - 90), ay = cam.h / 2 + Math.sin(a) * (cam.h / 2 - 70);
      const dist = Math.round(Math.hypot(q.x - s.player.x, q.y - s.player.y) / 10);
      c.save(); c.translate(ax, ay); c.rotate(a);
      c.fillStyle = '#ffd166'; c.beginPath(); c.moveTo(26, 0); c.lineTo(-14, -15); c.lineTo(-6, 0); c.lineTo(-14, 15); c.closePath(); c.fill();
      c.restore();
      pill(c, ax, ay + 34, `${dist} m`, '#173f4d', 'rgba(255,209,102,.95)', 14);
    }
  }
  // people + player + boat, y-sorted roughly
  for (const p of s.people) drawPerson(c, p.x - cam.x, p.y - cam.y, p.color, p.name, s.t * 2 + p.x, 1, false);
  drawBoat(c, s.boat.x - cam.x, s.boat.y - cam.y, s.boat.a, s, s.sailing);
  if (!s.sailing) drawPerson(c, s.player.x - cam.x, s.player.y - cam.y, '#12808a', 'You',
    s.moving ? s.t * 11 : s.t * 2, s.player.face, s.questIdx > 0 && s.questIdx < QUESTS.length && !!questTarget(s).carry);
  // landmark nameplates
  for (const lm of LANDMARKS) {
    const x = lm.x - cam.x, y = lm.y - cam.y;
    if (x < -140 || x > cam.w + 140 || y < -60 || y > cam.h + 60) continue;
    pill(c, x, y - 128, `${lm.icon} ${lm.name}`, '#fff8e7', 'rgba(16,42,52,.78)', 16);
  }
  // day tint + fireflies
  const dark = Math.max(0, -Math.sin(s.day * TAU)) ** 1.3;          // day .25 noon, .5 dusk, .75 midnight
  const dusk = Math.max(0, 1 - Math.abs(Math.sin(s.day * TAU)) * 2.2);
  if (dusk > 0) { c.fillStyle = `rgba(255,122,60,${dusk * 0.16})`; c.fillRect(0, 0, cam.w, cam.h); }
  if (dark > 0.02) { c.fillStyle = `rgba(8,14,54,${dark * 0.42})`; c.fillRect(0, 0, cam.w, cam.h); }
  if (dark > 0.25) for (let i = 0; i < 46; i++) {
    const fx = ((i * 197.3 + Math.sin(s.t * 0.7 + i) * 26) % cam.w + cam.w) % cam.w;
    const fy = ((i * 131.7 + Math.cos(s.t * 0.9 + i * 2) * 18) % cam.h + cam.h) % cam.h;
    glow(c, fx, fy, 11, '190,255,170'); ellipse(c, fx, fy, 2.2, 2.2, '#eaffb0');
  }
}

export function drawMinimap(c, cam, s, x, y, w, h, big = false) {
  rr(c, x - 6, y - 30, w + 12, h + 42, 14); c.fillStyle = 'rgba(10,34,46,.88)'; c.fill();
  c.strokeStyle = 'rgba(255,214,140,.8)'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#ffe9a8'; c.font = `800 ${big ? 19 : 15}px system-ui, sans-serif`;
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(big ? 'ARCHIPELAGO MAP — follow the golden route' : 'MAP · golden route', x + 2, y - 15);
  const sx = w / WORLD.w, sy = h / WORLD.h;
  const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, '#11708f'); g.addColorStop(1, '#0a4a6b');
  rr(c, x, y, w, h, 9); c.fillStyle = g; c.fill();
  c.save(); rr(c, x, y, w, h, 9); c.clip();
  for (const isle of ISLANDS) {
    ellipse(c, x + isle.x * sx, y + isle.y * sy, isle.rx * sx + 3, isle.ry * sy + 3, '#f2d492');
    ellipse(c, x + isle.x * sx, y + isle.y * sy, isle.rx * sx, isle.ry * sy, isle.kind === 'ember' ? '#8a7a5c' : '#57a773');
  }
  if (s.questIdx < QUESTS.length) {
    const q = questTarget(s);
    c.save(); c.setLineDash([7, 6]); c.strokeStyle = '#ffd166'; c.lineWidth = big ? 4 : 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x + s.player.x * sx, y + s.player.y * sy);
    c.quadraticCurveTo(x + (s.player.x + q.x) / 2 * sx, y + (s.player.y + q.y) / 2 * sy - h * 0.08,
      x + q.x * sx, y + q.y * sy); c.stroke(); c.restore();
    glow(c, x + q.x * sx, y + q.y * sy, big ? 30 : 20);
    c.fillStyle = '#ffd166'; c.font = `900 ${big ? 28 : 20}px system-ui, sans-serif`; c.textAlign = 'center';
    c.fillText('★', x + q.x * sx, y + q.y * sy + 2);
  }
  for (const lm of LANDMARKS) {
    ellipse(c, x + lm.x * sx, y + lm.y * sy, big ? 5 : 3.5, big ? 5 : 3.5, '#fff3d6');
    if (big) {
      c.font = '700 15px system-ui, sans-serif'; c.textAlign = 'center';
      c.fillStyle = 'rgba(10,34,46,.75)';
      const label = `${lm.icon} ${lm.name}`, tw = c.measureText(label).width + 12;
      rr(c, x + lm.x * sx - tw / 2, y + lm.y * sy - 30, tw, 21, 8); c.fill();
      c.fillStyle = '#fff8e7'; c.fillText(label, x + lm.x * sx, y + lm.y * sy - 19);
    }
  }
  // boat + player markers
  ellipse(c, x + s.boat.x * sx, y + s.boat.y * sy, big ? 6 : 4.5, big ? 6 : 4.5, '#ffb45e');
  c.strokeStyle = '#173f4d'; c.lineWidth = 2; c.beginPath(); c.arc(x + s.boat.x * sx, y + s.boat.y * sy, big ? 6 : 4.5, 0, TAU); c.stroke();
  const px = x + s.player.x * sx, py = y + s.player.y * sy;
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(px, py, big ? 9 : 7, 0, TAU); c.fill();
  c.fillStyle = '#e4572e'; c.beginPath(); c.arc(px, py, big ? 5.5 : 4.2, 0, TAU); c.fill();
  if (big) pill(c, px, py - 16, 'YOU', '#173f4d', 'rgba(255,255,255,.95)', 13);
  c.restore();
}

export function drawHud(c, cam, s, compact = false) {
  const q = questTarget(s), done = s.questIdx >= QUESTS.length;
  if (compact) { /* full map owns the screen; only the controls bar below */ }
  else {
  // quest panel
  rr(c, 14, 14, 392, 118, 14); c.fillStyle = 'rgba(10,34,46,.88)'; c.fill();
  c.strokeStyle = 'rgba(255,214,140,.85)'; c.lineWidth = 2; c.stroke();
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = '#ffd166'; c.font = '900 16px system-ui, sans-serif';
  c.fillText(done ? '★ FESTIVAL COMPLETE — free roam!' : `★ TASK ${s.questIdx + 1} / ${QUESTS.length} · ${q.title}`, 30, 38);
  c.fillStyle = '#ffffff'; c.font = '700 19px system-ui, sans-serif';
  c.fillText(done ? 'Sail anywhere. Collect every shell!' : q.verb, 30, 68);
  const dist = Math.round(Math.hypot(q.x - s.player.x, q.y - s.player.y) / 10);
  const phase = s.day < 0.08 ? 'Dawn' : s.day < 0.2 ? 'Morning' : s.day < 0.38 ? 'Midday' : s.day < 0.58 ? 'Dusk' : s.day < 0.92 ? 'Night' : 'Dawn';
  c.fillStyle = '#bfe9ff'; c.font = '600 15px system-ui, sans-serif';
  c.fillText(`${s.sailing ? 'Sailing' : 'On foot'} · ${done ? '' : `${dist} m to ★ · `}${s.shellCount}/${SHELLS.length} shells · ${phase}`, 30, 98);
  if (!done && q.carry && s.questIdx > 0) pill(c, 112, 150, `carrying: ${q.carry}`, '#173f4d', 'rgba(255,209,102,.95)', 13);
  // place banner
  const here = islandAt(s.player.x, s.player.y, 30);
  if (!here) pill(c, cam.w / 2, 40, 'Open Sea — sail to the ★', '#fff8e7', 'rgba(10,34,46,.8)', 16);
  }
  // controls bar
  rr(c, 14, cam.h - 46, cam.w - 28, 34, 10); c.fillStyle = 'rgba(10,34,46,.82)'; c.fill();
  c.fillStyle = '#e8f6ff'; c.font = '600 15px system-ui, sans-serif'; c.textAlign = 'center';
  c.fillText('WASD / arrows move · hold mouse to steer · E board boat / talk / deliver · Shift hurry · M map · click ★ people to interact', cam.w / 2, cam.h - 28);
  if (s.prompt) pill(c, cam.w / 2, cam.h - 78, s.prompt, '#173f4d', 'rgba(255,209,102,.97)', 17);
  if (s.dialog && s.t < s.dialogUntil) {
    rr(c, cam.w / 2 - 430, cam.h - 150, 860, 52, 13); c.fillStyle = 'rgba(255,248,231,.96)'; c.fill();
    c.strokeStyle = '#e9c46a'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#173f4d'; c.font = '600 17px system-ui, sans-serif'; c.textAlign = 'center';
    c.fillText(s.dialog, cam.w / 2, cam.h - 123);
  }
  if (s.toast && s.t < s.toastUntil) pill(c, cam.w / 2, 86, s.toast, '#173f4d', 'rgba(140,240,200,.96)', 17);
}

export function drawTitle(c, cam, s) {
  const g = c.createLinearGradient(0, 0, 0, cam.h);
  g.addColorStop(0, 'rgba(8,30,52,.22)'); g.addColorStop(1, 'rgba(8,30,52,.48)');
  c.fillStyle = g; c.fillRect(0, 0, cam.w, cam.h);
  c.textAlign = 'center';
  c.fillStyle = '#ffd166'; c.font = '900 62px Georgia, serif';
  c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 14; c.shadowOffsetY = 4;
  c.fillText('🏮 TIDEBOUND 🏮', cam.w / 2, 158);
  c.shadowBlur = 0; c.shadowOffsetY = 0;
  c.fillStyle = '#ffffff'; c.font = '700 21px system-ui, sans-serif';
  c.fillText('Sail the flooded lantern archipelago, island to island.', cam.w / 2, 192);
  rr(c, cam.w / 2 - 215, 208, 430, 50, 25); c.fillStyle = '#e4572e'; c.fill();
  c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#ffffff'; c.font = '900 23px system-ui, sans-serif';
  c.fillText('▶  CLICK OR PRESS ENTER TO SAIL', cam.w / 2, 234);
  c.font = '600 16px system-ui, sans-serif'; c.fillStyle = '#d9f2ff';
  c.fillText('Walk, board your boat with E, follow the golden route on the map.', cam.w / 2, 282);
}

export function drawWin(c, cam, s) {
  c.fillStyle = 'rgba(8,26,48,.55)'; c.fillRect(0, 0, cam.w, cam.h);
  for (let i = 0; i < 90; i++) {
    const fx = (i * 173.3 + s.t * (30 + (i % 5) * 12)) % cam.w;
    const fy = (i * 97.7 + s.t * 55) % cam.h;
    c.fillStyle = ['#ffd166', '#ef476f', '#06d6a0', '#8be9d8'][i % 4];
    c.save(); c.translate(fx, fy); c.rotate(s.t * 2 + i); c.fillRect(-5, -3, 10, 6); c.restore();
  }
  c.textAlign = 'center';
  c.fillStyle = '#ffd166'; c.font = '900 58px Georgia, serif';
  c.fillText('★ THE TIDE FESTIVAL BEGINS ★', cam.w / 2, 150);
  c.fillStyle = '#ffffff'; c.font = '700 23px system-ui, sans-serif';
  c.fillText(`Every lantern lit · ${s.shellCount} shells collected · the whole archipelago is yours to roam`, cam.w / 2, 198);
  rr(c, cam.w / 2 - 230, 228, 460, 50, 25); c.fillStyle = '#12808a'; c.fill();
  c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#fff'; c.font = '900 21px system-ui, sans-serif';
  c.fillText('CLICK TO KEEP EXPLORING (FREE ROAM)', cam.w / 2, 254);
}

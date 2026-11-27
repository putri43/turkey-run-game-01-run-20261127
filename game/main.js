// main.js — Gobble Run: a turkey's great escape. A side-view runner with a
// farmer on its tail: jump fences and ovens, duck under carving knives, hide
// in haystacks, grab corn, and reach 1000 m before the farmer catches up.
// States: title -> playing -> caught | escaped. Keyboard + mouse, offline.

import { ESCAPE_DISTANCE_M, GROUND_Y, TURKEY_X, stageAt, blendedStage } from './stages.js';
import {
  drawSky, drawHills, drawGround, drawTurkey, drawFarmer, drawDog,
  drawFence, drawHaybale, drawPumpkin, drawOven, drawCleaver, drawPot,
  drawCorn, drawHaystackHide, PALETTE,
} from './art.js';
import { createFarmer, updateFarmer, farmerStumble, farmerLoseTrail, farmerCorner, farmerThreat, farmerCaught } from './farmer.js';
import { spawnHazard, collideHazard, markPassed } from './hazards.js';
import { createParticles, burstFeathers, puffDust, fallingLeaf, updateParticles, drawParticles } from './particles.js';
import { createAudio, soundJump, soundPickup, soundGold, soundThud, soundHide, soundClick, soundGobble, soundWin, soundCaught, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = {
  state: 'title', // title | playing | caught | escaped
  time: 0,
  scroll: 0,      // px of world scrolled
  distanceM: 0,
  score: 0,
  cornScore: 0,
  lives: 3,
  best: 0,
  speed: 5.2,
  spawnIn: 500,
  hazards: [],
  particles: createParticles(),
  farmer: createFarmer(),
  audio: createAudio(),
  turkey: { x: TURKEY_X, y: GROUND_Y - 40, vy: 0, airborne: false, ducking: false, runPhase: 0, invincible: 0, hidden: 0 },
  stageId: 'farmyard',
  banner: '',
  bannerTimer: 0,
  leafTimer: 0,
  dustTimer: 0,
  message: '',    // floating "+10" style notes
  messageTimer: 0,
};

try { game.best = parseInt(localStorage.getItem('gobbleBest') || '0', 10) || 0; } catch (e) { game.best = 0; }

function saveBest() {
  if (game.score > game.best) {
    game.best = game.score;
    try { localStorage.setItem('gobbleBest', String(game.best)); } catch (e) { /* offline-safe */ }
  }
}

// ---- state helpers -------------------------------------------------------

function startRun() {
  game.state = 'playing';
  game.scroll = 0; game.distanceM = 0; game.score = 0; game.cornScore = 0; game.lives = 3;
  game.hazards = []; game.particles = createParticles();
  game.farmer = createFarmer();
  game.turkey = { x: TURKEY_X, y: GROUND_Y - 40, vy: 0, airborne: false, ducking: false, runPhase: 0, invincible: 0, hidden: 0 };
  game.stageId = 'farmyard'; game.spawnIn = 420;
  game.banner = 'THE FARMYARD'; game.bannerTimer = 110;
  soundGobble(game.audio);
}

function endRun(escaped) {
  game.state = escaped ? 'escaped' : 'caught';
  saveBest();
  if (escaped) soundWin(game.audio); else soundCaught(game.audio);
}

function showMessage(text) {
  game.message = text; game.messageTimer = 70;
}

// ---- input ---------------------------------------------------------------

const keys = {};
function doJump() {
  if (game.state === 'title' || game.state === 'caught' || game.state === 'escaped') { startRun(); return; }
  const t = game.turkey;
  if (!t.airborne && !t.ducking) { t.vy = -19; t.airborne = true; soundJump(game.audio); }
}
function doDuck(down) {
  const t = game.turkey;
  if (game.state === 'playing' && !t.airborne) t.ducking = down;
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); if (!keys[e.code]) doJump(); }
  if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); doDuck(true); }
  if (e.code === 'KeyM') { const m = toggleMute(game.audio); showMessage(m ? 'SOUND OFF' : 'SOUND ON'); }
  if (e.code === 'KeyR' && (game.state === 'caught' || game.state === 'escaped')) startRun();
  keys[e.code] = true;
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowDown' || e.code === 'KeyS') doDuck(false);
  keys[e.code] = false;
});
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (game.state === 'playing') {
    // tap low on the screen = duck, anywhere else = jump
    if (e.offsetY > 520) doDuck(true); else doJump();
  } else { soundClick(game.audio); startRun(); }
});
canvas.addEventListener('pointerup', () => doDuck(false));

// ---- update --------------------------------------------------------------

function update() {
  game.time += 1;
  const t = game.turkey;

  if (game.state === 'title') {
    if (game.leafTimer-- <= 0) { fallingLeaf(game.particles, 200 + Math.random() * 1080, -10); game.leafTimer = 26; }
    updateParticles(game.particles);
    return;
  }
  if (game.state === 'caught' || game.state === 'escaped') {
    updateParticles(game.particles);
    return;
  }

  // --- playing ---
  const stage = stageAt(game.distanceM);
  game.speed = stage.speed;
  if (stage.id !== game.stageId) {
    game.stageId = stage.id;
    game.banner = stage.name;
    game.bannerTimer = 120;
    farmerCorner(game.farmer);
    showMessage('THE FARMER SPRINTS!');
  }
  if (game.bannerTimer > 0) game.bannerTimer -= 1;
  if (game.messageTimer > 0) game.messageTimer -= 1;

  // scroll + distance + score
  game.scroll += game.speed;
  game.distanceM = game.scroll / 12;
  game.score = Math.floor(game.distanceM) + game.cornScore;
  if (game.distanceM >= ESCAPE_DISTANCE_M) { endRun(true); return; }

  // turkey physics
  t.runPhase += 0.16 + game.speed * 0.012;
  if (t.airborne) {
    t.vy += 0.75;
    t.y += t.vy;
    if (t.y >= GROUND_Y - 40) { t.y = GROUND_Y - 40; t.vy = 0; t.airborne = false; puffDust(game.particles, t.x - 10, GROUND_Y); }
  } else if (Math.floor(game.time) % 9 === 0) {
    puffDust(game.particles, t.x - 24, GROUND_Y);
  }
  if (t.invincible > 0) t.invincible -= 1;
  if (t.hidden > 0) t.hidden -= 1;

  // spawn hazards ahead
  game.spawnIn -= game.speed;
  if (game.spawnIn <= 0) {
    game.hazards.push(spawnHazard(1350, stage, Math.random));
    game.spawnIn = stage.spawnGapMin + Math.random() * (stage.spawnGapMax - stage.spawnGapMin);
  }

  // move + collide hazards
  for (const h of game.hazards) {
    h.x -= game.speed;
    if (h.type === 'knife') h.swing += 0.035;
    const result = collideHazard(h, t);
    if (result === 'hit' && t.invincible <= 0) {
      game.lives -= 1;
      t.invincible = 95;
      burstFeathers(game.particles, t.x, t.y - 20, 16);
      farmerStumble(game.farmer);
      soundThud(game.audio);
      showMessage('OUCH! -1 LIFE');
      if (game.lives <= 0) { endRun(false); return; }
    } else if (result === 'pickup') {
      game.cornScore += h.type === 'goldcorn' ? 50 : 10;
      if (h.type === 'goldcorn') { soundGold(game.audio); showMessage('GOLDEN CORN +50'); }
      else soundPickup(game.audio);
    } else if (result === 'hide') {
      farmerLoseTrail(game.farmer);
      t.hidden = 80;
      game.cornScore += 25;
      soundHide(game.audio);
      showMessage('HIDDEN! +25 SNEAKY');
    }
    markPassed(h, t.x);
  }
  game.hazards = game.hazards.filter(h => h.x > -220 && !(h.passed && h.def.kind === 'pickup'));

  // farmer AI
  updateFarmer(game.farmer, game.speed, 1);
  if (farmerCaught(game.farmer)) { endRun(false); return; }

  // ambient leaves
  if (game.leafTimer-- <= 0) { fallingLeaf(game.particles, 900 + Math.random() * 380, -10); game.leafTimer = 40; }
  updateParticles(game.particles);
}

// ---- drawing --------------------------------------------------------------

function drawHud() {
  // top bar
  ctx.fillStyle = 'rgba(43, 26, 18, 0.55)';
  ctx.fillRect(0, 0, 1280, 64);
  ctx.fillStyle = '#fff3c4';
  ctx.textAlign = 'left';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('SCORE  ' + String(game.score).padStart(5, '0'), 24, 42);
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(stageAt(game.distanceM).name + '  •  ' + Math.floor(game.distanceM) + ' m', 640, 40);
  // escape progress bar
  ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
  ctx.fillRect(470, 48, 340, 8);
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(470, 48, 340 * Math.min(1, game.distanceM / ESCAPE_DISTANCE_M), 8);
  ctx.fillStyle = '#fff3c4';
  ctx.font = '13px sans-serif';
  ctx.fillText('ESCAPE ' + ESCAPE_DISTANCE_M + ' m', 640, 72 - 8);
  // lives (hearts)
  ctx.textAlign = 'right';
  for (let i = 0; i < 3; i++) {
    const hx = 1210 - i * 34, hy = 34;
    ctx.fillStyle = i < game.lives ? '#e63946' : 'rgba(255,243,196,0.3)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 8);
    ctx.bezierCurveTo(hx - 14, hy - 6, hx - 6, hy - 16, hx, hy - 7);
    ctx.bezierCurveTo(hx + 6, hy - 16, hx + 14, hy - 6, hx, hy + 8);
    ctx.fill();
  }
  // farmer proximity meter
  const threat = farmerThreat(game.farmer);
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = threat > 0.75 ? '#ff6b5e' : '#fff3c4';
  ctx.fillText('FARMER', 24, 92);
  ctx.fillStyle = 'rgba(43,26,18,0.5)';
  ctx.fillRect(100, 80, 180, 12);
  ctx.fillStyle = threat > 0.75 ? '#e63946' : '#f28c2e';
  ctx.fillRect(100, 80, 180 * threat, 12);
  if (game.messageTimer > 0) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillStyle = '#fff3c4';
    ctx.fillText(game.message, 640, 130);
  }
  if (game.bannerTimer > 0) {
    ctx.textAlign = 'center';
    ctx.globalAlpha = Math.min(1, game.bannerTimer / 40);
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillStyle = '#fff3c4';
    ctx.strokeStyle = 'rgba(43,26,18,0.7)'; ctx.lineWidth = 8;
    ctx.strokeText(game.banner, 640, 300);
    ctx.fillText(game.banner, 640, 300);
    ctx.globalAlpha = 1;
  }
}

function drawWorld() {
  const stage = blendedStage(game.distanceM);
  drawSky(ctx, stage, game.time);
  drawHills(ctx, stage, game.scroll);
  drawGround(ctx, stage, game.scroll);
  // hazards
  for (const h of game.hazards) {
    if (h.type === 'fence') drawFence(ctx, h.x, GROUND_Y);
    else if (h.type === 'haybale') drawHaybale(ctx, h.x, GROUND_Y);
    else if (h.type === 'pumpkin') drawPumpkin(ctx, h.x, GROUND_Y);
    else if (h.type === 'oven') drawOven(ctx, h.x, GROUND_Y, game.time);
    else if (h.type === 'pot') drawPot(ctx, h.x, GROUND_Y);
    else if (h.type === 'knife') drawCleaver(ctx, h.x, GROUND_Y, h.swing);
    else if (h.type === 'corn') drawCorn(ctx, h.x, GROUND_Y - 40, false, game.time);
    else if (h.type === 'goldcorn') drawCorn(ctx, h.x, GROUND_Y - 40, true, game.time);
    else if (h.type === 'haystack') drawHaystackHide(ctx, h.x, GROUND_Y);
  }
  // farmer + dog behind the turkey — the dog runs ahead of the farmer,
  // nipping at the turkey's heels, so both stay on screen
  const f = game.farmer;
  const fx = game.turkey.x - f.gap;
  if (fx > -160) {
    drawDog(ctx, fx + 52, GROUND_Y - 8, f.runPhase);
    drawFarmer(ctx, fx, GROUND_Y, f.runPhase, f.mode === 'search' ? 'search' : 'chase');
  }
  // turkey (blinks while invincible; fades while hidden)
  const t = game.turkey;
  if (!(t.invincible > 0 && Math.floor(game.time / 4) % 2 === 0)) {
    ctx.save();
    if (t.hidden > 0) ctx.globalAlpha = 0.45;
    drawTurkey(ctx, t.x, t.y, {
      runPhase: t.runPhase, ducking: t.ducking, airborne: t.airborne,
      scared: farmerThreat(f) > 0.75,
    });
    ctx.restore();
  }
  drawParticles(ctx, game.particles);
}

function drawTitle() {
  const stage = blendedStage(0);
  drawSky(ctx, stage, game.time);
  drawHills(ctx, stage, 0);
  drawGround(ctx, stage, 0);
  drawParticles(ctx, game.particles);
  // hero turkey, big, clear of the controls card
  ctx.save();
  ctx.translate(268, 500); ctx.scale(1.8, 1.8);
  drawTurkey(ctx, 0, 0, { runPhase: Math.sin(game.time * 0.05) * 0.4 });
  ctx.restore();
  // farmer silhouette watching from the right
  ctx.save(); ctx.globalAlpha = 0.9;
  drawFarmer(ctx, 1060, GROUND_Y, 0, 'search');
  ctx.restore();
  drawDog(ctx, 980, GROUND_Y - 8, 0);
  // title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3c4';
  ctx.strokeStyle = 'rgba(43,26,18,0.75)'; ctx.lineWidth = 10;
  ctx.font = 'bold 110px Georgia, serif';
  ctx.strokeText('GOBBLE RUN', 640, 190);
  ctx.fillText('GOBBLE RUN', 640, 190);
  ctx.font = 'italic bold 34px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText("A Turkey's Great Escape", 640, 240);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#fff3c4';
  ctx.fillText('Thanksgiving is coming. The farmer is hungry. Run!', 640, 300);
  // controls card
  ctx.fillStyle = 'rgba(43, 26, 18, 0.62)';
  ctx.beginPath(); ctx.roundRect(390, 340, 500, 132, 16); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('SPACE / ↑ / CLICK — jump', 420, 378);
  ctx.fillText('↓ / S — duck under the carving knife', 420, 410);
  ctx.fillText('Hold ↓ in a haystack — hide from the farmer', 420, 442);
  ctx.fillText('M — sound on / off      R — restart', 420, 474 - 8);
  ctx.textAlign = 'center';
  const blink = Math.floor(game.time / 30) % 2 === 0;
  if (blink) {
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillStyle = '#ffd94d';
    ctx.fillText('PRESS SPACE OR CLICK TO PLAY', 640, 560);
  }
  if (game.best > 0) {
    ctx.font = '20px Georgia, serif'; ctx.fillStyle = '#fff3c4';
    ctx.fillText('Best score: ' + game.best, 640, 606);
  }
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = 'rgba(255, 243, 196, 0.75)';
  ctx.fillText('An original storybook escape — every picture drawn in code.', 640, 690);
}

function drawEnd(escaped) {
  drawWorld();
  ctx.fillStyle = escaped ? 'rgba(255, 180, 80, 0.28)' : 'rgba(30, 10, 5, 0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.strokeStyle = 'rgba(43,26,18,0.8)'; ctx.lineWidth = 10;
  if (escaped) {
    ctx.font = 'bold 104px Georgia, serif';
    ctx.fillStyle = '#ffd94d';
    ctx.strokeText('ESCAPED!', 640, 210);
    ctx.fillText('ESCAPED!', 640, 210);
    ctx.font = 'italic bold 32px Georgia, serif';
    ctx.fillStyle = '#fff3c4';
    ctx.fillText('You outran Thanksgiving. The turkey lives to gobble another day.', 640, 268);
  } else {
    ctx.font = 'bold 104px Georgia, serif';
    ctx.fillStyle = '#ff6b5e';
    ctx.strokeText('CAUGHT!', 640, 210);
    ctx.fillText('CAUGHT!', 640, 210);
    ctx.font = 'italic bold 32px Georgia, serif';
    ctx.fillStyle = '#fff3c4';
    ctx.fillText('Dinner is served… almost. The turkey will try again.', 640, 268);
  }
  ctx.fillStyle = 'rgba(43, 26, 18, 0.62)';
  ctx.beginPath(); ctx.roundRect(360, 320, 560, 150, 16); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('FINAL SCORE  ' + game.score, 640, 372);
  ctx.font = '24px Georgia, serif';
  ctx.fillText('Distance  ' + Math.floor(game.distanceM) + ' m  •  Best  ' + game.best, 640, 414);
  ctx.font = '22px Georgia, serif';
  ctx.fillText(escaped ? 'Corn collected along the way: thank the farm.' : 'The farmer is already sharpening the knife.', 640, 448);
  const blink = Math.floor(game.time / 30) % 2 === 0;
  if (blink) {
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillStyle = '#ffd94d';
    ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', 640, 560);
  }
}

function draw() {
  ctx.clearRect(0, 0, 1280, 720);
  if (game.state === 'title') { drawTitle(); return; }
  if (game.state === 'caught') { drawEnd(false); return; }
  if (game.state === 'escaped') { drawEnd(true); return; }
  drawWorld();
  drawHud();
}

// ---- driver hook (read-only state for play-testing) ------------------------

function nearestHazard() {
  let best = null;
  for (const h of game.hazards) {
    if (h.passed || h.hit) continue;
    if (h.x < game.turkey.x - 40) continue;
    if (!best || h.x < best.x) best = h;
  }
  return best ? { type: best.type, x: Math.round(best.x), kind: best.def.kind } : null;
}

window.GOBBLE = {
  get state() { return game.state; },
  get score() { return game.score; },
  get distanceM() { return Math.floor(game.distanceM); },
  get lives() { return game.lives; },
  get gap() { return Math.round(game.farmer.gap); },
  get speed() { return game.speed; },
  get turkeyY() { return Math.round(game.turkey.y); },
  get onGround() { return !game.turkey.airborne; },
  get ducking() { return game.turkey.ducking; },
  get stage() { return stageAt(game.distanceM).name; },
  get nextHazard() { return nearestHazard(); },
  get hazardCount() { return game.hazards.length; },
};

// ---- loop ------------------------------------------------------------------

function frame() {
  update();
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// art.js — every picture in the game is drawn here in code: warm storybook /
// paper-cut autumn art. No image files, no fonts from the network — shapes,
// layered scallops and thick darker outlines give the cut-paper look.

export const PALETTE = {
  turkeyBody: '#8a5a2b', turkeyDark: '#5f3a1a', turkeyBelly: '#c98d4d',
  featherRed: '#d94f30', featherOrange: '#f28c2e', featherGold: '#f6c453',
  beak: '#f2a007', wattle: '#d93a2b', eyeWhite: '#fff8e7', pupil: '#241207',
  farmerShirt: '#c0392b', farmerShirtDark: '#96281b', overalls: '#3e6b8e',
  farmerSkin: '#e8b98a', farmerHat: '#d9a441', dog: '#7a4a22',
  ovenBody: '#4a4a52', ovenGlow: '#ff9a3c', knifeBlade: '#dfe6ea',
  corn: '#ffd94d', cornDark: '#e0a92c', hay: '#e8c25a', pumpkin: '#e8722a',
};

// ---- background ---------------------------------------------------------

export function drawSky(ctx, stage, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 620);
  g.addColorStop(0, stage.skyTop);
  g.addColorStop(0.55, stage.skyMid);
  g.addColorStop(1, stage.skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 620);
  // paper sun with scalloped rays
  const sx = 1050, sy = 110;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.fillStyle = stage.sun;
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(0, -58); ctx.lineTo(10, -92); ctx.lineTo(-10, -92);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = stage.sun;
  ctx.beginPath(); ctx.arc(sx, sy, 46, 0, Math.PI * 2); ctx.fill();
  // drifting paper clouds
  ctx.fillStyle = 'rgba(255, 248, 231, 0.85)';
  cloud(ctx, 220 + (time * 6 % 1400) - 60, 90, 1);
  cloud(ctx, 700 + (time * 4 % 1400) - 60, 150, 0.7);
  cloud(ctx, 60 + (time * 5 % 1400) - 60, 200, 0.55);
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.arc(x, y, 26 * s, 0, Math.PI * 2);
  ctx.arc(x + 28 * s, y - 10 * s, 30 * s, 0, Math.PI * 2);
  ctx.arc(x + 58 * s, y, 24 * s, 0, Math.PI * 2);
  ctx.arc(x + 28 * s, y + 8 * s, 26 * s, 0, Math.PI * 2);
  ctx.fill();
}

export function drawHills(ctx, stage, scroll) {
  // far hill: slow, scalloped
  ctx.fillStyle = stage.hillFar;
  ctx.beginPath(); ctx.moveTo(0, 620);
  for (let x = 0; x <= 1280; x += 16) {
    const y = 470 + Math.sin((x + scroll * 0.15) / 130) * 26 + Math.sin((x + scroll * 0.15) / 47) * 10;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(1280, 620); ctx.closePath(); ctx.fill();
  // near hill
  ctx.fillStyle = stage.hillNear;
  ctx.beginPath(); ctx.moveTo(0, 620);
  for (let x = 0; x <= 1280; x += 16) {
    const y = 540 + Math.sin((x + scroll * 0.4) / 110) * 18 + Math.sin((x + scroll * 0.4) / 39) * 8;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(1280, 620); ctx.closePath(); ctx.fill();
  // farmhouse silhouette on the far hill
  const hx = 980 - (scroll * 0.15 % 1600);
  if (hx > -140 && hx < 1300) {
    ctx.fillStyle = '#6e3b1e';
    ctx.fillRect(hx, 420, 110, 70);
    ctx.beginPath(); ctx.moveTo(hx - 12, 420); ctx.lineTo(hx + 55, 372); ctx.lineTo(hx + 122, 420); ctx.closePath(); ctx.fill();
    ctx.fillRect(hx + 82, 384, 16, 34);
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(hx + 20, 440, 18, 18); ctx.fillRect(hx + 62, 440, 18, 18);
  }
}

export function drawGround(ctx, stage, scroll) {
  ctx.fillStyle = stage.groundTop;
  ctx.fillRect(0, 600, 1280, 14);
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, 614, 1280, 106);
  // the dirt path the turkey runs on
  ctx.fillStyle = stage.path;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.lineTo(1280, 632); ctx.lineTo(1280, 676); ctx.lineTo(0, 684);
  ctx.closePath(); ctx.fill();
  // grass tufts marching past
  ctx.strokeStyle = '#5d7a2e'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let x = -((scroll * 1) % 90); x < 1280; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 604); ctx.lineTo(x - 5, 590);
    ctx.moveTo(x + 8, 604); ctx.lineTo(x + 8, 588);
    ctx.moveTo(x + 16, 604); ctx.lineTo(x + 21, 591);
    ctx.stroke();
  }
}

// ---- characters ---------------------------------------------------------

export function drawTurkey(ctx, x, y, opts) {
  // opts: { runPhase, ducking, airborne, vy, scared, hidden }
  const { runPhase = 0, ducking = false, airborne = false, scared = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  if (ducking) ctx.scale(1.15, 0.72);
  const bob = airborne ? 0 : Math.sin(runPhase) * 3;
  ctx.translate(0, bob);
  ctx.lineWidth = 3; ctx.strokeStyle = PALETTE.turkeyDark; ctx.lineJoin = 'round';
  // tail fan — five paper feathers
  const fan = [PALETTE.featherRed, PALETTE.featherOrange, PALETTE.featherGold, PALETTE.featherOrange, PALETTE.featherRed];
  for (let i = 0; i < 5; i++) {
    const a = -2.2 + i * 0.55;
    ctx.save(); ctx.translate(-14, -18); ctx.rotate(a);
    ctx.fillStyle = fan[i]; ctx.strokeStyle = PALETTE.turkeyDark;
    ctx.beginPath(); ctx.ellipse(-16, -22, 10, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.ellipse(-16, -40, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // body
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = PALETTE.turkeyBelly;
  ctx.beginPath(); ctx.ellipse(8, 8, 20, 15, 0, 0, Math.PI * 2); ctx.fill();
  // wing
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.beginPath(); ctx.ellipse(-2, -2, 20, 12, -0.5 + Math.sin(runPhase) * 0.12, 0, Math.PI * 2); ctx.fill();
  // legs — two sticks that scissor while running
  const legSwing = airborne ? 0.5 : Math.sin(runPhase) * 0.7;
  ctx.strokeStyle = '#e07840'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-8, 22); ctx.lineTo(-8 + Math.sin(legSwing) * 12, 40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, 22); ctx.lineTo(8 - Math.sin(legSwing) * 12, 40); ctx.stroke();
  // neck + head
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath(); ctx.ellipse(26, -26, 10, 20, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(34, -44, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // beak + wattle
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath(); ctx.moveTo(44, -48); ctx.lineTo(60, -42); ctx.lineTo(44, -38); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath(); ctx.ellipse(40, -34, 5, 9, 0.3, 0, Math.PI * 2); ctx.fill();
  // big expressive eye
  ctx.fillStyle = PALETTE.eyeWhite;
  ctx.beginPath(); ctx.arc(38, -48, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.pupil;
  ctx.beginPath(); ctx.arc(scared ? 40 : 39, -48, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawFarmer(ctx, x, y, runPhase, mode) {
  // mode: 'chase' | 'search' — search = stopped, hand shading eyes
  ctx.save(); ctx.translate(x, y);
  ctx.lineWidth = 3; ctx.strokeStyle = '#3a1c0d'; ctx.lineJoin = 'round';
  const swing = mode === 'chase' ? Math.sin(runPhase) * 0.8 : 0;
  // legs
  ctx.strokeStyle = '#2c4a63'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -52); ctx.lineTo(-6 + Math.sin(swing) * 16, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -52); ctx.lineTo(8 - Math.sin(swing) * 16, 0); ctx.stroke();
  // overalls + plaid shirt
  ctx.fillStyle = PALETTE.overalls;
  ctx.fillRect(-16, -96, 34, 48);
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-18, -128, 38, 36);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-18 + i * 13, -128); ctx.lineTo(-18 + i * 13, -92); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-18, -110); ctx.lineTo(20, -110); ctx.stroke();
  // arms
  ctx.strokeStyle = PALETTE.farmerShirtDark; ctx.lineWidth = 8;
  if (mode === 'search') {
    ctx.beginPath(); ctx.moveTo(14, -120); ctx.lineTo(30, -150); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, -120); ctx.lineTo(-28, -108); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(14, -120); ctx.lineTo(30 + Math.sin(swing) * 8, -100); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, -120); ctx.lineTo(-30 - Math.sin(swing) * 8, -100); ctx.stroke();
  }
  // head + hat
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath(); ctx.arc(2, -140, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(10, -144, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241207';
  ctx.beginPath(); ctx.arc(10, -144, 1.6, 0, Math.PI * 2); ctx.fill();
  // moustache + beard
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath(); ctx.ellipse(4, -130, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
  // straw hat
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath(); ctx.ellipse(2, -152, 26, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(2, -152, 13, Math.PI, 0); ctx.fill(); ctx.stroke();
  // pitchfork in the back hand
  ctx.strokeStyle = '#7a5a30'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-24, -60); ctx.lineTo(-34, -150); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-38, -158); ctx.lineTo(-30, -158); ctx.stroke();
  ctx.restore();
}

export function drawDog(ctx, x, y, runPhase) {
  ctx.save(); ctx.translate(x, y);
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#4a2c12'; ctx.lineJoin = 'round';
  const swing = Math.sin(runPhase * 1.3) * 0.6;
  // body + head
  ctx.fillStyle = PALETTE.dog;
  ctx.beginPath(); ctx.ellipse(0, -12, 26, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(26, -22, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // floppy ear + snout + tongue
  ctx.fillStyle = '#5f3a1a';
  ctx.beginPath(); ctx.ellipse(20, -24, 5, 9, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.dog;
  ctx.beginPath(); ctx.ellipse(36, -18, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e56a7a';
  ctx.beginPath(); ctx.ellipse(38, -12, 4, 7, 0.3, 0, Math.PI * 2); ctx.fill();
  // tail wagging
  ctx.strokeStyle = PALETTE.dog; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-24, -18); ctx.lineTo(-34, -30 + Math.sin(runPhase * 2) * 6); ctx.stroke();
  // legs
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(-14 + Math.sin(swing) * 8, 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -4); ctx.lineTo(12 - Math.sin(swing) * 8, 8); ctx.stroke();
  ctx.restore();
}

// ---- obstacles & pickups -------------------------------------------------

export function drawFence(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#8a5a2b'; ctx.strokeStyle = '#5f3a1a'; ctx.lineWidth = 2;
  ctx.fillRect(-34, -58, 10, 58); ctx.fillRect(24, -58, 10, 58);
  ctx.fillRect(-40, -58, 80, 9); ctx.fillRect(-40, -32, 80, 9);
  ctx.strokeRect(-40, -58, 80, 9); ctx.strokeRect(-40, -32, 80, 9);
  ctx.restore();
}

export function drawHaybale(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = PALETTE.hay; ctx.strokeStyle = '#b08a2e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -22, 34, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-34, -22); ctx.lineTo(34, -22); ctx.lineTo(34, 0); ctx.lineTo(-34, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#c9a23e'; ctx.lineWidth = 2;
  for (let i = -24; i <= 24; i += 12) {
    ctx.beginPath(); ctx.moveTo(i, -50 + Math.abs(i) * 0.4); ctx.lineTo(i + 4, -24); ctx.stroke();
  }
  ctx.restore();
}

export function drawPumpkin(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = PALETTE.pumpkin; ctx.strokeStyle = '#b34a12'; ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.ellipse(i * 11, -16, 13, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#5d7a2e';
  ctx.fillRect(-3, -42, 6, 12);
  // grinning face — a pumpkin that wants to be left alone
  ctx.fillStyle = '#3a1c0d';
  ctx.beginPath(); ctx.moveTo(-16, -22); ctx.lineTo(-8, -16); ctx.lineTo(-16, -12); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(16, -22); ctx.lineTo(8, -16); ctx.lineTo(16, -12); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(12, -6); ctx.lineTo(8, 0); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawOven(ctx, x, y, time) {
  ctx.save(); ctx.translate(x, y);
  ctx.lineWidth = 3; ctx.strokeStyle = '#2e2e36'; ctx.lineJoin = 'round';
  // body
  ctx.fillStyle = PALETTE.ovenBody;
  ctx.beginPath(); ctx.roundRect(-46, -96, 92, 96, 10); ctx.fill(); ctx.stroke();
  // chimney with smoke
  ctx.fillRect(18, -122, 16, 28);
  ctx.fillStyle = 'rgba(230,230,235,0.7)';
  const puff = (time * 0.6) % 1;
  ctx.beginPath(); ctx.arc(26, -132 - puff * 40, 6 + puff * 10, 0, Math.PI * 2); ctx.fill();
  // glowing door — the oven is HOT
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath(); ctx.roundRect(-34, -66, 68, 52, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = PALETTE.ovenGlow;
  ctx.beginPath(); ctx.roundRect(-26, -58, 52, 36, 4); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.moveTo(-18, -26); ctx.lineTo(-10, -52); ctx.lineTo(-2, -26); ctx.lineTo(6, -52); ctx.lineTo(14, -26); ctx.lineTo(20, -44); ctx.lineTo(22, -26); ctx.closePath(); ctx.fill();
  // dials + handle
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath(); ctx.arc(-24, -82, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -82, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(24, -82, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawCleaver(ctx, x, y, swingAngle) {
  // a carving knife on a wooden post, sliding out at head height — duck under it
  const ext = (Math.sin(swingAngle) + 1) / 2; // 0 retracted .. 1 fully out
  ctx.save(); ctx.translate(x, y);
  // post
  ctx.fillStyle = '#7a5a30'; ctx.strokeStyle = '#5f3a1a'; ctx.lineWidth = 2;
  ctx.fillRect(-8, -120, 16, 120); ctx.strokeRect(-8, -120, 16, 120);
  ctx.beginPath(); ctx.arc(0, -120, 12, 0, Math.PI * 2); ctx.fillStyle = '#8a6a3a'; ctx.fill();
  // blade slides out to the left at head height (y -100 .. -76)
  const bladeLen = 14 + ext * 64;
  ctx.fillStyle = PALETTE.knifeBlade; ctx.strokeStyle = '#8a97a3'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(8, -100); ctx.lineTo(-bladeLen, -100); ctx.lineTo(-bladeLen - 16, -88); ctx.lineTo(8, -76);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-6, -96); ctx.lineTo(-bladeLen + 8, -84); ctx.stroke();
  // handle
  ctx.fillStyle = '#5f3a1a';
  ctx.beginPath(); ctx.roundRect(8, -102, 22, 28, 5); ctx.fill();
  ctx.restore();
}

export function drawPot(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#3e3e46'; ctx.strokeStyle = '#23232a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-36, -44, 72, 44, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c96a2e';
  ctx.beginPath(); ctx.ellipse(0, -44, 36, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255, 200, 120, 0.8)';
  ctx.beginPath(); ctx.arc(-10, -50, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(12, -54, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawCorn(ctx, x, y, golden, time) {
  const bob = Math.sin(time * 3 + x) * 4;
  ctx.save(); ctx.translate(x, y + bob);
  ctx.fillStyle = golden ? '#ffe066' : PALETTE.corn;
  ctx.strokeStyle = '#b07a1e'; ctx.lineWidth = 2;
  // cob
  ctx.beginPath(); ctx.ellipse(0, -14, 11, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(176,122,30,0.6)'; ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 4, -32); ctx.lineTo(i * 4, 4); ctx.stroke(); }
  for (let j = -28; j <= 0; j += 9) { ctx.beginPath(); ctx.moveTo(-10, j); ctx.lineTo(10, j); ctx.stroke(); }
  // husk leaves
  ctx.fillStyle = '#6a9a3a';
  ctx.beginPath(); ctx.moveTo(-8, 4); ctx.lineTo(-18, 16); ctx.lineTo(-2, 12); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(8, 4); ctx.lineTo(18, 16); ctx.lineTo(2, 12); ctx.closePath(); ctx.fill();
  if (golden) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.arc(-14, -26, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(14, -6, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawHaystackHide(ctx, x, y) {
  // a big haystack the turkey can duck inside to hide from the farmer
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = PALETTE.hay; ctx.strokeStyle = '#a87f24'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-58, 0); ctx.quadraticCurveTo(-52, -78, 0, -84); ctx.quadraticCurveTo(52, -78, 58, 0);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#c9a23e'; ctx.lineWidth = 2;
  for (let i = -40; i <= 40; i += 14) {
    ctx.beginPath(); ctx.moveTo(i, -70 + Math.abs(i) * 0.5); ctx.lineTo(i + 3, -14); ctx.stroke();
  }
  ctx.fillStyle = '#7a5a1a';
  ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('HIDE!  hold  ↓', 0, -92);
  ctx.restore();
}

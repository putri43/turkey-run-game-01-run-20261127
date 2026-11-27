// particles.js — feathers, dust, falling leaves and oven smoke. All cosmetic:
// nothing here touches the score, the farmer or the collisions.

export function createParticles() {
  return [];
}

// A burst of feathers — when the turkey is hit, and a few when it jumps.
export function burstFeathers(particles, x, y, n = 14) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 1 + Math.random() * 3.5;
    particles.push({
      kind: 'feather', x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5,
      rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.3,
      life: 50 + Math.random() * 30, maxLife: 80,
      color: ['#d94f30', '#f28c2e', '#f6c453', '#8a5a2b'][i % 4],
      size: 5 + Math.random() * 6,
    });
  }
}

export function puffDust(particles, x, y) {
  particles.push({
    kind: 'dust', x, y, vx: -1 - Math.random(), vy: -0.4 - Math.random() * 0.5,
    rot: 0, vr: 0, life: 22, maxLife: 22, color: 'rgba(217,160,91,0.55)', size: 7,
  });
}

export function fallingLeaf(particles, x, y) {
  particles.push({
    kind: 'leaf', x, y, vx: -0.6 - Math.random() * 0.8, vy: 0.8 + Math.random() * 0.7,
    rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.08,
    life: 400, maxLife: 400,
    color: ['#d94f30', '#f28c2e', '#e8c25a', '#b0703a'][Math.floor(Math.random() * 4)],
    size: 6 + Math.random() * 5,
  });
}

export function updateParticles(particles) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= 1;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    p.x += p.vx; p.y += p.vy; p.rot += p.vr;
    if (p.kind === 'feather') { p.vy += 0.06; p.vx *= 0.985; }
    if (p.kind === 'leaf') { p.vx += Math.sin(p.life * 0.05) * 0.05; }
    if (p.kind === 'dust') { p.size += 0.3; }
  }
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    const alpha = Math.min(1, p.life / (p.maxLife * 0.4));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    if (p.kind === 'feather' || p.kind === 'leaf') {
      ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

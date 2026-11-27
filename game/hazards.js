// hazards.js — everything the turkey must dodge, jump or duck under, plus the
// corn it collects and the haystacks it hides in. Each hazard knows its own
// size, whether it is jumped or ducked, and how it hurts.

export const HAZARD_DEFS = {
  fence:   { w: 70,  h: 62,  kind: 'jump', score: 0 },
  haybale: { w: 68,  h: 58,  kind: 'jump', score: 0 },
  pumpkin: { w: 62,  h: 46,  kind: 'jump', score: 0 },
  oven:    { w: 92,  h: 122, kind: 'jump', score: 0, hitW: 60 }, // hot middle only: forgiving edges
  pot:     { w: 72,  h: 48,  kind: 'jump', score: 0 },
  knife:   { w: 30,  h: 150, kind: 'duck', score: 0 },
  corn:    { w: 26,  h: 40,  kind: 'pickup', score: 10 },
  goldcorn:{ w: 26,  h: 40,  kind: 'pickup', score: 50 },
  haystack:{ w: 116, h: 86,  kind: 'hide', score: 0 },
};

// Spawn one hazard/pickup at world x. `roll` picks from the stage table;
// golden corn and haystacks are rare spices sprinkled on top.
export function spawnHazard(x, stage, rand) {
  const table = stage.hazards;
  let type = table[Math.floor(rand() * table.length)];
  const spice = rand();
  if (spice < 0.06) type = 'goldcorn';
  else if (spice < 0.13) type = 'haystack';
  const def = HAZARD_DEFS[type];
  return {
    type, x, def,
    y: type === 'knife' ? 0 : 600, // knife hangs from above; the rest sit on the ground
    passed: false,
    hit: false,
    hidden: false,   // haystack: the turkey hid inside
    swing: rand() * Math.PI * 2, // knife swing phase
    bob: rand() * Math.PI * 2,
  };
}

// The turkey's body box, depending on pose. Ducking makes it short and wide;
// jumping keeps it tall but off the ground.
export function turkeyBox(turkey) {
  if (turkey.ducking) return { x: turkey.x - 26, y: turkey.y - 30, w: 64, h: 34 };
  return { x: turkey.x - 24, y: turkey.y - 72, w: 58, h: 76 };
}

function hazardBox(h) {
  if (h.type === 'knife') {
    // the blade slides out at head height (y 500..524). A standing turkey's
    // head (top ~488) is in the band; a ducking turkey (top ~530) is under it.
    const ext = (Math.sin(h.swing) + 1) / 2;
    const bladeLen = 14 + ext * 64;
    return { x: h.x - bladeLen - 16, y: 500, w: bladeLen + 38, h: 24 };
  }
  const w = h.def.hitW || h.def.w;
  return { x: h.x - w / 2, y: 600 - h.def.h, w, h: h.def.h };
}

// Returns 'hit' | 'pickup' | 'hide' | null for this hazard this frame.
export function collideHazard(h, turkey) {
  if (h.hit || h.passed) return null;
  const tb = turkeyBox(turkey);
  const hb = hazardBox(h);
  const overlap =
    tb.x < hb.x + hb.w && tb.x + tb.w > hb.x &&
    tb.y < hb.y + hb.h && tb.y + tb.h > hb.y;
  if (!overlap) return null;
  if (h.def.kind === 'pickup') { h.hit = true; return 'pickup'; }
  if (h.def.kind === 'hide') {
    if (turkey.ducking && !turkey.airborne) { h.hidden = true; h.hit = true; return 'hide'; }
    return null; // running past a haystack is harmless
  }
  if (h.type === 'knife') {
    // ducking under the blade is safe; standing in it is not
    if (turkey.ducking) return null;
    h.hit = true; return 'hit';
  }
  h.hit = true; return 'hit';
}

// A hazard is "passed" once it is fully behind the turkey — scoring + cleanup.
export function markPassed(h, turkeyX) {
  if (!h.passed && h.x + h.def.w / 2 < turkeyX - 30) {
    h.passed = true;
    return true;
  }
  return false;
}

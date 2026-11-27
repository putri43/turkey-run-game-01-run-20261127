// farmer.js — the farmer AI. He is always behind the turkey; how far behind
// is the game's real health bar. He has three moods:
//   chase  — the turkey is visible and running: he closes in slowly.
//   search — the turkey hid in a haystack: he stops, shades his eyes, loses the trail.
//   corner — at each stage change he sprints, trying to cut the turkey off.
// A stumble (hitting a hazard) lets him surge forward. If the gap hits zero,
// the turkey is caught.

export const FARMER_START_GAP = 210; // px behind the turkey — he stays on screen
export const FARMER_CATCH_GAP = 0;

export function createFarmer() {
  return {
    gap: FARMER_START_GAP,   // px behind the turkey's x
    mode: 'chase',
    modeTimer: 0,
    runPhase: 0,
    searchTimer: 0,
    cornerTimer: 0,
  };
}

// stumble: the turkey hit something — the farmer surges 45 px closer.
export function farmerStumble(farmer) {
  farmer.gap = Math.max(FARMER_CATCH_GAP, farmer.gap - 45);
  farmer.mode = 'chase';
}

// hide: the turkey ducked into a haystack — the farmer loses the trail.
export function farmerLoseTrail(farmer) {
  farmer.mode = 'search';
  farmer.searchTimer = 90; // frames (~1.5 s)
  farmer.gap = Math.min(420, farmer.gap + 140);
}

// corner: at a stage change the farmer sprints to cut the turkey off —
// a scare, not a sentence: at most 30 px closer, never below 120.
export function farmerCorner(farmer) {
  farmer.mode = 'corner';
  farmer.cornerTimer = 60;
}

export function updateFarmer(farmer, speed, dt) {
  farmer.runPhase += dt * (0.22 + speed * 0.012);
  if (farmer.mode === 'search') {
    farmer.searchTimer -= dt;
    farmer.gap = Math.min(420, farmer.gap + 0.4 * dt);
    if (farmer.searchTimer <= 0) farmer.mode = 'chase';
    return;
  }
  if (farmer.mode === 'corner') {
    farmer.cornerTimer -= dt;
    farmer.gap = Math.max(120, farmer.gap - 0.5 * dt);
    if (farmer.cornerTimer <= 0) farmer.mode = 'chase';
    return;
  }
  // chase: he gains a little whenever the turkey is slow, loses a little
  // when the turkey sprints — net: a careful runner keeps him at bay.
  farmer.gap -= 0.04 * dt;
  farmer.gap = Math.max(FARMER_CATCH_GAP, Math.min(420, farmer.gap));
}

// How close the farmer is, 0 (far, safe) to 1 (on top of the turkey).
export function farmerThreat(farmer) {
  return 1 - farmer.gap / 420;
}

export function farmerCaught(farmer) {
  return farmer.gap <= FARMER_CATCH_GAP;
}

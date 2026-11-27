// stages.js — the three legs of the escape: farmyard, pumpkin patch, kitchen.
// Each stage has its own palette, ground, speed and hazard table. The run gets
// faster and meaner as the turkey nears the kitchen door.

export const ESCAPE_DISTANCE_M = 1000; // metres to freedom
export const GROUND_Y = 600;           // y of the ground line on a 1280x720 canvas
export const TURKEY_X = 220;           // the turkey never moves on x; the world does

export const STAGES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    fromM: 0,
    toM: 300,
    speed: 4.9,
    skyTop: '#ffd98a', skyMid: '#ffb85c', skyBot: '#f28c4a',
    hillFar: '#c98a4b', hillNear: '#a86a35',
    ground: '#8a5a2b', groundTop: '#b07a3e', path: '#d9a05b',
    sun: '#fff3c4',
    hazards: ['fence', 'fence', 'haybale', 'corn', 'corn', 'knife'],
    spawnGapMin: 340, spawnGapMax: 560,
  },
  {
    id: 'pumpkin',
    name: 'THE PUMPKIN PATCH',
    fromM: 300,
    toM: 650,
    speed: 5.8,
    skyTop: '#ffc27a', skyMid: '#f79d4e', skyBot: '#e06a3c',
    hillFar: '#b0703a', hillNear: '#8f5a2c',
    ground: '#7a4c22', groundTop: '#9c6a32', path: '#c98d4d',
    sun: '#ffe9a8',
    hazards: ['fence', 'pumpkin', 'knife', 'knife', 'haybale', 'corn', 'corn'],
    spawnGapMin: 300, spawnGapMax: 500,
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    fromM: 650,
    toM: ESCAPE_DISTANCE_M,
    speed: 6.6,
    skyTop: '#e8906a', skyMid: '#d95f43', skyBot: '#b23a2e',
    hillFar: '#7c4a30', hillNear: '#5f3826',
    ground: '#5d3a20', groundTop: '#7d5230', path: '#a87a48',
    sun: '#ffd9a0',
    hazards: ['oven', 'knife', 'pot', 'knife', 'oven', 'corn', 'pot'],
    spawnGapMin: 280, spawnGapMax: 460,
  },
];

export function stageAt(distanceM) {
  for (const s of STAGES) {
    if (distanceM >= s.fromM && distanceM < s.toM) return s;
  }
  return STAGES[STAGES.length - 1];
}

// Blends the palette toward the next stage in the last 60 m of a stage so the
// sunset deepens instead of snapping. Returns a shallow copy with lerped colours.
export function blendedStage(distanceM) {
  const cur = stageAt(distanceM);
  const idx = STAGES.indexOf(cur);
  const next = STAGES[Math.min(idx + 1, STAGES.length - 1)];
  if (next === cur) return { ...cur };
  const remain = cur.toM - distanceM;
  if (remain > 60) return { ...cur };
  const t = 1 - remain / 60;
  const out = { ...cur };
  for (const k of ['skyTop', 'skyMid', 'skyBot', 'hillFar', 'hillNear', 'ground', 'groundTop', 'path']) {
    out[k] = lerpColor(cur[k], next[k], t);
  }
  return out;
}

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
  const pc = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return '#' + pc.map(v => v.toString(16).padStart(2, '0')).join('');
}

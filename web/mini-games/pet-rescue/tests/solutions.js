function arch(x, top, r = 64, cy = top - 64) {
  const points = [{ x: x - r, y: top - 4 }, { x: x - r, y: cy }];
  for (let i = 0; i <= 32; i++) { const a = Math.PI + i * Math.PI / 32; points.push({ x: x + r * Math.cos(a), y: cy + r * Math.sin(a) }); }
  points.push({ x: x + r, y: top - 4 }); return points;
}
const rotateSlope = points => points.map(p => ({ x: 195 + p.x * Math.cos(.12) - p.y * Math.sin(.12), y: 519 + p.x * Math.sin(.12) + p.y * Math.cos(.12) }));

export const SOLUTIONS = [
  [arch(198, 475), [{ x: 126, y: 471 }, { x: 198, y: 340 }, { x: 270, y: 471 }]],
  [arch(195, 475), [{ x: 120, y: 471 }, { x: 195, y: 330 }, { x: 270, y: 471 }]],
  [arch(195, 454, 52), [{ x: 140, y: 450 }, { x: 195, y: 320 }, { x: 250, y: 450 }]],
  [[{ x: 205, y: 370 }, { x: 226, y: 370 }, { x: 226, y: 471 }], [{ x: 190, y: 370 }, { x: 232, y: 370 }, { x: 232, y: 471 }]],
  [rotateSlope(arch(0, -44, 64)), rotateSlope([{ x: -76, y: -48 }, { x: 0, y: -180 }, { x: 76, y: -48 }])],
  [arch(195, 484, 60, 335), [{ x: 135, y: 480 }, { x: 135, y: 350 }, { x: 195, y: 275 }, { x: 255, y: 350 }, { x: 255, y: 480 }]],
  [[{ x: 230, y: 343 }, { x: 253, y: 343 }, { x: 253, y: 450 }], [{ x: 215, y: 343 }, { x: 252, y: 343 }, { x: 252, y: 450 }]],
  [arch(195, 484, 61, 346), [{ x: 133, y: 480 }, { x: 133, y: 355 }, { x: 195, y: 285 }, { x: 257, y: 355 }, { x: 257, y: 480 }]],
  [[{ x: 160, y: 343 }, { x: 137, y: 343 }, { x: 137, y: 450 }], [{ x: 175, y: 343 }, { x: 136, y: 343 }, { x: 136, y: 450 }]],
  [[{ x: 120, y: 520 }, { x: 120, y: 355 }, { x: 225, y: 300 }, { x: 275, y: 355 }, { x: 275, y: 520 }],
    [{ x: 123, y: 520 }, { x: 123, y: 355 }, { x: 225, y: 300 }, { x: 272, y: 355 }, { x: 272, y: 520 }]],
  [[{ x: 145, y: 510 }, { x: 140, y: 330 }, { x: 250, y: 330 }, { x: 245, y: 510 }],
    [{ x: 140, y: 510 }, { x: 140, y: 330 }, { x: 250, y: 330 }, { x: 250, y: 510 }]],
  [[{ x: 117, y: 450 }, { x: 117, y: 335 }, { x: 273, y: 335 }, { x: 273, y: 450 }],
    [{ x: 113, y: 450 }, { x: 117, y: 335 }, { x: 273, y: 335 }, { x: 277, y: 450 }]],
];

// The longer defense exposes open bottoms: tuck hanging shelters against the
// platform sides instead of relying on the countdown to beat the swarm.
// Feet sit away from win/lose tipping points so x86 and ARM float results agree.
function shelterFeet(points, left, right, y, leftY = y) {
  return [{ x: left, y: leftY }, ...points.slice(1, -1), { x: right, y }];
}
for (const [level, feet] of [
  [5, [[163, 227, 450], [157, 233, 454]]],
  [7, [[147, 243, 450], [145, 243, 450, 456]]],
  [9, [[159, 231, 500], [155, 235, 466]]],
  [10, [[155, 235, 540], [153, 237, 520]]],
]) {
  const shape = SOLUTIONS[level][0];
  SOLUTIONS[level] = feet.map(([left, right, y, leftY]) => shelterFeet(shape, left, right, y, leftY));
}

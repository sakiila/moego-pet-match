import test from 'node:test';
import assert from 'node:assert/strict';
import Matter from 'matter-js';
import { RescueWorld, LEVELS, MAX_INK, canDrawSegment, DURATION, STEP, closureCandidate, pathLength, distanceToSegment } from '../engine.js';
import { SOLUTIONS } from './solutions.js';
import { terrainContains } from '../terrain.js';
import config from '../config.json' with { type: 'json' };

test('the level catalog, progress bounds and solution fixtures agree on all twelve gardens', () => {
  assert.equal(LEVELS.length, config.levelCount);
  assert.equal(LEVELS.length, 12);
  assert.equal(SOLUTIONS.length, LEVELS.length);
});

function dome(level) {
  const x = level.pet.x, top = level.platforms[0].y - level.platforms[0].h / 2;
  const r = level.platforms[0].w < 200 ? 52 : 64, cy = top - 64;
  const points = [{ x: x - r, y: top - 4 }, { x: x - r, y: cy }];
  for (let i = 0; i <= 32; i++) { const a = Math.PI + i / 32 * Math.PI; points.push({ x: x + r * Math.cos(a), y: cy + r * Math.sin(a) }); }
  points.push({ x: x + r, y: top - 4 });
  return points;
}

function draw(world, points) { assert.ok(world.begin(points[0])); for (const p of points.slice(1)) world.move(p); assert.ok(world.release()); }
function finish(world) { for (let i = 0; i < Math.ceil(DURATION / STEP) + 1 && world.phase === 'defend'; i++) { world.step(); assert.ok(Number.isFinite(world.pet.position.x) && Number.isFinite(world.pet.position.y), 'Pet remains finite'); } return world.snapshot(); }

test('drawing excludes the pet, hive, terrain, and crossing through a forbidden region', () => {
  const level = LEVELS[0];
  assert.equal(canDrawSegment(level.pet, level.pet, level), false);
  assert.equal(canDrawSegment({ x: 100, y: 446 }, { x: 300, y: 446 }, level), false);
  assert.equal(canDrawSegment(level.hives[0], level.hives[0], level), false);
  assert.equal(canDrawSegment({ x: 10, y: 500 }, { x: 30, y: 500 }, level), false);
  assert.equal(canDrawSegment({ x: 100, y: 200 }, { x: 250, y: 200 }, level), true);
});

test('tiny strokes do not start defense; cancelling releases all drawing state', () => {
  const world = new RescueWorld(Matter);
  world.begin({ x: 40, y: 70 }); world.move({ x: 43, y: 70 }); assert.equal(world.release(), false);
  assert.equal(world.phase, 'draw'); assert.equal(world.ink, 0);
  world.begin({ x: 40, y: 70 }); world.move({ x: 100, y: 70 }); world.cancel();
  assert.equal(world.snapshot().drawing, false); assert.equal(world.points.length, 0); assert.equal(world.ink, 0);
});

test('ink exhaustion waits for release and never exceeds the allowance', () => {
  const world = new RescueWorld(Matter); world.begin({ x: 40, y: 80 });
  for (let i = 0; i < 20; i++) world.move({ x: i % 2 ? 40 : 280, y: 80 });
  assert.equal(world.ink, MAX_INK); assert.equal(world.phase, 'draw'); assert.equal(world.drawing, true);
  assert.equal(world.release(), true); assert.equal(world.phase, 'defend');
});

test('unprotected pet is stung and switches to the failure expression', () => {
  const world = new RescueWorld(Matter); draw(world, [{ x: 30, y: 70 }, { x: 70, y: 70 }]);
  const state = finish(world); assert.equal(state.phase, 'lose'); assert.equal(state.reason, 'bee'); assert.equal(state.emotion, 'stung'); assert.ok(state.elapsed < DURATION);
});

for (let level = 0; level < LEVELS.length; level++) for (let variant = 0; variant < 2; variant++) test(`level ${level + 1}, valid drawing ${variant + 1} survives`, () => {
  const world = new RescueWorld(Matter); world.reset(level); const points = SOLUTIONS[level][variant];
  assert.ok(points.slice(1).every((p, i) => canDrawSegment(points[i], p, world.level)), 'Every segment is drawable');
  draw(world, points);
  const state = finish(world); assert.equal(state.phase, 'win', JSON.stringify(state)); assert.equal(state.emotion, 'happy'); assert.equal(state.elapsed, DURATION);
  assert.ok(world.ink <= world.inkLimit);
  assert.equal(state.attachedHooks, world.level.hooks?.length || 0);
});

for (let level = 0; level < LEVELS.length; level++) test(`level ${level + 1} does not clear itself without protection`, () => {
  const world = new RescueWorld(Matter); world.reset(level);
  draw(world, [{ x: 30, y: 80 }, { x: 75, y: 80 }]);
  const state = finish(world); assert.equal(state.phase, 'lose');
  assert.equal(state.emotion, state.reason === 'fall' ? 'scared' : 'stung');
});

test('100 retries rebuild a clean world with exactly one pet and no old barriers or bees', () => {
  const world = new RescueWorld(Matter), initialCount = world.snapshot().bodyCount;
  for (let i = 0; i < 100; i++) {
    draw(world, [{ x: 30, y: 70 }, { x: 70, y: 70 }]); for (let j = 0; j < 5; j++) world.step(); world.reset(0);
    assert.equal(world.snapshot().petCount, 1); assert.equal(world.snapshot().bodyCount, initialCount);
    assert.equal(world.snapshot().beeCount, 0); assert.equal(world.elapsed, 0); assert.equal(world.barrier, null);
  }
});

test('same trace and fixed simulation steps reproduce the same result across retries', () => {
  const world = new RescueWorld(Matter), results = [];
  for (let i = 0; i < 3; i++) {
    world.reset(0); draw(world, dome(world.level)); finish(world);
    results.push({ state: world.snapshot(), pet: { ...world.pet.position }, barrier: { ...world.barrier.position }, bees: world.bees.map(bee => ({ ...bee.position })) });
  }
  assert.deepEqual(results[0], results[1]); assert.deepEqual(results[1], results[2]);
});

test('a settled arch does not rotate or propel itself without bees', () => {
  const world = new RescueWorld(Matter); draw(world, dome(world.level));
  world.spawnAt = Infinity;
  const start = { ...world.barrier.position };
  finish(world);
  assert.ok(Math.abs(world.barrier.position.x - start.x) < 1);
  assert.ok(Math.abs(world.barrier.angle) < .01);
});

test('stroke collider is narrow and follows the same path used for drawing', () => {
  const world = new RescueWorld(Matter); draw(world, dome(world.level));
  const [a, b] = world.transformedStroke();
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  assert.equal(Matter.Query.point([world.barrier], mid).length, 1);
  assert.equal(Matter.Query.point([world.barrier], { x: mid.x - 8, y: mid.y }).length, 0);
});

export { dome };

function nearLoop(x = 150, y = 230, radius = 48) {
  return Array.from({ length: 49 }, (_, i) => {
    const angle = i / 48 * (Math.PI * 2 - .14);
    return { x: x + radius * Math.cos(angle), y: y + radius * Math.sin(angle) };
  });
}

test('a nearly closed line previews the exact closed path used by its collider', () => {
  const world = new RescueWorld(Matter), points = nearLoop();
  world.begin(points[0]); points.slice(1).forEach(p => world.move(p));
  const before = world.drawingPath(), inkBefore = world.ink;
  assert.ok(before.closure); assert.ok(before.closure.gap > 0 && before.closure.gap <= 12);
  assert.deepEqual(before.points[0], before.points.at(-1));
  assert.ok(world.release()); assert.equal(world.closedStroke, true);
  assert.deepEqual(world.stroke, before.points);
  assert.ok(Math.abs(world.ink - inkBefore - before.closure.gap) < .001);
  const first = points[0], last = points.at(-1);
  assert.equal(Matter.Query.point([world.barrier], { x: (first.x + last.x) / 2, y: (first.y + last.y) / 2 }).length, 1);
});

test('closing never spends unavailable ink, jumps a large gap, or changes a short stroke', () => {
  const points = nearLoop(), level = LEVELS[0];
  assert.equal(closureCandidate(points, level, MAX_INK - 1), null);
  assert.equal(closureCandidate(points.slice(0, -4), level, 300), null);
  assert.equal(closureCandidate([{ x: 30, y: 70 }, { x: 40, y: 70 }, { x: 40, y: 75 }, { x: 31, y: 70 }], level, 25), null);
});

test('closing cannot bridge across a pet exclusion zone', () => {
  const level = { ...LEVELS[0], pet: { x: 150, y: 230 }, platforms: [], hives: [] };
  const radius = 35.6;
  const points = Array.from({ length: 65 }, (_, i) => {
    const angle = .14 + i / 64 * (Math.PI * 2 - .28);
    return { x: 150 + radius * Math.cos(angle), y: 230 + radius * Math.sin(angle) };
  });
  assert.ok(points.slice(1).every((p, i) => canDrawSegment(points[i], p, level)));
  assert.equal(closureCandidate(points, level, pathLength(points)), null);
});

test('a re-try clears closed-loop state and collision callouts', () => {
  const world = new RescueWorld(Matter); draw(world, nearLoop());
  assert.equal(world.closedStroke, true); world.contact = { x: 100, y: 100 };
  world.reset(); assert.equal(world.closedStroke, false); assert.equal(world.contact, null); assert.equal(world.snapshot().petCount, 1);
});

test('a triangular shelter is also a valid solution', () => {
  const world = new RescueWorld(Matter);
  draw(world, [{ x: 126, y: 471 }, { x: 198, y: 340 }, { x: 270, y: 471 }]);
  assert.equal(finish(world).phase, 'win');
});

test('an asymmetric roof can settle into a protective shape without a prescribed answer', () => {
  const world = new RescueWorld(Matter);
  draw(world, [{ x: 134, y: 471 }, { x: 134, y: 360 }, { x: 262, y: 360 }, { x: 262, y: 390 }]);
  assert.equal(finish(world).phase, 'win');
  assert.ok(Math.abs(world.barrier.angle) > .3);
  const points = world.transformedStroke();
  assert.ok(Math.abs(points[0].y - 471.5) < 3);
  assert.ok(Math.abs(points.at(-1).y - 471.5) < 3);
});

test('bees spread across distinct flight paths and keep their hive identity', () => {
  const world = new RescueWorld(Matter);
  draw(world, [{ x: 30, y: 80 }, { x: 75, y: 80 }]);
  for (let i = 0; i < 100; i++) world.step();
  assert.equal(world.phase, 'defend'); assert.ok(world.bees.length >= 3);
  const deviations = world.bees.map(bee => distanceToSegment(bee.position, { x: 310, y: 190 }, world.level.pet));
  assert.ok(deviations.filter(d => d > 2).length >= 2, JSON.stringify(deviations));
  for (const bee of world.bees) assert.deepEqual(bee.home, world.level.hives[0]);
  world.reset(1); draw(world, [{ x: 30, y: 80 }, { x: 75, y: 80 }]); world.step();
  assert.deepEqual(world.bees.map(bee => bee.home), world.level.hives);
});

test('slope drawing exclusion matches the rotated physical terrain', () => {
  const world = new RescueWorld(Matter); world.reset(4);
  const terrain = world.level.platforms[0], body = world.platformBodies[0];
  for (let x = 50; x <= 300; x += 25) for (let y = 450; y <= 530; y += 10) {
    const p = { x, y };
    assert.equal(terrainContains(p, terrain), Matter.Query.point([body], p).length > 0);
  }
  const fixture = SOLUTIONS[4][0];
  assert.ok(fixture.slice(1).every((p, i) => canDrawSegment(fixture[i], p, world.level)));
});

test('a nearby bee triggers fear even behind a fixed roof', () => {
  const world = new RescueWorld(Matter); world.reset(3); draw(world, SOLUTIONS[3][0]);
  world.spawnAt = Infinity; world.spawnBee(world.level.hives[0], 0);
  Matter.Body.setPosition(world.bees[0], { x: 156, y: 350 }); world.step();
  assert.equal(world.emotion, 'scared');
  assert.equal(world.phase, 'defend');
});

test('hook attachment requires contact and is removed cleanly on retry', () => {
  const world = new RescueWorld(Matter); world.reset(5);
  assert.equal(world.hookTargets([{ x: 30, y: 80 }, { x: 75, y: 80 }]).length, 0);
  for (let i = 0; i < 30; i++) {
    draw(world, SOLUTIONS[5][0]);
    assert.equal(world.attachments.length, 1); assert.equal(Matter.Composite.allConstraints(world.engine.world).length, 1);
    for (let j = 0; j < 20; j++) world.step();
    const anchor = world.attachments[0];
    const actual = Matter.Constraint.pointBWorld(anchor.constraint);
    assert.ok(Math.hypot(actual.x - anchor.hook.x, actual.y - anchor.hook.y) < 1);
    world.reset(5); assert.equal(Matter.Composite.allConstraints(world.engine.world).length, 0); assert.equal(world.snapshot().petCount, 1);
  }
});

test('roof levels enforce their own smaller ink allowance, including loop closure', () => {
  const world = new RescueWorld(Matter); world.reset(3); world.begin({ x: 30, y: 80 }); world.move({ x: 300, y: 80 });
  assert.equal(world.ink, 165); assert.equal(world.phase, 'draw');
  const points = nearLoop(); assert.equal(closureCandidate(points, world.level, 164), null);
});

test('the ordinary free-standing dome is not a universal answer to roof levels', () => {
  for (const index of [3, 6]) {
    const level = LEVELS[index], points = dome(level);
    assert.ok(pathLength(points) > level.ink);
    assert.ok(points.slice(1).some((p, i) => !canDrawSegment(points[i], p, level)));
  }
});

test('advanced gardens need more than the ordinary free-standing dome', () => {
  for (let index = 8; index < LEVELS.length; index++) {
    const level = LEVELS[index], points = dome(level);
    if (pathLength(points) > level.ink || points.slice(1).some((p, i) => !canDrawSegment(points[i], p, level))) continue;
    const world = new RescueWorld(Matter); world.reset(index); draw(world, points);
    assert.equal(finish(world).phase, 'lose', `Level ${index + 1} must require adapting the shelter`);
  }
});

// A useless stroke must not buy enough travel time to avoid the threat.
test('an exposed first-level pet is stung within 2.5 seconds', () => {
  const world = new RescueWorld(Matter);
  draw(world, [{ x: 30, y: 80 }, { x: 75, y: 80 }]);
  const state = finish(world);
  assert.equal(state.reason, 'bee');
  assert.ok(state.elapsed < 2500, `stung at ${state.elapsed}ms`);
});

test('bees can enter the open bottom of a hanging shelter before defense ends', () => {
  const world = new RescueWorld(Matter); world.reset(5);
  draw(world, [{ x: 135, y: 480 }, { x: 135, y: 350 }, { x: 195, y: 275 }, { x: 255, y: 350 }, { x: 255, y: 480 }]);
  const state = finish(world);
  assert.equal(state.phase, 'lose');
  assert.equal(state.reason, 'bee');
  assert.ok(state.elapsed < DURATION);
});

test('a bee outside the drawn barrier triggers fear without stinging through it', () => {
  const world = new RescueWorld(Matter); draw(world, dome(world.level));
  world.spawnAt = Infinity; world.spawnBee(world.level.hives[0], 0);
  const bee = world.bees[0];
  Matter.Body.setPosition(bee, { x: 285, y: 430 });
  assert.ok(Matter.Query.ray([world.barrier], bee.position, world.pet.position, 11).length);
  world.step();
  assert.equal(world.emotion, 'scared');
  assert.equal(world.phase, 'defend');
  assert.equal(world.reason, null);
  for (let i = 0; i < 23; i++) {
    Matter.Body.setPosition(bee, { x: 330, y: 170 });
    world.step();
  }
  assert.equal(world.emotion, 'scared', 'fear briefly lingers after bees move away');
  Matter.Body.setPosition(bee, { x: 330, y: 170 }); world.step();
  assert.equal(world.emotion, 'calm');
});

import { LEVELS } from './levels.js';
import { terrainContains } from './terrain.js';
export { LEVELS };

export const WIDTH = 390;
export const HEIGHT = 560;
export const STEP = 1000 / 60;
export const LINE_WIDTH = 7;
export const PET_RADIUS = 29;
export const DURATION = 10000;
export const MAX_INK = 760;
export const SNAP_DISTANCE = 12;
export const HOOK_DISTANCE = 10;

export function distanceToSegment(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

function nearestStrokePoint(point, stroke) {
  let nearest = null, distance = Infinity;
  for (let i = 1; i < stroke.length; i++) {
    const a = stroke[i - 1], b = stroke[i], dx = b.x - a.x, dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    const p = { x: a.x + t * dx, y: a.y + t * dy }, d = Math.hypot(point.x - p.x, point.y - p.y);
    if (d < distance) { distance = d; nearest = p; }
  }
  return nearest && { point: nearest, distance };
}

export function pathLength(points) {
  return points.slice(1).reduce((n, p, i) => n + Math.hypot(p.x - points[i].x, p.y - points[i].y), 0);
}

function simplifyPath(points, tolerance = .5) {
  if (points.length < 3) return points;
  let farthest = 0, at = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const distance = distanceToSegment(points[i], points[0], points.at(-1));
    if (distance > farthest) { farthest = distance; at = i; }
  }
  if (farthest <= tolerance) return [points[0], points.at(-1)];
  return [...simplifyPath(points.slice(0, at + 1), tolerance).slice(0, -1), ...simplifyPath(points.slice(at), tolerance)];
}

export function canDrawSegment(a, b, level) {
  const margin = LINE_WIDTH / 2;
  if ([a, b].some(p => p.x < margin || p.x > WIDTH - margin || p.y < 20 || p.y > HEIGHT - margin)) return false;
  if (distanceToSegment(level.pet, a, b) < PET_RADIUS + margin + 3) return false;
  if (level.hives.some(h => distanceToSegment(h, a, b) < 36)) return false;
  const count = Math.max(1, Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) / 2));
  for (let i = 0; i <= count; i++) {
    const p = { x: a.x + (b.x - a.x) * i / count, y: a.y + (b.y - a.y) * i / count };
    if (level.platforms.some(box => terrainContains(p, box, margin - 1))) return false;
  }
  return true;
}

export function smoothPath(raw, level) {
  if (raw.length < 3) return raw.map(p => ({ ...p }));
  const result = [raw[0]];
  for (let i = 0; i < raw.length - 1; i++) {
    const a = raw[i], b = raw[i + 1];
    result.push({ x: .75 * a.x + .25 * b.x, y: .75 * a.y + .25 * b.y });
    result.push({ x: .25 * a.x + .75 * b.x, y: .25 * a.y + .75 * b.y });
  }
  result.push(raw.at(-1));
  const compact = simplifyPath(result);
  return compact.slice(1).every((p, i) => canDrawSegment(compact[i], p, level)) ? compact : raw.map(p => ({ ...p }));
}

export function closureCandidate(points, level, ink) {
  if (points.length < 4 || pathLength(points) < 60) return null;
  const first = points[0], last = points.at(-1);
  const gap = Math.hypot(first.x - last.x, first.y - last.y);
  if (gap > SNAP_DISTANCE || ink + gap > (level.ink ?? MAX_INK) || !canDrawSegment(last, first, level)) return null;
  return { point: first, gap };
}

export class RescueWorld {
  constructor(Matter) {
    this.M = Matter;
    this.engine = Matter.Engine.create({ gravity: { x: 0, y: 1, scale: .001 }, positionIterations: 8, velocityIterations: 8 });
    Matter.Events.on(this.engine, 'collisionStart', event => {
      if (this.phase !== 'defend') return;
      for (const pair of event.pairs) {
        const bodies = [pair.bodyA.parent, pair.bodyB.parent];
        if (bodies.some(b => b.label === 'pet') && bodies.some(b => b.label === 'bee')) {
          const bee = bodies.find(b => b.label === 'bee');
          this.contact = { ...bee.position };
          this.finish('lose', 'bee');
          break;
        }
      }
    });
    this.reset(0);
  }

  reset(index = this.levelIndex) {
    const { Composite, Engine, Bodies } = this.M;
    Composite.clear(this.engine.world, false);
    Engine.clear(this.engine);
    this.engine.timing.timestamp = 0;
    this.levelIndex = index % LEVELS.length;
    this.level = LEVELS[this.levelIndex];
    this.inkLimit = this.level.ink ?? MAX_INK;
    this.phase = 'draw';
    this.elapsed = 0;
    this.spawnAt = 0;
    this.ink = 0;
    this.points = [];
    this.stroke = [];
    this.drawing = false;
    this.closedStroke = false;
    this.blocked = false;
    this.barrier = null;
    this.attachments = [];
    this.bees = [];
    this.contact = null;
    this.reason = null;
    this.emotion = 'calm';
    this.emotionHold = 0;
    this.flow = null;
    this.tick = 0;
    this.platformBodies = this.level.platforms.map(p => Bodies.rectangle(p.x, p.y, p.w, p.h, { isStatic: true, label: 'ground', friction: .85, angle: p.angle || 0 }));
    this.pet = Bodies.circle(this.level.pet.x, this.level.pet.y, PET_RADIUS, { label: 'pet', friction: .85, restitution: 0 });
    // Freeze after creation so Matter retains finite mass for the release transition.
    this.M.Body.setStatic(this.pet, true);
    this.walls = [Bodies.rectangle(-12, HEIGHT / 2, 24, HEIGHT * 3, { isStatic: true, label: 'wall' }), Bodies.rectangle(WIDTH + 12, HEIGHT / 2, 24, HEIGHT * 3, { isStatic: true, label: 'wall' })];
    Composite.add(this.engine.world, [...this.platformBodies, ...this.walls, this.pet]);
  }

  begin(p) {
    if (this.phase !== 'draw' || !canDrawSegment(p, p, this.level)) { this.blocked = true; return false; }
    this.points = [{ ...p }];
    this.ink = 0;
    this.drawing = true;
    this.blocked = false;
    return true;
  }

  move(p) {
    if (!this.drawing) return;
    const last = this.points.at(-1);
    const length = Math.hypot(p.x - last.x, p.y - last.y);
    if (length < 2 || this.ink >= this.inkLimit) return;
    const allowed = Math.min(length, this.inkLimit - this.ink);
    const end = { x: last.x + (p.x - last.x) * allowed / length, y: last.y + (p.y - last.y) * allowed / length };
    if (!canDrawSegment(last, end, this.level)) { this.blocked = true; return; }
    this.blocked = false;
    // Even sampling gives long mouse moves the same geometry as slow finger moves.
    const pieces = Math.ceil(allowed / 7);
    for (let i = 1; i <= pieces; i++) this.points.push({ x: last.x + (end.x - last.x) * i / pieces, y: last.y + (end.y - last.y) * i / pieces });
    this.ink += allowed;
  }

  cancel() {
    if (this.phase !== 'draw') return;
    this.drawing = false;
    this.points = [];
    this.ink = 0;
    this.blocked = false;
  }

  drawingPath() {
    const closure = this.drawing ? closureCandidate(this.points, this.level, this.ink) : null;
    const points = closure && closure.gap > .01 ? [...this.points, closure.point] : this.points;
    return { points: smoothPath(points, this.level), closure };
  }

  hookTargets(stroke) {
    return (this.level.hooks || []).flatMap(hook => {
      const near = nearestStrokePoint(hook, stroke);
      return near && near.distance <= HOOK_DISTANCE ? [{ hook, point: near.point }] : [];
    });
  }

  release() {
    if (!this.drawing) return false;
    const shape = this.drawingPath();
    this.drawing = false;
    this.blocked = false;
    if (pathLength(this.points) < 12) { this.cancel(); return false; }
    const { Bodies, Body, Composite } = this.M;
    this.stroke = shape.points;
    this.closedStroke = !!shape.closure;
    if (shape.closure) this.ink += shape.closure.gap;
    const parts = [];
    const r = LINE_WIDTH / 2;
    for (let i = 1; i < this.stroke.length; i++) {
      const p = this.stroke[i], a = this.stroke[i - 1];
      const length = Math.hypot(p.x - a.x, p.y - a.y);
      if (length <= .1) continue;
      // One convex capsule per segment avoids stacked cap/rectangle contacts.
      const vertices = [];
      for (let j = 0; j <= 8; j++) { const angle = -Math.PI / 2 + j * Math.PI / 8; vertices.push({ x: length / 2 + Math.cos(angle) * r, y: Math.sin(angle) * r }); }
      for (let j = 0; j <= 8; j++) { const angle = Math.PI / 2 + j * Math.PI / 8; vertices.push({ x: -length / 2 + Math.cos(angle) * r, y: Math.sin(angle) * r }); }
      parts.push(Bodies.fromVertices((a.x + p.x) / 2, (a.y + p.y) / 2, vertices, { angle: Math.atan2(p.y - a.y, p.x - a.x), friction: .85 }));
    }
    this.barrier = Body.create({ parts, label: 'barrier', friction: .85, frictionStatic: 1, restitution: 0, frictionAir: .015, density: .0018 });
    const center = this.barrier.position;
    // Include each segment's offset from the compound centre. Without this term,
    // many short segments make a wide arch rotate like a tiny single segment.
    const inertia = parts.reduce((sum, part) => sum + part.inertia + 4 * part.mass * ((part.position.x - center.x) ** 2 + (part.position.y - center.y) ** 2), 0);
    Body.setInertia(this.barrier, inertia);
    this.localStroke = this.stroke.map(p => ({ x: p.x - center.x, y: p.y - center.y }));
    Composite.add(this.engine.world, this.barrier);
    for (const { hook, point } of this.hookTargets(this.stroke)) {
      const constraint = this.M.Constraint.create({ pointA: { ...hook }, bodyB: this.barrier,
        pointB: { x: point.x - center.x, y: point.y - center.y }, length: 0, stiffness: .95, damping: .15 });
      this.attachments.push({ hook, constraint });
      Composite.add(this.engine.world, constraint);
    }
    Body.setStatic(this.pet, false);
    this.phase = 'defend';
    return true;
  }

  transformedStroke() {
    if (!this.barrier) return [];
    const c = Math.cos(this.barrier.angle), s = Math.sin(this.barrier.angle);
    return this.localStroke.map(p => ({ x: this.barrier.position.x + p.x * c - p.y * s, y: this.barrier.position.y + p.x * s + p.y * c }));
  }

  spawnBee(hive, n) {
    const { Bodies, Composite } = this.M;
    const dir = hive.x > WIDTH / 2 ? -1 : 1;
    const bee = Bodies.circle(hive.x + dir * 20, hive.y + 20 + n * 2, 7, { label: 'bee', frictionAir: .04, restitution: .12, density: .002 });
    bee.home = { ...hive };
    this.bees.push(bee);
    Composite.add(this.engine.world, bee);
  }

  buildFlow(stroke) {
    const size = 14, cols = Math.ceil(WIDTH / size), rows = Math.ceil(HEIGHT / size);
    const blocked = new Uint8Array(cols * rows), cost = new Int16Array(cols * rows).fill(-1);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const p = { x: (x + .5) * size, y: (y + .5) * size };
      blocked[y * cols + x] = this.level.platforms.some(b => terrainContains(p, b, 6)) || stroke.slice(1).some((b, i) => distanceToSegment(p, stroke[i], b) < LINE_WIDTH / 2 + 7);
    }
    const tx = Math.max(0, Math.min(cols - 1, Math.floor(this.pet.position.x / size)));
    const ty = Math.max(0, Math.min(rows - 1, Math.floor(this.pet.position.y / size)));
    const queue = [ty * cols + tx]; cost[queue[0]] = 0;
    for (let k = 0; k < queue.length; k++) {
      const at = queue[k], x = at % cols, y = Math.floor(at / cols);
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const nx = x + dx, ny = y + dy, ni = ny * cols + nx;
        if (nx < 0 || nx >= cols || ny < 0 || ny >= rows || blocked[ni] || cost[ni] !== -1) continue;
        cost[ni] = cost[at] + 1; queue.push(ni);
      }
    }
    this.flow = { size, cols, rows, cost, blocked };
  }

  beeTarget(bee, i, stroke) {
    const target = this.pet.position;
    if (!this.M.Query.ray([...(this.barrier ? [this.barrier] : []), ...this.platformBodies], bee.position, target, 10).length) return target;
    const { size, cols, rows, cost } = this.flow;
    const x = Math.floor(bee.position.x / size), y = Math.floor(bee.position.y / size);
    let best = null, lowest = Infinity;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (dx && dy) continue;
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
      const n = cost[ny * cols + nx];
      if (n >= 0 && n < lowest) { lowest = n; best = { x: (nx + .5) * size, y: (ny + .5) * size }; }
    }
    if (best) return best;
    const surface = nearestStrokePoint(bee.position, stroke);
    if (surface && surface.distance < 28 && surface.distance > .1) {
      const nx = (bee.position.x - surface.point.x) / surface.distance;
      const ny = (bee.position.y - surface.point.y) / surface.distance;
      const direction = i % 2 ? 1 : -1;
      return { x: bee.position.x - ny * 24 * direction - nx * 7,
        y: bee.position.y + nx * 24 * direction - ny * 7 };
    }
    return { x: target.x + Math.sin(this.elapsed / 430 + i * 2.2) * 15, y: target.y + Math.cos(this.elapsed / 570 + i) * 10 };
  }

  beeVelocity(bee, i, stroke) {
    const target = this.beeTarget(bee, i, stroke);
    const dx = target.x - bee.position.x, dy = target.y - bee.position.y;
    const d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    // Fixed per-bee phases keep the flock lively without randomising replays.
    const sway = Math.sin(this.elapsed / 230 + i * 2.399) * .3 + Math.sin(this.elapsed / 490 + i * 1.7) * .12;
    let vx = ux * 2.35 - uy * sway, vy = uy * 2.35 + ux * sway;
    for (let j = 0; j < this.bees.length; j++) {
      if (i === j) continue;
      const other = this.bees[j], sx = bee.position.x - other.position.x, sy = bee.position.y - other.position.y;
      const distance = Math.hypot(sx, sy);
      if (distance > .1 && distance < 28) {
        const strength = (1 - distance / 28) * 1.45;
        vx += sx / distance * strength; vy += sy / distance * strength;
      }
    }
    const speed = Math.hypot(vx, vy);
    if (speed > 2.6) { vx *= 2.6 / speed; vy *= 2.6 / speed; }
    return { x: vx, y: vy };
  }

  finish(phase, reason) {
    if (this.phase !== 'defend') return;
    this.phase = phase;
    this.reason = reason;
    this.emotion = phase === 'win' ? 'happy' : reason === 'bee' ? 'stung' : 'scared';
  }

  step() {
    if (this.phase !== 'defend') return;
    const { Body, Engine, Query } = this.M;
    const stroke = this.transformedStroke();
    if (this.tick++ % 10 === 0 || !this.flow) this.buildFlow(stroke);
    if (this.elapsed >= this.spawnAt && this.bees.length < 12) {
      this.level.hives.forEach((h, i) => this.spawnBee(h, i));
      this.spawnAt += 520;
    }
    let near = false, exposed = false;
    this.bees.forEach((bee, i) => {
      const velocity = this.beeVelocity(bee, i, stroke);
      Body.applyForce(bee, bee.position, { x: (velocity.x - bee.velocity.x) * bee.mass * .0005,
        y: (velocity.y - bee.velocity.y) * bee.mass * .0005 - bee.mass * this.engine.gravity.scale });
      const v = Math.hypot(bee.velocity.x, bee.velocity.y);
      if (v > 3.1) Body.setVelocity(bee, { x: bee.velocity.x / v * 3.1, y: bee.velocity.y / v * 3.1 });
      const distance = Math.hypot(bee.position.x - this.pet.position.x, bee.position.y - this.pet.position.y);
      if (distance < 125) near = true;
      if (distance < 110 && !Query.ray([...(this.barrier ? [this.barrier] : []), ...this.platformBodies], bee.position, this.pet.position, 11).length) exposed = true;
    });
    if (exposed) this.emotionHold = 24;
    else this.emotionHold = Math.max(0, this.emotionHold - 1);
    this.emotion = this.emotionHold > 0 ? 'scared' : near ? 'alert' : 'calm';
    Engine.update(this.engine, STEP);
    this.elapsed += STEP;
    if (this.pet.position.y > HEIGHT + PET_RADIUS) this.finish('lose', 'fall');
    // A collision in the final simulation step takes priority over timeout success.
    if (this.phase === 'defend' && this.elapsed + .001 >= DURATION) this.finish('win', 'safe');
  }

  snapshot() {
    return { phase: this.phase, emotion: this.emotion, reason: this.reason, elapsed: Math.round(this.elapsed), ink: Math.round(this.ink),
      petCount: this.M.Composite.allBodies(this.engine.world).filter(b => b.label === 'pet').length,
      bodyCount: this.M.Composite.allBodies(this.engine.world).length, beeCount: this.bees.length,
      lineWidth: LINE_WIDTH, level: this.levelIndex + 1, drawing: this.drawing, closedStroke: this.closedStroke,
      inkLimit: this.inkLimit, attachedHooks: this.attachments.length };
  }
}

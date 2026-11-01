export function terrainContains(point, box, margin = 0) {
  const angle = box.angle || 0, dx = point.x - box.x, dy = point.y - box.y;
  const x = dx * Math.cos(angle) + dy * Math.sin(angle);
  const y = -dx * Math.sin(angle) + dy * Math.cos(angle);
  return Math.abs(x) < box.w / 2 + margin && Math.abs(y) < box.h / 2 + margin;
}

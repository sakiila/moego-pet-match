import { RESCUE_LEVEL_COUNT, type RescueProgress } from '../../api/rescue';
export { RESCUE_LEVEL_COUNT, type RescueProgress } from '../../api/rescue';
type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;
const empty = (): RescueProgress => ({ version: 1, currentLevel: 1, completedLevels: [] });
const key = (playerId: string) => `pet-match.rescue.v1:${playerId}`;
const pendingKey = (playerId: string) => `pet-match.rescue.pending.v1:${playerId}`;
const level = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= RESCUE_LEVEL_COUNT;

function parse(value: unknown): RescueProgress | null {
  if (!value || typeof value !== 'object') return null;
  const p = value as Record<string, unknown>;
  if (p.version !== 1 || !level(p.currentLevel) || !Array.isArray(p.completedLevels) || p.completedLevels.length > 64 || !p.completedLevels.every(level)) return null;
  return { version: 1, currentLevel: p.currentLevel, completedLevels: [...new Set(p.completedLevels as number[])].sort((a, b) => a - b) };
}

export function decodeProgressMessage(data: unknown, token: string): RescueProgress | null {
  if (!data || typeof data !== 'object') return null;
  const message = data as Record<string, unknown>;
  return message.type === 'pet-rescue:progress' && message.token === token ? parse(message.progress) : null;
}

export function loadRescueProgress(playerId: string, storage?: StorageLike): RescueProgress {
  try {
    const raw = (storage ?? window.localStorage).getItem(key(playerId));
    return raw && raw.length < 2048 ? parse(JSON.parse(raw)) ?? empty() : empty();
  } catch { return empty(); }
}

export function saveRescueProgress(playerId: string, value: RescueProgress, storage?: StorageLike): boolean {
  try {
    const target = storage ?? window.localStorage, previous = loadRescueProgress(playerId, target);
    const parsed = parse(value); if (!parsed) return false;
    parsed.completedLevels = [...new Set([...previous.completedLevels, ...parsed.completedLevels])].sort((a, b) => a - b);
    target.setItem(key(playerId), JSON.stringify(parsed)); return true;
  } catch { return false; }
}

export function mergeRescueProgress(a: RescueProgress, b: RescueProgress, currentLevel = b.currentLevel): RescueProgress {
  return { version: 1, currentLevel, completedLevels: [...new Set([...a.completedLevels, ...b.completedLevels])].sort((x, y) => x - y) };
}

export function sameRescueProgress(a: RescueProgress, b: RescueProgress): boolean {
  return a.currentLevel === b.currentLevel && a.completedLevels.length === b.completedLevels.length && a.completedLevels.every((n, i) => n === b.completedLevels[i]);
}

export function loadPendingRescueProgress(playerId: string, storage?: StorageLike): RescueProgress | null {
  try {
    const raw = (storage ?? window.localStorage).getItem(pendingKey(playerId));
    return raw && raw.length < 2048 ? parse(JSON.parse(raw)) : null;
  } catch { return null; }
}

export function savePendingRescueProgress(playerId: string, progress: RescueProgress, storage?: StorageLike): boolean {
  try { (storage ?? window.localStorage).setItem(pendingKey(playerId), JSON.stringify(progress)); return true; } catch { return false; }
}

export function clearPendingRescueProgress(playerId: string, sent: RescueProgress, storage?: StorageLike & Pick<Storage, 'removeItem'>): boolean {
  try {
    const target = storage ?? window.localStorage;
    const current = loadPendingRescueProgress(playerId, target);
    // 其他标签页写入了更新的待同步内容时，不清除它。
    if (current && sameRescueProgress(current, sent)) target.removeItem(pendingKey(playerId));
    return true;
  } catch { return false; }
}

import { describe, expect, it } from 'vitest';
import { clearPendingRescueProgress, decodeProgressMessage, loadPendingRescueProgress, loadRescueProgress, savePendingRescueProgress, saveRescueProgress } from './progress';

function memory() {
  const map = new Map<string, string>();
  return { getItem: (key: string) => map.get(key) ?? null, setItem: (key: string, value: string) => { map.set(key, value); }, removeItem: (key: string) => { map.delete(key); }, map };
}
describe('一笔护崽本机进度', () => {
  it('只接受当前游戏窗口令牌的合法关卡进度', () => {
    const data = { type: 'pet-rescue:progress', token: 'current', progress: { version: 1, currentLevel: 6, completedLevels: [1, 2, 2, 4] } };
    expect(decodeProgressMessage(data, 'current')).toEqual({ version: 1, currentLevel: 6, completedLevels: [1, 2, 4] });
    expect(decodeProgressMessage(data, 'other')).toBeNull();
    expect(decodeProgressMessage({ ...data, progress: { ...data.progress, completedLevels: [0, 13] } }, 'current')).toBeNull();
    expect(decodeProgressMessage({ ...data, progress: { ...data.progress, currentLevel: NaN } }, 'current')).toBeNull();
  });
  it('按登录身份隔离，保存后可恢复，损坏数据安全退回第一关', () => {
    const storage = memory();
    const progress = { version: 1 as const, currentLevel: 4, completedLevels: [1, 3] };
    expect(saveRescueProgress('alice', progress, storage)).toBe(true);
    expect(loadRescueProgress('alice', storage)).toEqual(progress);
    expect(loadRescueProgress('bob', storage)).toEqual({ version: 1, currentLevel: 1, completedLevels: [] });
    storage.map.set('pet-match.rescue.v1:alice', '{broken');
    expect(loadRescueProgress('alice', storage).completedLevels).toEqual([]);
  });
  it('乱序消息不会抹掉已完成的关卡，存储不可用不阻止游玩', () => {
    const storage = memory();
    saveRescueProgress('alice', { version: 1, currentLevel: 4, completedLevels: [1, 2, 3] }, storage);
    saveRescueProgress('alice', { version: 1, currentLevel: 2, completedLevels: [1] }, storage);
    expect(loadRescueProgress('alice', storage).completedLevels).toEqual([1, 2, 3]);
    const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
    expect(saveRescueProgress('alice', { version: 1, currentLevel: 1, completedLevels: [] }, broken)).toBe(false);
    expect(loadRescueProgress('alice', broken).currentLevel).toBe(1);
  });
  it('保留旧八关记录，并保存恢复新增的第九至十二关', () => {
    const storage = memory();
    storage.map.set('pet-match.rescue.v1:alice', JSON.stringify({ version: 1, currentLevel: 8, completedLevels: [1, 2, 3, 4, 5, 6, 7, 8] }));
    expect(loadRescueProgress('alice', storage).completedLevels).toHaveLength(8);
    expect(saveRescueProgress('alice', { version: 1, currentLevel: 9, completedLevels: [9] }, storage)).toBe(true);
    expect(loadRescueProgress('alice', storage).completedLevels).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(saveRescueProgress('alice', { version: 1, currentLevel: 12, completedLevels: [10, 11, 12] }, storage)).toBe(true);
    const last = loadRescueProgress('alice', storage);
    expect(last.currentLevel).toBe(12); expect(last.completedLevels).toHaveLength(12);
    expect(decodeProgressMessage({ type: 'pet-rescue:progress', token: 'current', progress: last }, 'current')).toEqual(last);
    expect(saveRescueProgress('alice', { ...last, currentLevel: 13 }, storage)).toBe(false);
    expect(loadRescueProgress('bob', storage).completedLevels).toEqual([]);
  });
  it('较早请求的回执不清除其他标签页写入的新待同步记录', () => {
    const storage = memory();
    const sent = { version: 1 as const, currentLevel: 2, completedLevels: [1] };
    const newer = { version: 1 as const, currentLevel: 3, completedLevels: [1, 2] };
    savePendingRescueProgress('alice', newer, storage);
    expect(clearPendingRescueProgress('alice', sent, storage)).toBe(true);
    expect(loadPendingRescueProgress('alice', storage)).toEqual(newer);
    clearPendingRescueProgress('alice', newer, storage);
    expect(loadPendingRescueProgress('alice', storage)).toBeNull();
  });
});

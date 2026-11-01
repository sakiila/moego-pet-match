import { afterEach, describe, expect, it, vi } from 'vitest';
import type { RescueCloudProgress, RescueProgress } from '../../api/rescue';
import { ApiError } from '../../api/client';
import { RescueProgressStore, type RescueProgressTransport } from './cloudSync';
import { loadPendingRescueProgress, loadRescueProgress, savePendingRescueProgress, saveRescueProgress } from './progress';

const progress = (currentLevel: number, completedLevels: number[] = []): RescueProgress => ({ version: 1, currentLevel, completedLevels });
const cloud = (value: RescueProgress, updatedAt: string | null = '2026-11-01T00:00:00.000Z'): RescueCloudProgress => ({ progress: value, updatedAt });
function memory() {
  const values = new Map<string, string>();
  return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); }, removeItem: (key: string) => { values.delete(key); } };
}
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}
const stores: RescueProgressStore[] = [];
function create(transport: RescueProgressTransport, storage = memory(), id = 'alice') {
  const store = new RescueProgressStore(id, transport, storage);
  stores.push(store);
  return store;
}
afterEach(() => { stores.splice(0).forEach(store => store.stop()); vi.useRealTimers(); });

describe('护崽云存档同步', () => {
  it('新设备从云端恢复，不用默认第一关覆盖已有存档', async () => {
    const saved = cloud(progress(7, [1, 2, 3, 4, 5, 6]));
    const transport = { load: vi.fn().mockResolvedValue(saved), save: vi.fn() };
    const cache = memory(), store = create(transport, cache);
    await store.synchronize();
    expect(store.getSnapshot()).toMatchObject({ progress: saved.progress, ready: true, status: 'saved' });
    expect(transport.save).not.toHaveBeenCalled();
    expect(loadRescueProgress('alice', cache)).toEqual(saved.progress);
  });
  it('旧本机记录与云端已通关关卡合并，首次迁入未同步内容', async () => {
    const cache = memory(); saveRescueProgress('alice', progress(4, [1, 2]), cache);
    const transport = { load: vi.fn().mockResolvedValue(cloud(progress(3, [1]))), save: vi.fn(async p => cloud(p)) };
    const store = create(transport, cache); await store.synchronize();
    expect(transport.save).toHaveBeenCalledWith(progress(4, [1, 2]));
    expect(loadPendingRescueProgress('alice', cache)).toBeNull();
  });
  it('无云记录时迁入旧的当前关卡，即使尚未过关', async () => {
    const cache = memory(); saveRescueProgress('alice', progress(9), cache);
    const transport = { load: vi.fn().mockResolvedValue(cloud(progress(1), null)), save: vi.fn(async p => cloud(p)) };
    await create(transport, cache).synchronize();
    expect(transport.save).toHaveBeenCalledWith(progress(9));
  });
  it('离线主动选择较早关卡时保留这次选择，完成记录仍取并集', async () => {
    const cache = memory();
    saveRescueProgress('alice', progress(3, [1, 2]), cache);
    savePendingRescueProgress('alice', progress(2, [1, 2]), cache);
    const transport = { load: vi.fn().mockResolvedValue(cloud(progress(7, [1, 2, 3, 4, 5, 6]))), save: vi.fn(async p => cloud(p)) };
    const store = create(transport, cache); await store.synchronize();
    expect(store.getSnapshot().progress).toEqual(progress(2, [1, 2, 3, 4, 5, 6]));
  });
  it('断网后保留待同步记录，关闭再打开仍能补传', async () => {
    const cache = memory();
    const offline = create({ load: vi.fn().mockRejectedValue(new Error('offline')), save: vi.fn() }, cache);
    await offline.synchronize();
    expect(offline.getSnapshot()).toMatchObject({ ready: true, status: 'offline' });
    offline.commit(progress(5, [1, 2, 3, 4])); await offline.synchronize(); offline.stop();
    expect(loadPendingRescueProgress('alice', cache)).toEqual(progress(5, [1, 2, 3, 4]));
    const transport = { load: vi.fn().mockResolvedValue(cloud(progress(3, [1, 2, 8]))), save: vi.fn(async p => cloud(p)) };
    const online = create(transport, cache); await online.synchronize();
    expect(online.getSnapshot().progress).toEqual(progress(5, [1, 2, 3, 4, 8]));
    expect(loadPendingRescueProgress('alice', cache)).toBeNull();
  });
  it('上传串行，较早回执不会覆盖较新的本机选择', async () => {
    const first = deferred<RescueCloudProgress>(), second = deferred<RescueCloudProgress>();
    const transport = { load: vi.fn().mockResolvedValue(cloud(progress(1))), save: vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise) };
    const store = create(transport); await store.synchronize();
    store.commit(progress(2, [1])); await vi.waitFor(() => expect(transport.save).toHaveBeenCalledTimes(1));
    store.commit(progress(3, [1, 2]));
    expect(transport.save).toHaveBeenCalledTimes(1);
    first.resolve(cloud(progress(2, [1, 7])));
    await vi.waitFor(() => expect(transport.save).toHaveBeenCalledTimes(2));
    expect(store.getSnapshot().progress).toEqual(progress(3, [1, 2, 7]));
    second.resolve(cloud(progress(3, [1, 2, 7]))); await store.synchronize();
    expect(store.getSnapshot().status).toBe('saved');
  });
  it('读取中发生的新操作优先保留，仍合并另一设备完成的关卡', async () => {
    const loading = deferred<RescueCloudProgress>();
    const transport = { load: vi.fn().mockReturnValue(loading.promise), save: vi.fn(async p => cloud(p)) };
    const store = create(transport), syncing = store.synchronize();
    store.commit(progress(4, [1, 2, 3])); loading.resolve(cloud(progress(7, [5, 6]))); await syncing;
    expect(store.getSnapshot().progress).toEqual(progress(4, [1, 2, 3, 5, 6]));
  });
  it('重新进入等待旧请求后重新读取，不使用旧设备的缓存关卡', async () => {
    const stale = deferred<RescueCloudProgress>();
    const load = vi.fn().mockResolvedValueOnce(cloud(progress(2, [1]))).mockReturnValueOnce(stale.promise).mockResolvedValueOnce(cloud(progress(4, [1, 3])));
    const store = create({ load, save: vi.fn() }); await store.synchronize();
    const oldRequest = store.synchronize(); const fresh = store.refresh();
    stale.resolve(cloud(progress(2, [1]))); await oldRequest; await fresh;
    expect(load).toHaveBeenCalledTimes(3);
    expect(store.getSnapshot().progress).toEqual(progress(4, [1, 3]));
  });
  it('同一次离线读取失败后直接使用备份，不连续等待两次超时', async () => {
    const load = vi.fn().mockRejectedValue(new Error('offline'));
    const store = create({ load, save: vi.fn() });
    const loading = store.synchronize(); await store.refresh(); await loading;
    expect(load).toHaveBeenCalledTimes(1); expect(store.getSnapshot().ready).toBe(true);
  });
  it('服务端已写入但回执丢失时可重试，不丢记录', async () => {
    let remote = cloud(progress(1)); let lost = true;
    const cache = memory();
    const transport = { load: vi.fn(async () => remote), save: vi.fn(async p => { remote = cloud(p); if (lost) { lost = false; throw new Error('response lost'); } return remote; }) };
    const store = create(transport, cache); await store.synchronize(); store.commit(progress(2, [1])); await store.synchronize();
    expect(store.getSnapshot().status).toBe('offline'); expect(loadPendingRescueProgress('alice', cache)).not.toBeNull();
    await store.synchronize(); expect(store.getSnapshot().status).toBe('saved'); expect(remote.progress).toEqual(progress(2, [1]));
  });
  it('失败后定时重试，存储不可用时不谎称已有本机备份', async () => {
    vi.useFakeTimers();
    const load = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(cloud(progress(6, [1, 2])));
    const store = create({ load, save: vi.fn() }); await store.synchronize();
    await vi.advanceTimersByTimeAsync(5_000); expect(store.getSnapshot().status).toBe('saved');
    const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };
    const unavailable = create({ load: vi.fn().mockRejectedValue(new Error('offline')), save: vi.fn() }, broken);
    await unavailable.synchronize(); expect(unavailable.getSnapshot()).toMatchObject({ status: 'unsaved', localError: true, ready: true });
  });
  it('退出旧身份后忽略迟到的回执，不把记录串到新身份', async () => {
    const cache = memory(), loading = deferred<RescueCloudProgress>();
    const old = create({ load: () => loading.promise, save: vi.fn() }, cache); const pending = old.synchronize(); old.stop(); loading.resolve(cloud(progress(12, [1, 12]))); await pending;
    const next = create({ load: async () => cloud(progress(1), null), save: vi.fn() }, cache, 'bob'); await next.synchronize();
    expect(next.getSnapshot().progress).toEqual(progress(1)); expect(loadRescueProgress('alice', cache)).toEqual(progress(1));
  });
  it('只由活跃身份处理会话失效，旧身份的迟到错误不会影响新身份', async () => {
    const onUnauthorized = vi.fn();
    const live = create({ load: vi.fn().mockRejectedValue(new ApiError('unauthorized')), save: vi.fn(), onUnauthorized });
    await live.synchronize(); expect(onUnauthorized).toHaveBeenCalledTimes(1);
    const later = deferred<RescueCloudProgress>();
    const old = create({ load: () => later.promise.then(() => { throw new ApiError('unauthorized'); }), save: vi.fn(), onUnauthorized });
    const pending = old.synchronize(); old.stop(); later.resolve(cloud(progress(1))); await pending;
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });
});

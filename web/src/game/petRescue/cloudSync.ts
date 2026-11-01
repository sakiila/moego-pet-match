import type { RescueCloudProgress, RescueProgress } from '../../api/rescue';
import { ApiError } from '../../api/client';
import { clearPendingRescueProgress, loadPendingRescueProgress, loadRescueProgress, mergeRescueProgress, sameRescueProgress, savePendingRescueProgress, saveRescueProgress } from './progress';

export type RescueSaveStatus = 'syncing' | 'saved' | 'offline' | 'unsaved';
export interface RescueCloudSnapshot {
  progress: RescueProgress;
  ready: boolean;
  status: RescueSaveStatus;
  localError: boolean;
}
export interface RescueProgressTransport {
  load(): Promise<RescueCloudProgress>;
  save(progress: RescueProgress): Promise<RescueCloudProgress>;
  onUnauthorized?(): void;
}
type Cache = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** 登录身份的同步队列；离开游戏页面后仍能上传或重试。 */
export class RescueProgressStore {
  private snapshot: RescueCloudSnapshot;
  private listeners = new Set<() => void>();
  private active = true;
  private dirty: boolean;
  private generation = 0;
  private inFlight: Promise<void> | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(readonly playerId: string, private transport: RescueProgressTransport, private storage?: Cache) {
    const local = loadRescueProgress(playerId, storage);
    const pending = loadPendingRescueProgress(playerId, storage);
    this.dirty = !!pending;
    this.snapshot = { progress: pending ? mergeRescueProgress(local, pending) : local, ready: false, status: 'syncing', localError: false };
  }

  getSnapshot = () => this.snapshot;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  start() { this.active = true; void this.synchronize(); }
  stop() { this.active = false; this.clearRetry(); }

  commit(next: RescueProgress) {
    if (!this.active) return;
    const progress = mergeRescueProgress(this.snapshot.progress, next);
    if (sameRescueProgress(progress, this.snapshot.progress)) {
      if (this.dirty) void this.synchronize();
      return;
    }
    this.generation++;
    this.dirty = true;
    const localError = !this.backup(progress, true);
    this.publish({ progress, localError, status: 'syncing' });
    void this.synchronize();
  }

  synchronize = (): Promise<void> => {
    if (!this.active) return Promise.resolve();
    if (this.inFlight) return this.inFlight;
    this.clearRetry();
    this.publish({ status: 'syncing' });
    this.inFlight = this.run().finally(() => { this.inFlight = null; });
    return this.inFlight;
  };

  /** 进入游戏时等旧请求结束，再读取一次，不能拿旧回执初始化棋盘。 */
  refresh = async (): Promise<void> => {
    if (this.inFlight) {
      await this.inFlight;
      if (this.snapshot.status === 'offline' || this.snapshot.status === 'unsaved') return;
    }
    await this.synchronize();
  };

  private async run() {
    try {
      const remote = await this.transport.load();
      if (!this.active) return;
      const local = mergeRescueProgress(this.snapshot.progress, loadRescueProgress(this.playerId, this.storage), this.snapshot.progress.currentLevel);
      const unseen = local.completedLevels.some(level => !remote.progress.completedLevels.includes(level));
      const localWins = this.dirty || remote.updatedAt === null || unseen;
      const progress = mergeRescueProgress(local, remote.progress, localWins ? local.currentLevel : remote.progress.currentLevel);
      this.dirty ||= !sameRescueProgress(progress, remote.progress);
      const localError = !this.backup(progress, this.dirty);
      this.publish({ progress, localError, ready: true, status: this.dirty ? 'syncing' : 'saved' });

      while (this.active && this.dirty) {
        const sent = this.snapshot.progress;
        const generation = this.generation;
        const saved = await this.transport.save(sent);
        if (!this.active) return;
        const newer = generation !== this.generation;
        const merged = newer ? mergeRescueProgress(saved.progress, this.snapshot.progress) : mergeRescueProgress(sent, saved.progress);
        this.dirty = newer;
        const backedUp = this.backup(merged, newer);
        const cleared = newer || clearPendingRescueProgress(this.playerId, sent, this.storage);
        this.publish({ progress: merged, localError: !backedUp || !cleared, status: newer ? 'syncing' : 'saved' });
      }
    } catch (error) {
      if (!this.active) return;
      const localError = !this.backup(this.snapshot.progress, this.dirty);
      this.publish({ ready: true, localError, status: localError ? 'unsaved' : 'offline' });
      if (error instanceof ApiError && error.kind === 'unauthorized') {
        this.transport.onUnauthorized?.();
        return;
      }
      this.retryTimer = setTimeout(() => { this.retryTimer = null; void this.synchronize(); }, 5_000);
    }
  }

  private backup(progress: RescueProgress, pending: boolean): boolean {
    const cached = saveRescueProgress(this.playerId, progress, this.storage);
    const queued = !pending || savePendingRescueProgress(this.playerId, progress, this.storage);
    return cached && queued;
  }
  private publish(patch: Partial<RescueCloudSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch };
    this.listeners.forEach(listener => listener());
  }
  private clearRetry() {
    if (this.retryTimer !== null) clearTimeout(this.retryTimer);
    this.retryTimer = null;
  }
}

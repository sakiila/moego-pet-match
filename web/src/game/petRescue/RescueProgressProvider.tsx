import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { api } from '../../api/client';
import { RescueProgressStore } from './cloudSync';

const Context = createContext<RescueProgressStore | null>(null);
const noSubscribe = () => () => {};
const noSnapshot = () => null;

export function RescueProgressProvider({ playerId, children }: { playerId?: string; children: ReactNode }) {
  const store = useMemo(() => playerId ? new RescueProgressStore(playerId, {
    load: () => api.getRescueProgress(playerId),
    save: progress => api.saveRescueProgress(playerId, progress),
    onUnauthorized: () => window.dispatchEvent(new Event('pet-match:login-required')),
  }) : null, [playerId]);
  useEffect(() => {
    if (!store) return;
    store.start();
    const retry = () => { void store.synchronize(); };
    window.addEventListener('online', retry);
    window.addEventListener('focus', retry);
    return () => {
      window.removeEventListener('online', retry);
      window.removeEventListener('focus', retry);
      store.stop();
    };
  }, [store]);
  return <Context.Provider value={store}>{children}</Context.Provider>;
}

/** Gallery 无账号 Provider，保持原本机 / 示例模式，不调用业务接口。 */
export function useRescueCloudProgress(playerId: string, refreshOnMount = true) {
  const context = useContext(Context);
  const store = context?.playerId === playerId ? context : null;
  const snapshot = useSyncExternalStore(store?.subscribe ?? noSubscribe, store?.getSnapshot ?? noSnapshot, noSnapshot);
  useEffect(() => { if (store && refreshOnMount) void store.refresh(); }, [store, refreshOnMount]);
  return store && snapshot ? { store, snapshot } : null;
}

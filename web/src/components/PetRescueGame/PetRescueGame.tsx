import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { zh } from '../../i18n/zh';
import { useI18n, type MessageKey } from '../../i18n';
import { decodeProgressMessage, loadRescueProgress, mergeRescueProgress, sameRescueProgress, saveRescueProgress, type RescueProgress } from '../../game/petRescue/progress';
import { useRescueCloudProgress } from '../../game/petRescue/RescueProgressProvider';
import type { RescueProgressStore, RescueSaveStatus } from '../../game/petRescue/cloudSync';
import { Button } from '../../ui/primitives/Button';
import { Sheet } from '../../ui/primitives/Sheet';
import { Icon } from '../../ui/primitives/Icon';
import { StatusMessage } from '../StatusMessage/StatusMessage';
import styles from './PetRescueGame.module.css';

const MESSAGE_KEYS = (Object.keys(zh) as MessageKey[]).filter(key => key.startsWith('rescue.'));
type Status = 'loading' | 'ready' | 'error';

export function PetRescueShell({ status, savingFailed = false, onBack, onRetry, children }: {
  status: Status; savingFailed?: boolean; onBack: () => void; onRetry: () => void; children?: ReactNode;
}) {
  const { t, locale } = useI18n();
  return <main className={styles.root} lang={locale}>
    <header className={styles.header}>
      <button className={styles.back} type="button" aria-label={t('rescue.back')} onClick={onBack}>
        <Icon name="back" size={24} /><span>{t('rescue.back')}</span>
      </button>
      <h1 className={styles.title}>{t('rescue.title')}</h1>
    </header>
    {savingFailed && <div className={styles.notice}><StatusMessage tone="error" text={t('rescue.save_failed')} /></div>}
    <div className={styles.stage}>
      {children}
      {status !== 'ready' && <div className={styles.status}>
        <StatusMessage tone={status === 'error' ? 'error' : 'info'} text={t(status === 'error' ? 'rescue.load_error' : 'rescue.loading')}
          actionLabel={status === 'error' ? t('rescue.retry') : undefined} onAction={status === 'error' ? onRetry : undefined} />
      </div>}
    </div>
  </main>;
}

interface PetRescueGameProps {
  playerId: string; petName: string; onBack: () => void; initialProgress?: RescueProgress; persist?: boolean;
  /** 无账号 Provider 的陈列页可展示同步状态，不访问云存档接口。 */
  saveStatus?: RescueSaveStatus;
}

export function PetRescueGame(props: PetRescueGameProps) {
  const cloud = useRescueCloudProgress(props.playerId, false);
  const store = cloud?.store;
  const [prepared, setPrepared] = useState<{ store: RescueProgressStore; progress: RescueProgress } | null>(null);
  useEffect(() => {
    if (!store) return;
    let cancelled = false;
    void Promise.resolve().then(() => store.refresh()).then(() => {
      if (!cancelled) setPrepared({ store, progress: store.getSnapshot().progress });
    });
    return () => { cancelled = true; };
  }, [store]);
  if (store && prepared?.store !== store) return <PetRescueShell status="loading" onBack={props.onBack} onRetry={store.refresh} />;
  return <ReadyPetRescueGame key={props.playerId} {...props}
    initialProgress={props.initialProgress ?? (prepared?.store === store ? prepared?.progress : cloud?.snapshot.progress)}
    sync={cloud?.store} cloudProgress={cloud?.snapshot.progress} saveStatus={cloud?.snapshot.status ?? props.saveStatus} backupFailed={cloud?.snapshot.localError} />;
}

/** iframe 管画线与物理，账号 Provider 管云存档；准备好初始进度后才初始化游戏。 */
function ReadyPetRescueGame({ playerId, petName, onBack, initialProgress, persist = true, sync, cloudProgress, saveStatus, backupFailed }: PetRescueGameProps & {
  sync?: RescueProgressStore; cloudProgress?: RescueProgress; saveStatus?: RescueSaveStatus; backupFailed?: boolean;
}) {
  const { t, locale } = useI18n();
  const frame = useRef<HTMLIFrameElement>(null);
  const [startingProgress] = useState(() => initialProgress ?? loadRescueProgress(playerId));
  const progress = useRef<RescueProgress>(startingProgress);
  const [status, setStatus] = useState<Status>('loading');
  const [savingFailed, setSavingFailed] = useState(false);
  const [active, setActive] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const token = useMemo(() => crypto.randomUUID(), [attempt]);
  const latestSaveStatus = useRef<RescueSaveStatus | 'local'>(saveStatus ?? 'local');
  const messages = useMemo(() => Object.fromEntries(MESSAGE_KEYS.map(key => [key, t(key)])), [t, locale]);
  const pause = useCallback((paused: boolean) => {
    frame.current?.contentWindow?.postMessage({ type: 'pet-rescue:pause', token, paused }, '*');
  }, [token]);
  const closeExit = useCallback(() => { setLeaving(false); pause(false); }, [pause]);

  useEffect(() => {
    if (cloudProgress) progress.current = mergeRescueProgress(progress.current, cloudProgress, progress.current.currentLevel);
  }, [cloudProgress]);
  useEffect(() => {
    latestSaveStatus.current = saveStatus ?? 'local';
    frame.current?.contentWindow?.postMessage({ type: 'pet-rescue:save-status', token, status: latestSaveStatus.current }, '*');
  }, [saveStatus, token]);

  useEffect(() => {
    setStatus('loading'); setActive(false);
    const timeout = window.setTimeout(() => setStatus('error'), 15000);
    const receive = (event: MessageEvent<unknown>) => {
      const target = frame.current?.contentWindow;
      if (!target || event.source !== target || !event.data || typeof event.data !== 'object') return;
      const data = event.data as Record<string, unknown>;
      if (data.type === 'pet-rescue:ready') {
        target.postMessage({ type: 'pet-rescue:init', token, locale, messages, petName, progress: progress.current, saveStatus: latestSaveStatus.current }, '*');
        return;
      }
      if (data.token !== token) return;
      if (data.type === 'pet-rescue:loaded') {
        clearTimeout(timeout); setStatus('ready');
        target.postMessage({ type: 'pet-rescue:save-status', token, status: latestSaveStatus.current }, '*');
      }
      if (data.type === 'pet-rescue:error') { clearTimeout(timeout); setStatus('error'); }
      if (data.type === 'pet-rescue:state' && typeof data.active === 'boolean') setActive(data.active);
      const next = decodeProgressMessage(data, token);
      if (next) {
        const merged = mergeRescueProgress(progress.current, next);
        const changed = !sameRescueProgress(progress.current, merged);
        progress.current = merged;
        if (persist) {
          if (sync) { if (changed) sync.commit(merged); }
          else setSavingFailed(!saveRescueProgress(playerId, merged));
        }
      }
    };
    window.addEventListener('message', receive);
    return () => { clearTimeout(timeout); window.removeEventListener('message', receive); };
  }, [token, locale, messages, petName, playerId, persist, sync]);

  return <>
    <PetRescueShell status={status} savingFailed={savingFailed || backupFailed} onRetry={() => setAttempt(value => value + 1)}
      onBack={() => { if (active) { setLeaving(true); pause(true); } else onBack(); }}>
      <iframe ref={frame} key={`${locale}:${attempt}`} className={styles.frame} title={t('rescue.title')}
        src="/mini-games/pet-rescue/index.html" sandbox="allow-scripts" referrerPolicy="no-referrer" />
    </PetRescueShell>
    <Sheet open={leaving} label={t('rescue.exit_title')} closeLabel={t('action.close')} onClose={closeExit} trapFocus>
      <div className={styles.exit}>
        <h2>{t('rescue.exit_title')}</h2><p>{t('rescue.exit_body')}</p>
        <Button onClick={closeExit}>{t('rescue.resume')}</Button>
        <Button variant="secondary" onClick={onBack}>{t('rescue.leave')}</Button>
      </div>
    </Sheet>
  </>;
}

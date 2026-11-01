import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import type { SalonCloseResult, SalonProgress, SalonTicket } from '../api/salon';
import { BrandHeader } from '../components/BrandHeader/BrandHeader';
import { SalonBanner } from '../components/SalonBanner/SalonBanner';
import { SalonDaySummary } from '../components/SalonDaySummary/SalonDaySummary';
import { SalonDragGhost } from '../components/SalonDragGhost/SalonDragGhost';
import { SalonFloor } from '../components/SalonFloor/SalonFloor';
import { SalonGoalBar } from '../components/SalonGoalBar/SalonGoalBar';
import { SalonStation, type SalonStationState } from '../components/SalonStation/SalonStation';
import { SalonStatusBar } from '../components/SalonStatusBar/SalonStatusBar';
import { SalonUpgradeCard } from '../components/SalonUpgradeCard/SalonUpgradeCard';
import { SalonWaitingBench } from '../components/SalonWaitingBench/SalonWaitingBench';
import { StatusMessage } from '../components/StatusMessage/StatusMessage';
import { StickyActions } from '../components/StickyActions/StickyActions';
import { SALON, type Customer, type DaySummary, type Station, type UpgradeLine } from '../engine/salon';
import { stickerUrl } from '../game/pets';
import { goalView, STATIONS, stationView, UPGRADE_ICONS, upgradeViews } from '../game/salonView';
import { useSalonDay, type SalonFx } from '../game/useSalonDay';
import { useSalonDrag } from '../game/useSalonDrag';
import { useI18n } from '../i18n';
import { Button } from '../ui/primitives/Button';
import { Dialog } from '../ui/primitives/Dialog';
import { Icon } from '../ui/primitives/Icon';
import { Tabs } from '../ui/primitives/Tabs';
import styles from './Screen.module.css';

/** 3D 等距小店原型：仅开发环境，地址带 ?salon3d 时启用；three.js 单独分包。 */
const SalonDay3D = import.meta.env.DEV && new URLSearchParams(location.search).has('salon3d')
  ? lazy(() => import('./SalonDay3DScreen').then((m) => ({ default: m.SalonDay3DScreen }))) : null;

type Phase =
  | { kind: 'loading' }
  | { kind: 'failed' }
  | { kind: 'shop' }
  | { kind: 'playing'; ticket: SalonTicket }
  | { kind: 'summary'; ticket: SalonTicket; summary: DaySummary; result: SalonCloseResult | null; failed: boolean };

/** 毛孩子美容台：后台（升级与开门）→ 营业 → 打烊日结，再回后台或直接开下一天。 */
export function SalonScreen({ playerId, onBack }: { playerId: string; onBack: () => void }) {
  const { t } = useI18n();
  const [phase, setPhase] = useState<Phase>({ kind: 'loading' });
  const [progress, setProgress] = useState<SalonProgress | null>(null);
  const [opening, setOpening] = useState(false);
  const [buying, setBuying] = useState<UpgradeLine | null>(null);
  const [buyFailed, setBuyFailed] = useState(false);
  const [line, setLine] = useState<UpgradeLine>('service');

  const load = useCallback(() => {
    setPhase({ kind: 'loading' });
    api.getSalon(playerId).then((p) => { setProgress(p); setPhase({ kind: 'shop' }); }, () => setPhase({ kind: 'failed' }));
  }, [playerId]);
  useEffect(load, [load]);

  const openDay = async () => {
    setOpening(true);
    try {
      setPhase({ kind: 'playing', ticket: await api.openSalonDay(playerId) });
    } catch {
      setPhase({ kind: 'failed' });
    } finally {
      setOpening(false);
    }
  };
  const submit = useCallback(async (ticket: SalonTicket, summary: DaySummary) => {
    setPhase({ kind: 'summary', ticket, summary, result: null, failed: false });
    try {
      const result = await api.closeSalonDay(playerId, ticket.dayId, { tips: summary.tips, servedCount: summary.servedCount, leftCount: summary.leftCount, servedPets: summary.servedPets });
      setProgress(result.progress);
      setPhase({ kind: 'summary', ticket, summary, result, failed: false });
    } catch {
      setPhase({ kind: 'summary', ticket, summary, result: null, failed: true });
    }
  }, [playerId]);
  const buy = async (target: UpgradeLine) => {
    setBuying(target);
    setBuyFailed(false);
    try { setProgress(await api.buySalonUpgrade(playerId, target)); } catch { setBuyFailed(true); } finally { setBuying(null); }
  };

  if (phase.kind === 'playing') {
    const props = { ticket: phase.ticket, onClosed: (summary: DaySummary) => void submit(phase.ticket, summary), onLeave: onBack };
    return SalonDay3D ? <Suspense fallback={null}><SalonDay3D {...props} /></Suspense> : <SalonDay {...props} />;
  }

  if (phase.kind === 'summary') {
    const names = new Map(phase.ticket.pets.map((p) => [p.petId, p.name]));
    return (
      <main className={styles.screen}>
        <BrandHeader barOnly />
        <SalonDaySummary day={phase.summary.day} tips={phase.summary.tips} servedCount={phase.summary.servedCount} goodRate={phase.summary.goodRate}
          fastestMs={phase.summary.fastestMs} stars={phase.result?.stars ?? phase.summary.stars} starBonus={phase.result?.starBonus ?? null}
          perfectCount={phase.summary.perfectCount} maxCombo={phase.summary.maxCombo} saving={!phase.result && !phase.failed} failed={phase.failed}
          onRetry={() => void submit(phase.ticket, phase.summary)}
          newPets={(phase.result?.newCollected ?? []).map((p) => ({ petId: p.petId, name: names.get(p.petId) ?? p.name, stickerSrc: stickerUrl(p.petId, 128) }))}
          onShop={() => setPhase({ kind: 'shop' })} onNextDay={() => void openDay()} />
      </main>
    );
  }

  return (
    <main className={styles.screen}>
      <BrandHeader heading={t('salon.shop')} onBack={onBack}
        headingAction={progress && <span aria-label={t('salon.tips')}><Icon name="salon-tip-jar" size={28} /> {progress.coins.toLocaleString()}</span>} />
      {phase.kind === 'loading' && <StatusMessage text={t('social.loading')} />}
      {phase.kind === 'failed' && <StatusMessage tone="error" text={t('salon.load_failed')} actionLabel={t('salon.retry')} onAction={load} />}
      {phase.kind === 'shop' && progress && (
        <>
          <Tabs variant="underline" label={t('salon.shop')} value={line} onChange={setLine}
            options={(['speed', 'service', 'waiting'] as UpgradeLine[]).map((value) => ({ value, label: t(`salon.line.${value}`) }))} />
          {buyFailed && <StatusMessage tone="error" text={t('salon.buy_failed')} />}
          {upgradeViews(progress.upgrades, line, progress.day, progress.coins).map((view) => (
            <SalonUpgradeCard key={view.level} icon={UPGRADE_ICONS[line][view.level]}
              title={t(`salon.upgrade.${line}${view.level + 1}` as 'salon.upgrade.speed1')}
              description={t(`salon.upgrade.${line}${view.level + 1}_desc` as 'salon.upgrade.speed1_desc')}
              state={view.state} cost={view.cost} affordable={view.affordable} busy={buying === line}
              lockedLabel={view.lockedReason === 'day' ? t('salon.open_on_day', { day: view.minDay }) : t('salon.need_previous')}
              onBuy={() => void buy(line)} />
          ))}
          <div className={styles.grow} />
          <StickyActions>
            <Button size="lg" block onClick={() => void openDay()} disabled={opening} data-testid="salon-open">
              {opening ? t('salon.opening') : t('salon.open', { day: progress.day })}
            </Button>
          </StickyActions>
        </>
      )}
    </main>
  );
}

/** 营业中的一天：状态条、今日目标、工位与等候区。拖客人到工位（或点选再点工位）；按住或点选完成每一步，引擎事件播成动效。 */
function SalonDay({ ticket, onClosed, onLeave }: { ticket: SalonTicket; onClosed: (summary: DaySummary) => void; onLeave: () => void }) {
  const { t } = useI18n();
  const { state, paused, setPaused, dispatch, fx } = useSalonDay(ticket, onClosed);
  const [selected, setSelected] = useState<number | null>(null);
  const names = new Map(ticket.pets.map((p) => [p.petId, p.name]));
  const nameOf = (petId: string) => names.get(petId) ?? petId;
  const customer = (id: number) => state.customers.find((c) => c.id === id)!;
  const selectedId = selected !== null && state.customers.some((c) => c.id === selected) ? selected : null;
  const toggle = (id: number) => setSelected((current) => (current === id ? null : id));
  const { drag, start } = useSalonDrag({
    onTap: toggle,
    onDrop: (customerId, station) => { if (dispatch({ kind: 'move', customerId, station })) setSelected(null); },
  });
  const activeId = drag?.customerId ?? selectedId;
  const trait = (c: Customer) => (c.trait ? { kind: c.trait, label: t(`salon.trait.${c.trait}`) } : undefined);
  const recent = (station: Station, kind: SalonFx['event']['kind'], ms: number) =>
    [...fx].reverse().find((f) => f.station === station && f.event.kind === kind && performance.now() - f.born < ms);

  const stationState = (station: Station): SalonStationState => {
    const view = stationView(state, station, activeId);
    if (view.kind === 'locked') return { kind: 'locked' };
    if (view.kind === 'empty') return { kind: 'empty', target: view.target };
    const c = customer(view.customerId);
    const perfect = recent(station, 'perfect', 1_000);
    const mistake = recent(station, 'mistake', 600);
    const done = recent(station, 'step-done', 900);
    const snipped = done && done.event.kind === 'step-done' && (done.event.step === 'trim' || done.event.step === 'accessory');
    const guest = {
      name: nameOf(c.petId), stickerSrc: stickerUrl(c.petId, 512), steps: c.order.steps, done: c.done, patience: c.patienceLeft / c.patience,
      selected: selectedId === c.id, dragging: drag?.customerId === c.id, trait: trait(c),
      flash: perfect ? { key: perfect.key, kind: 'perfect' as const, label: t('salon.perfect') }
        : mistake ? { key: mistake.key, kind: 'mistake' as const } : done ? { key: done.key, kind: 'check' as const } : undefined,
      activity: view.kind === 'hold' && view.holding ? (view.step as 'bath' | 'spa' | 'dry') : snipped ? ('snip' as const) : undefined,
    };
    if (view.kind === 'hold') {
      return { kind: 'busy', guest: { ...guest, mode: 'hold', progress: view.progress, holding: view.holding, perfectFrom: view.perfectFrom, holdLabel: t(`salon.hold.${view.step as 'bath'}`), releaseLabel: t('salon.release') } };
    }
    if (view.kind === 'move') return { kind: 'busy', guest: { ...guest, mode: 'move', nextStation: t(`salon.station.${view.next}`) } };
    return { kind: 'busy', guest: { ...guest, mode: 'choose', options: view.options.map((o) => ({ ...o, label: t(view.step === 'trim' ? `salon.style.${o.value as 'round'}` : `salon.accessory.${o.value as 'bow'}`) })) } };
  };
  const seat = (id: number | null) => {
    if (id === null) return null;
    const c = customer(id);
    return { customerId: c.id, name: nameOf(c.petId), stickerSrc: stickerUrl(c.petId, 128), steps: c.order.steps, done: c.done, patience: c.patienceLeft / c.patience,
      selected: selectedId === c.id, dragging: drag?.customerId === c.id, trait: trait(c) };
  };
  const banner = [...fx].reverse().find((f) => f.event.kind === 'incident' || f.event.kind === 'bath-blocked');
  const goal = goalView(state);

  return (
    <main className={styles.screen}>
      <BrandHeader barOnly />
      <SalonStatusBar day={state.day} remainingMs={SALON.dayMs - state.now} tips={state.tips} onPause={() => setPaused(true)} />
      <SalonGoalBar progress={goal.progress} stars={goal.stars} combo={state.combo} />
      <SalonFloor
        stations={STATIONS.map((station) => {
          const checkout = recent(station, 'checkout', 1_500);
          return (
            <SalonStation key={station} station={station} state={stationState(station)}
              float={checkout && checkout.event.kind === 'checkout' ? { key: checkout.key, text: `+${checkout.event.tip}` } : undefined}
              bubbles={station === 'bath' ? state.bubbles?.left : undefined}
              blockedSeconds={station === 'bath' && state.now < state.bathBlockedUntil ? Math.ceil((state.bathBlockedUntil - state.now) / 1000) : undefined}
              onTap={() => {
                const view = stationView(state, station, selectedId);
                if (view.kind === 'empty' && view.target && selectedId !== null) {
                  if (dispatch({ kind: 'move', customerId: selectedId, station })) setSelected(null);
                } else if (view.kind === 'move') toggle(view.customerId);
              }}
              onGuestPointerDown={(e) => {
                const id = state.stations[station];
                if (id !== null) start(id, stickerUrl(customer(id).petId, 128), e);
              }}
              onHoldStart={() => dispatch({ kind: 'hold-start', station })}
              onHoldEnd={() => dispatch({ kind: 'hold-end' })}
              onChoose={(option) => dispatch({ kind: 'choose', station, option: option as 'round' })}
              onPop={() => dispatch({ kind: 'pop' })} />
          );
        })}
        bench={<SalonWaitingBench seats={state.seats.map(seat)} vip={seat(state.vipSeat)} onSelect={toggle}
          onGuestPointerDown={(id, e) => start(id, stickerUrl(customer(id).petId, 128), e)}
          leaving={fx.filter((f) => f.event.kind === 'left' && f.petId).map((f) => ({ key: f.key, name: nameOf(f.petId!), stickerSrc: stickerUrl(f.petId!, 128) }))} />}
        overlay={banner && (
          <SalonBanner key={banner.key} tone={banner.event.kind === 'incident' ? banner.event.incident : 'blocked'}
            text={t(`salon.incident.${banner.event.kind === 'incident' ? banner.event.incident : 'blocked'}`)} />
        )}
      />
      {drag && <SalonDragGhost x={drag.x} y={drag.y} stickerSrc={drag.stickerSrc} />}
      <Dialog open={paused} title={t('salon.paused')} onClose={() => setPaused(false)}
        actions={<>
          <Button block onClick={() => setPaused(false)}>{t('salon.resume')}</Button>
          <Button variant="secondary" block onClick={onLeave}>{t('salon.leave')}</Button>
        </>}>
        <p>{t('salon.leave_hint')}</p>
      </Dialog>
    </main>
  );
}

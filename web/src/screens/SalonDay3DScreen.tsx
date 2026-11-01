import { useMemo, useState, type PointerEvent } from 'react';
import type { SalonTicket } from '../api/salon';
import { SalonBanner } from '../components/SalonBanner/SalonBanner';
import { SalonDragGhost } from '../components/SalonDragGhost/SalonDragGhost';
import { SalonGameBar } from '../components/SalonGameBar/SalonGameBar';
import { SalonGoalBar } from '../components/SalonGoalBar/SalonGoalBar';
import { SalonGuestTag } from '../components/SalonGuestTag/SalonGuestTag';
import { SalonScene3D, type SalonSceneView, type SceneGuest } from '../components/SalonScene3D/SalonScene3D';
import { SalonSceneSpot } from '../components/SalonSceneSpot/SalonSceneSpot';
import { STEP_ICON } from '../components/SalonOrderSteps/SalonOrderSteps';
import { SalonStatusBar } from '../components/SalonStatusBar/SalonStatusBar';
import { SettingsDialog } from '../components/SettingsDialog/SettingsDialog';
import { SALON, type Customer, type DaySummary, type Station } from '../engine/salon';
import { stickerUrl } from '../game/pets';
import { bathBlocked, goalView, STATIONS, stationView } from '../game/salonView';
import { useSalonDay, type SalonFx } from '../game/useSalonDay';
import { useSalonDrag } from '../game/useSalonDrag';
import { useI18n } from '../i18n';
import { Button } from '../ui/primitives/Button';
import { Dialog } from '../ui/primitives/Dialog';
import styles from './Screen.module.css';

/**
 * 营业中的一天 · 3D 等距小店原型（图稿 salon-3d-v5）：规则与 2D 版共用同一个引擎与 useSalonDay，
 * 3D 只换画法。返回与设置都会停表；返回弹出「继续营业 / 离开」。
 */
export function SalonDay3DScreen({ ticket, onClosed, onLeave }: { ticket: SalonTicket; onClosed: (summary: DaySummary) => void; onLeave: () => void }) {
  const { t } = useI18n();
  const { state, paused, setPaused, dispatch, fx } = useSalonDay(ticket, onClosed);
  const [overlay, setOverlay] = useState<'leave' | 'settings' | null>(null);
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
  const recent = (station: Station, kind: SalonFx['event']['kind'], ms: number) =>
    [...fx].reverse().find((f) => f.station === station && f.event.kind === kind && performance.now() - f.born < ms);
  const trait = (c: Customer) => (c.trait ? { kind: c.trait, label: t(`salon.trait.${c.trait}`) } : undefined);
  const guest = (id: number | null): SceneGuest | null => (id === null ? null : { stickerSrc: stickerUrl(customer(id).petId, 512), hidden: drag?.customerId === id });
  const open = (kind: 'leave' | 'settings') => { setPaused(true); setOverlay(kind); };
  const resume = () => { setOverlay(null); setPaused(false); };

  const view: SalonSceneView = useMemo(() => ({
    stations: Object.fromEntries(STATIONS.map((station) => {
      const v = stationView(state, station, activeId);
      const done = recent(station, 'step-done', 900);
      const snipped = done?.event.kind === 'step-done' && (done.event.step === 'trim' || done.event.step === 'accessory');
      return [station, {
        guest: guest(state.stations[station]),
        locked: v.kind === 'locked',
        target: v.kind === 'empty' && v.target,
        activity: v.kind === 'hold' && v.holding ? (v.step as 'bath') : snipped ? 'snip' : undefined,
      }];
    })) as SalonSceneView['stations'],
    seats: state.seats.map(guest),
    vip: guest(state.vipSeat),
    bubbles: state.bubbles !== null,
    // fx 与拖动都会改变画面；以状态对象为准即可。
  }), [state, activeId, fx, drag?.customerId]); // eslint-disable-line react-hooks/exhaustive-deps

  const holdHandlers = (station: Station) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      const v = stationView(state, station, activeId);
      if (v.kind === 'hold') {
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* 触点已失效 */ }
        dispatch({ kind: 'hold-start', station });
      } else if (v.kind === 'move') {
        start(v.customerId, stickerUrl(customer(v.customerId).petId, 128), e);
      }
    },
    onPointerUp: () => { if (state.holding === station) dispatch({ kind: 'hold-end' }); },
    onPointerCancel: () => { if (state.holding === station) dispatch({ kind: 'hold-end' }); },
    onClick: () => {
      const v = stationView(state, station, selectedId);
      if (v.kind === 'empty' && v.target && selectedId !== null && dispatch({ kind: 'move', customerId: selectedId, station })) setSelected(null);
    },
  });

  const banner = [...fx].reverse().find((f) => f.event.kind === 'incident' || f.event.kind === 'bath-blocked');
  const goal = goalView(state);

  return (
    <main className={`${styles.screen} ${styles.fill}`}>
      <SalonGameBar onSettings={() => open('settings')} onBack={() => open('leave')} />
      <SalonStatusBar day={state.day} remainingMs={SALON.dayMs - state.now} tips={state.tips} />
      <SalonGoalBar progress={goal.progress} stars={goal.stars} combo={state.combo} />
      <SalonScene3D view={view}>
        {(anchors) => (
          <>
            {STATIONS.map((station) => {
              const v = stationView(state, station, activeId);
              const label = t(`salon.station.${station}`);
              const checkout = recent(station, 'checkout', 1_500);
              const float = checkout?.event.kind === 'checkout' ? { key: checkout.key, text: `+${checkout.event.tip}` } : undefined;
              if (v.kind === 'locked' || v.kind === 'empty') {
                return <SalonSceneSpot key={station} anchor={anchors.stations[station]} station={station} label={label} float={float}
                  locked={v.kind === 'locked' ? t('salon.locked') : undefined}
                  bubbles={station === 'bath' ? state.bubbles?.left : undefined} onPop={() => dispatch({ kind: 'pop' })}
                  blocked={station === 'bath' && bathBlocked(state) && !state.bubbles ? t('salon.bath_blocked', { seconds: Math.ceil((state.bathBlockedUntil - state.now) / 1000) }) : undefined}
                  {...holdHandlers(station)} />;
              }
              const c = customer(v.customerId);
              const step = c.order.steps[c.done];
              const perfect = recent(station, 'perfect', 1_000);
              const mistake = recent(station, 'mistake', 600);
              const done = recent(station, 'step-done', 900);
              const hold = v.kind === 'hold' ? v : null;
              const hint = hold ? (hold.progress >= hold.perfectFrom ? t('salon.release') : hold.holding ? undefined : t(`salon.hold.${hold.step as 'bath'}`))
                : v.kind === 'move' ? t('salon.next_station', { station: t(`salon.station.${v.next}`) }) : undefined;
              return (
                <SalonSceneSpot key={station} anchor={anchors.stations[station]} station={station} label={`${label} · ${nameOf(c.petId)}`} float={float}
                  bubbles={station === 'bath' ? state.bubbles?.left : undefined} onPop={() => dispatch({ kind: 'pop' })}
                  options={v.kind === 'choose' ? v.options.map((o) => ({ ...o, label: t(v.step === 'trim' ? `salon.style.${o.value as 'round'}` : `salon.accessory.${o.value as 'bow'}`) })) : undefined}
                  onChoose={(option) => dispatch({ kind: 'choose', station, option: option as 'round' })}
                  tag={<SalonGuestTag name={nameOf(c.petId)} patience={c.patienceLeft / c.patience} progress={hold?.progress} perfectFrom={hold?.perfectFrom}
                    icon={STEP_ICON[step]} steps={c.order.steps} done={c.done} trait={trait(c)} hint={hint} selected={selectedId === c.id}
                    flash={perfect ? { key: perfect.key, kind: 'perfect', label: t('salon.perfect') } : mistake ? { key: mistake.key, kind: 'mistake' } : done ? { key: done.key, kind: 'check' } : undefined} />}
                  {...holdHandlers(station)} />
              );
            })}
            {[...state.seats.map((id, i) => ({ id, anchor: anchors.seats[i] })), { id: state.vipSeat, anchor: anchors.vip }].map(({ id, anchor }, i) => {
              if (id === null || !anchor) return null;
              const c = customer(id);
              return (
                <SalonSceneSpot key={`seat-${i}`} anchor={anchor} label={nameOf(c.petId)}
                  tag={<SalonGuestTag size="sm" name={nameOf(c.petId)} patience={c.patienceLeft / c.patience} icon={STEP_ICON[c.order.steps[c.done]]} trait={trait(c)} selected={selectedId === c.id} />}
                  onPointerDown={(e) => start(c.id, stickerUrl(c.petId, 128), e)} />
              );
            })}
            {banner && (
              <SalonBanner key={banner.key} tone={banner.event.kind === 'incident' ? banner.event.incident : 'blocked'}
                text={t(`salon.incident.${banner.event.kind === 'incident' ? banner.event.incident : 'blocked'}`)} />
            )}
          </>
        )}
      </SalonScene3D>
      {drag && <SalonDragGhost x={drag.x} y={drag.y} stickerSrc={drag.stickerSrc} />}
      <Dialog open={paused && overlay !== 'settings'} title={t('salon.paused')} onClose={resume}
        actions={<>
          <Button block onClick={resume}>{t('salon.resume')}</Button>
          <Button variant="secondary" block onClick={onLeave}>{t('salon.leave')}</Button>
        </>}>
        <p>{t('salon.leave_hint')}</p>
      </Dialog>
      <SettingsDialog open={overlay === 'settings'} onClose={resume} />
    </main>
  );
}

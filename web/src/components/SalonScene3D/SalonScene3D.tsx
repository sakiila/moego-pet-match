import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../../i18n';
import { createSalonScene, type SalonScene, type SalonSceneAnchors, type SalonSceneView } from './scene';
import styles from './SalonScene3D.module.css';

export type { SalonSceneAnchors, SalonSceneView, SceneAnchor, SceneActivity, SceneGuest, SceneSpot } from './scene';

/**
 * 美容台 3D 等距小店（图稿 salon-3d-v5）：Canvas 只负责画场景与贴纸立牌，
 * children 收到各位置的投影后在上面叠 DOM（圆环、名牌、点按、拖拽落点）。不支持 WebGL 时显示说明。
 */
export function SalonScene3D({ view, children }: { view: SalonSceneView; children?: (anchors: SalonSceneAnchors) => ReactNode }) {
  const { t } = useI18n();
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<SalonScene | null>(null);
  const [anchors, setAnchors] = useState<SalonSceneAnchors | null>(null);
  const [failed, setFailed] = useState(false);
  const latest = useRef(view);
  latest.current = view;

  useEffect(() => {
    if (!host.current) return;
    try {
      scene.current = createSalonScene(host.current, setAnchors);
      scene.current.update(latest.current);
    } catch {
      setFailed(true);
    }
    return () => {
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => { scene.current?.update(view); }, [view]);

  return (
    <div ref={host} className={styles.scene}>
      {failed ? <p className={styles.failed}>{t('salon.scene_unsupported')}</p> : anchors && children && <div className={styles.overlay}>{children(anchors)}</div>}
    </div>
  );
}

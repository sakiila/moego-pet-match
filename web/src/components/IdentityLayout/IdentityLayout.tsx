import type { ReactNode } from 'react';
import { useI18n } from '../../i18n';
import { BrandHeader } from '../BrandHeader/BrandHeader';
import { PlanetWordmark } from '../PlanetWordmark/PlanetWordmark';
import background from '../../ui/art/paw-planet-v1/login-background.webp';
import styles from './IdentityLayout.module.css';

export function IdentityLayout({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return <main className={styles.root}>
    <BrandHeader barOnly />
    <div className={styles.scene}>
      <img className={styles.background} src={background} alt="" />
      <div className={styles.brand}>
        <h1><PlanetWordmark /></h1>
        <p>{t('planet.tagline')}</p>
      </div>
      <div className={styles.panel}>{children}</div>
    </div>
  </main>;
}

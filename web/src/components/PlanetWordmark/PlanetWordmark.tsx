import { useI18n } from '../../i18n';
import zh from '../../ui/art/paw-planet-v1/wordmark-zh.webp';
import en from '../../ui/art/paw-planet-v1/wordmark-en-v5.webp';
import styles from './PlanetWordmark.module.css';

export function PlanetWordmark({ compact = false }: { compact?: boolean }) {
  const { locale, t } = useI18n();
  return <img className={compact ? styles.compact : styles.hero} src={locale === 'zh' ? zh : en} alt={t('planet.name')} />;
}

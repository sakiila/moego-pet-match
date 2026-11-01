import { useI18n } from '../../i18n';
import { Icon } from '../../ui/primitives/Icon';
import { ProgressBar } from '../../ui/primitives/ProgressBar';
import styles from './AlbumCard.module.css';

/** 我的卡册：收集进度、几枚贴纸预览（未收集为剪影）与称号进度；卡册本身仍是游戏奖励。 */
export function AlbumCard({ collected, total, stickers, titles, onOpen, onTitles, loading = false, failed = false, onRetry }: {
  collected: number;
  total: number;
  stickers: { petId: string; src: string; collected: boolean }[];
  titles: { unlocked: number; total: number } | null;
  onOpen: () => void;
  onTitles?: () => void;
  loading?: boolean;
  failed?: boolean;
  onRetry?: () => void;
}) {
  const { t, locale } = useI18n();
  const n = (value: number) => value.toLocaleString(locale);
  return (
    <section className={styles.card} aria-labelledby="album-title">
      <div className={styles.head}>
        <Icon name="pet-collection" size={30} />
        <h2 id="album-title" className={styles.title}>{t('home.album')}</h2>
        {titles && (
          <button type="button" className={styles.titles} onClick={onTitles} disabled={!onTitles}>
            {t('home.album_titles', { unlocked: n(titles.unlocked), total: n(titles.total) })}
            {onTitles && <Icon name="forward-arrow" size={14} />}
          </button>
        )}
      </div>
      {failed ? (
        <button type="button" className={styles.link} onClick={onRetry}>{t('home.album_failed')}</button>
      ) : loading ? (
        <p className={styles.note} role="status">{t('social.loading')}</p>
      ) : (
        <>
          <div className={styles.progress}>
            <span>{t('home.album_progress', { collected: n(collected), total: n(total) })}</span>
            <ProgressBar value={total ? collected / total : 0} label={t('home.album')} />
          </div>
          <ul className={styles.stickers}>
            {stickers.map((s) => (
              <li key={s.petId}><img src={s.src} alt="" width={52} height={52} data-collected={s.collected || undefined} loading="lazy" /></li>
            ))}
          </ul>
          <button type="button" className={styles.link} onClick={onOpen}>
            {t('home.album_open')}
            <Icon name="forward-arrow" size={14} />
          </button>
        </>
      )}
    </section>
  );
}

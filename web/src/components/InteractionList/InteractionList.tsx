import { useI18n } from '../../i18n';
import { Avatar } from '../../ui/primitives/Avatar';
import styles from './InteractionList.module.css';

export interface InteractionItem {
  id: string;
  text: string;
  /** 同事头像（动态互动）或宠物贴纸（爪印汇总）二选一。 */
  person?: { userId: string; name: string; avatarSrc?: string | null };
  stickerSrc?: string;
  time?: string;
  unread: boolean;
}

/** 我家「收到的互动」：爪印提醒与动态消息合在一个列表，未读在前由上层排好。 */
export function InteractionList({ items, onOpen, loading = false, failed = false, onRetry }: {
  items: InteractionItem[];
  onOpen: (id: string) => void;
  loading?: boolean;
  failed?: boolean;
  onRetry?: () => void;
}) {
  const { t } = useI18n();
  return (
    <section className={styles.card} aria-labelledby="interactions-title">
      <h2 id="interactions-title" className={styles.title}>{t('home.interactions')}</h2>
      {failed ? (
        <button type="button" className={styles.retry} onClick={onRetry}>{t('home.interactions_failed')}</button>
      ) : loading ? (
        <p className={styles.note} role="status">{t('social.loading')}</p>
      ) : items.length === 0 ? (
        <p className={styles.note}>{t('home.interactions_empty')}</p>
      ) : (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.id}>
              <button type="button" className={styles.item} onClick={() => onOpen(item.id)}>
                <span className={styles.dot} data-unread={item.unread || undefined} aria-hidden />
                {item.person ? (
                  <Avatar name={item.person.name} src={item.person.avatarSrc} seed={item.person.userId} size={36} />
                ) : (
                  <img className={styles.sticker} src={item.stickerSrc} alt="" width={36} height={36} />
                )}
                <span className={styles.text}>
                  {item.text}
                  {item.unread && <span className={styles.visuallyHidden}> · {t('social.unread')}</span>}
                </span>
                {item.time && <time className={styles.time}>{item.time}</time>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

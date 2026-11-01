import { useI18n } from '../../i18n';
import styles from './PostThumbGrid.module.css';

export interface PostThumb {
  id: string;
  /** 第一张照片；纯文字动态为 null，显示正文开头。 */
  photoSrc: string | null;
  text: string;
}

/** 宠物主页「TA 的动态」：三列方形缩略图，点开进入动态详情。loading 时显示占位。 */
export function PostThumbGrid({ posts, onOpen, loading = false, failed = false, onRetry }: {
  posts: PostThumb[];
  onOpen: (id: string) => void;
  loading?: boolean;
  failed?: boolean;
  onRetry?: () => void;
}) {
  const { t } = useI18n();
  return (
    <section className={styles.section} aria-labelledby="pet-posts-title">
      <h2 id="pet-posts-title" className={styles.title}>
        {t('pet_page.posts')}
        {!loading && !failed && posts.length > 0 && <span className={styles.count}> · {posts.length}</span>}
      </h2>
      {failed ? (
        <button type="button" className={styles.retry} onClick={onRetry}>{t('social.refresh_failed')}</button>
      ) : loading ? (
        <div className={styles.grid} aria-busy>{[0, 1, 2].map((i) => <span key={i} className={styles.placeholder} />)}</div>
      ) : posts.length === 0 ? (
        <p className={styles.empty}>{t('pet_page.posts_empty')}</p>
      ) : (
        <ul className={styles.grid}>
          {posts.map((post) => (
            <li key={post.id}>
              <button type="button" className={styles.thumb} onClick={() => onOpen(post.id)} aria-label={post.text || t('social.post_detail')}>
                {post.photoSrc ? <img src={post.photoSrc} alt="" loading="lazy" /> : <span className={styles.text}>{post.text}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

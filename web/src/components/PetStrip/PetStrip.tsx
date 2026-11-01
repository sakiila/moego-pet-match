import { useI18n } from '../../i18n';
import { Icon } from '../../ui/primitives/Icon';
import styles from './PetStrip.module.css';

export interface PetStripItem {
  petId: string;
  name: string;
  stickerSrc: string;
}

/** 社区「全部毛孩子」：横向滑动的宠物头像，标题行进入全部名录。loading 时显示占位圆。 */
export function PetStrip({ pets, total, onOpen, onAll, loading = false }: {
  pets: PetStripItem[];
  total: number;
  onOpen: (petId: string) => void;
  onAll: () => void;
  loading?: boolean;
}) {
  const { t } = useI18n();
  return (
    <section className={styles.strip} aria-labelledby="pet-strip-title">
      <div className={styles.head}>
        <h2 id="pet-strip-title" className={styles.title}>{t('community.all_pets')}</h2>
        {!loading && (
          <button type="button" className={styles.all} onClick={onAll}>
            {t('community.all_pets_count', { count: total })}
            <Icon name="forward-arrow" size={14} />
          </button>
        )}
      </div>
      <ul className={styles.list} aria-busy={loading || undefined}>
        {loading
          ? Array.from({ length: 5 }, (_, i) => <li key={i} className={styles.placeholder} aria-hidden />)
          : pets.map((pet) => (
              <li key={pet.petId}>
                <button type="button" className={styles.pet} onClick={() => onOpen(pet.petId)}>
                  <img className={styles.face} src={pet.stickerSrc} alt="" width={64} height={64} loading="lazy" />
                  <span className={styles.name}>{pet.name}</span>
                </button>
              </li>
            ))}
      </ul>
    </section>
  );
}

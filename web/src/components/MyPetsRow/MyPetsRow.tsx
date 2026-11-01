import { useI18n } from '../../i18n';
import { Icon } from '../../ui/primitives/Icon';
import styles from './MyPetsRow.module.css';

export interface MyPetsRowItem {
  petId: string;
  name: string;
  stickerSrc: string;
  /** 自家宠物收到、尚未看过的爪印数。 */
  newPaws: number;
}

/** 我家毛孩子：有宠物时横排卡片加「添加」，没有时收成一行添加入口。 */
export function MyPetsRow({ pets, onOpen, onAdd, loading = false, failed = false, onRetry }: {
  pets: MyPetsRowItem[];
  onOpen: (petId: string) => void;
  onAdd: () => void;
  loading?: boolean;
  failed?: boolean;
  onRetry?: () => void;
}) {
  const { t } = useI18n();
  if (!loading && !failed && pets.length === 0) {
    return (
      <button type="button" className={styles.prompt} onClick={onAdd}>
        <Icon name="choose-photo" size={32} />
        <span className={styles.promptText}>{t('home.no_pet_prompt')}</span>
        <span className={styles.promptAction}>{t('home.no_pet_action')}<Icon name="forward-arrow" size={14} /></span>
      </button>
    );
  }
  return (
    <section className={styles.section} aria-labelledby="my-pets-title">
      <h2 id="my-pets-title" className={styles.title}>{t('home.pets')}</h2>
      {failed ? (
        <button type="button" className={styles.retry} onClick={onRetry}>{t('home.pets_failed')}</button>
      ) : (
        <ul className={styles.row} aria-busy={loading || undefined}>
          {loading
            ? [0, 1].map((i) => <li key={i} className={styles.placeholder} />)
            : pets.map((pet) => (
                <li key={pet.petId}>
                  <button type="button" className={styles.pet} onClick={() => onOpen(pet.petId)}>
                    {pet.newPaws > 0 && <span className={styles.badge}>{t(pet.newPaws === 1 ? 'paw_book.new_count_one' : 'paw_book.new_count', { count: pet.newPaws })}</span>}
                    <img src={pet.stickerSrc} alt="" width={84} height={84} loading="lazy" />
                    <strong className={styles.name}>{pet.name}</strong>
                  </button>
                </li>
              ))}
          {!loading && (
            <li>
              <button type="button" className={styles.add} onClick={onAdd}>
                <span className={styles.plus} aria-hidden>+</span>
                {t('home.add_pet')}
              </button>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}

import { useI18n } from '../../i18n';
import { SearchInput } from '../../ui/primitives/SearchInput';
import styles from './PetDirectory.module.css';

export interface PetDirectoryItem {
  petId: string;
  name: string;
  ownerName: string | null;
  stickerSrc: string;
}

/** 全部毛孩子：搜索框与三列贴纸格，点格子进入宠物主页。筛选由上层完成。 */
export function PetDirectory({ pets, query, onQuery, onOpen, loading = false }: {
  pets: PetDirectoryItem[];
  query: string;
  onQuery: (value: string) => void;
  onOpen: (petId: string) => void;
  loading?: boolean;
}) {
  const { t } = useI18n();
  return (
    <section className={styles.directory}>
      <SearchInput value={query} onChange={onQuery} placeholder={t('pets_page.search')} clearLabel={t('pets_page.clear')} aria-label={t('pets_page.search')} />
      {loading ? (
        <div className={styles.grid} aria-busy>{Array.from({ length: 9 }, (_, i) => <span key={i} className={styles.placeholder} />)}</div>
      ) : pets.length === 0 ? (
        <p className={styles.empty}>{t('pets_page.empty')}</p>
      ) : (
        <ul className={styles.grid}>
          {pets.map((pet) => (
            <li key={pet.petId}>
              <button type="button" className={styles.pet} onClick={() => onOpen(pet.petId)}>
                <img src={pet.stickerSrc} alt="" width={72} height={72} loading="lazy" />
                <strong className={styles.name}>{pet.name}</strong>
                {pet.ownerName && <span className={styles.owner}>{pet.ownerName}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

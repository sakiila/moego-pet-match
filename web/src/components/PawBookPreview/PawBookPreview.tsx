import type { PawMessage } from '../../api/types';
import type { PawBookState } from '../../game/pawBook';
import { useI18n } from '../../i18n';
import { Avatar } from '../../ui/primitives/Avatar';
import { Icon, type IconName } from '../../ui/primitives/Icon';
import styles from './PawBookPreview.module.css';

const CHOICES: { message: PawMessage; icon: IconName }[] = [
  { message: 'cute', icon: 'paw-cute' }, { message: 'pets', icon: 'paw-pets' },
  { message: 'play', icon: 'paw-play' }, { message: 'love', icon: 'paw-love' },
];

/**
 * 宠物主页上的爪印簿区块：直接点选短句留爪印，下面是最近两条与主人回爪，
 * 完整列表、撤回与回爪仍在爪印簿面板里完成。
 */
export function PawBookPreview({ state, petName, avatarSrc, onChoose, onOpenAll, onRetry }: {
  state: PawBookState;
  petName: string;
  avatarSrc: (userId: string) => string | null;
  onChoose: (message: PawMessage) => void;
  onOpenAll: () => void;
  onRetry: () => void;
}) {
  const { t, locale } = useI18n();
  const view = state.view;
  const own = !!view?.own;
  const mine = view?.mine?.message ?? null;
  const recent = view?.entries.slice(0, 2) ?? [];
  return (
    <section className={styles.book} aria-labelledby="paw-preview-title">
      <div className={styles.head}>
        <Icon name="paw-print" size={28} />
        <h2 id="paw-preview-title" className={styles.title}>{t('paw_book.title')}</h2>
        {view && <span className={styles.count}>{t('pet_page.paw_count', { count: view.count.toLocaleString(locale) })}</span>}
      </div>
      {state.unavailable ? (
        <p className={styles.note}>{t('paw_book.unavailable')}</p>
      ) : state.error === 'load' && !view ? (
        <button type="button" className={styles.link} onClick={onRetry}>{t('paw_book.load_failed')}</button>
      ) : !view ? (
        <p className={styles.note} role="status">{t('paw_book.loading')}</p>
      ) : (
        <>
          {!own && (
            <div className={styles.choices} aria-busy={state.sending || undefined}>
              {CHOICES.map(({ message, icon }) => (
                <button key={message} type="button" className={styles.choice} aria-pressed={mine === message}
                  disabled={state.sending} onClick={() => onChoose(message)}>
                  <Icon name={icon} size={40} />
                  <span>{t(`paw_book.message.${message}`)}</span>
                  {mine === message && <Icon name="paw-selected" size={20} />}
                </button>
              ))}
            </div>
          )}
          {state.error === 'send' && <p className={styles.error} role="alert">{t('paw_book.send_failed')}</p>}
          <div className={styles.recent}>
            {recent.length === 0 ? (
              <p className={styles.note}>{own ? t('pet_page.paw_own_hint') : mine ? t('paw_book.left') : t('paw_book.empty')}</p>
            ) : recent.map((paw) => (
              <div key={paw.id} className={styles.entry}>
                <div className={styles.row}>
                  <Avatar name={paw.sender.name} src={avatarSrc(paw.sender.userId)} seed={paw.sender.userId} size={36} />
                  <strong className={styles.sender}>{paw.sender.name}</strong>
                  <Icon name={CHOICES.find((c) => c.message === paw.message)!.icon} size={28} />
                  <span className={styles.message}>{t(`paw_book.message.${paw.message}`)}</span>
                </div>
                {paw.reply && (
                  <p className={styles.reply}>
                    <Icon name="paw-print" size={18} />
                    {t('paw_book.reply_text', { owner: paw.reply.owner.name, pet: petName })}
                  </p>
                )}
              </div>
            ))}
            <button type="button" className={styles.link} onClick={onOpenAll}>
              {t('pet_page.paw_all')}
              <Icon name="forward-arrow" size={14} />
            </button>
          </div>
        </>
      )}
    </section>
  );
}

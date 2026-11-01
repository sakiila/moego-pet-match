import { Icon, type IconName } from '../../ui/primitives/Icon';
import styles from './SalonBanner.module.css';

export type SalonBannerTone = 'bubbles' | 'vip' | 'rain' | 'blocked';
const ICON: Record<SalonBannerTone, IconName> = { bubbles: 'salon-bath', vip: 'salon-good', rain: 'salon-guests', blocked: 'salon-lock' };

/** 营业中的小插曲横幅：浮在店面上方，不推动工位位置；key 变化即重播。 */
export function SalonBanner({ tone, text }: { tone: SalonBannerTone; text: string }) {
  return (
    <div className={styles.banner} data-tone={tone} role="status">
      <Icon name={ICON[tone]} size={28} />
      <span>{text}</span>
    </div>
  );
}

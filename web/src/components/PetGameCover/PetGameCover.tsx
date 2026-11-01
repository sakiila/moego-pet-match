import { useState, type CSSProperties } from 'react';
import { useI18n } from '../../i18n';
import salonDefault from '../../ui/art/game-cards-poster-v1/salon-v3.webp';
import salonEmpty from '../../ui/art/game-cards-poster-v1/salon-empty-v4.webp';
import shopDefault from '../../ui/art/game-cards-poster-v1/shop.webp';
import shopEmpty from '../../ui/art/game-cards-poster-v1/shop-empty-v1.webp';
import styles from './PetGameCover.module.css';

export type PetGameCoverVariant = 'shop' | 'salon';
export interface GameCoverPet { name: string; stickerSrc: string }
const scenes = {
  shop: { fallback: shopDefault, empty: shopEmpty, label: 'play.shop_own_pet_cover' },
  salon: { fallback: salonDefault, empty: salonEmpty, label: 'play.salon_own_pet_cover' },
} as const;

/** 只测量透明留白，不改图片；不同头像的可见下缘落到同一条场景基线。 */
function visibleBottom(image: HTMLImageElement): number {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d');
    if (!context || !canvas.width || !canvas.height) return 92;
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    for (let y = canvas.height - 1; y >= 0; y--) {
      for (let x = 0; x < canvas.width; x++) {
        if (pixels[(y * canvas.width + x) * 4 + 3] > 32) return (y + 1) / canvas.height * 100;
      }
    }
  } catch {
    // 贴纸异常或浏览器禁止读取像素时，仍可按默认位置展示。
  }
  return 92;
}

function PersonalizedCover({ variant, pet }: { variant: PetGameCoverVariant; pet: GameCoverPet }) {
  const { t } = useI18n();
  const scene = scenes[variant];
  const [backgroundLoaded, setBackgroundLoaded] = useState(false);
  const [petLoaded, setPetLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [bottom, setBottom] = useState(92);
  const ready = backgroundLoaded && petLoaded && !failed;
  return <div className={styles.scene} data-variant={variant} role={ready ? 'img' : undefined} aria-label={ready ? t(scene.label, { pet: pet.name }) : undefined}>
    <img className={styles.background} src={scene.fallback} alt="" width={1000} height={750} decoding="async" />
    {!failed && <div className={styles.personalized} data-ready={ready} aria-hidden="true">
      <img className={styles.background} src={scene.empty} alt="" width={1000} height={750}
        onLoad={() => setBackgroundLoaded(true)} onError={() => setFailed(true)} />
      <img className={styles.pet} src={pet.stickerSrc} alt="" width={512} height={512}
        style={{ '--cover-pet-alpha-bottom': `${bottom}%` } as CSSProperties}
        onLoad={event => { setBottom(visibleBottom(event.currentTarget)); setPetLoaded(true); }} onError={() => setFailed(true)} />
      {variant === 'salon' && <img className={styles.foreground} src={scene.empty} alt="" width={1000} height={750} />}
    </div>}
  </div>;
}

/** 固定场景 + 现有透明头像；图片未齐或失败时始终保留完整默认海报。 */
export function PetGameCover({ variant, pet }: { variant: PetGameCoverVariant; pet?: GameCoverPet }) {
  return pet ? <PersonalizedCover key={`${variant}:${pet.stickerSrc}`} variant={variant} pet={pet} /> :
    <div className={styles.scene} data-variant={variant}><img className={styles.background} src={scenes[variant].fallback} alt="" width={1000} height={750} loading="lazy" decoding="async" /></div>;
}

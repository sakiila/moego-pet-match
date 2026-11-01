import type { GalleryEntry } from '../../dev/gallery/types';
import { useI18n } from '../../i18n';
import { MINI_GAMES } from '../../game/miniGames';
import { stickerUrl } from '../../game/pets';
import { GameCard } from '../GameCard/GameCard';
import { PetGameCover, type GameCoverPet, type PetGameCoverVariant } from './PetGameCover';

const maodu = stickerUrl('pet_644053d683e0', 512);
const boluo = stickerUrl('pet_2f55c03f6968', 512);
const marley = stickerUrl('pet_5746e9824aff', 512);
const koa = stickerUrl('pet_96dfee09ae8a', 512);

function Sample({ variant, pet }: { variant: PetGameCoverVariant; pet?: GameCoverPet }) {
  const { t } = useI18n();
  const game = MINI_GAMES.find(game => game.id === variant)!;
  const stats = variant === 'salon'
    ? [{ label: t('play.salon_day_label'), value: t('play.salon_day_value', { day: 3 }) }, { label: t('play.salon_coins_label'), value: '1,260', icon: 'salon-tip-jar' as const }]
    : [{ label: t('play.today_best_label'), value: '2,480' }, { label: t('play.streak_label'), value: t('play.streak_days', { days: 4 }) }];
  return <div style={{ width: '100%', maxWidth: 358, margin: '0 auto' }}><GameCard title={t(game.title)} subtitle={t(game.subtitle)}
    art="poster" coverContent={<PetGameCover variant={variant} pet={pet} />} startLabel={t(game.start)} onStart={() => {}} stats={stats} /></div>;
}

const pets: Record<string, GameCoverPet | undefined> = {
  'own cat': { name: 'Maodu', stickerSrc: maodu },
  'own cat with tall ears': { name: 'Boluo', stickerSrc: boluo },
  'own dog with floppy ears': { name: 'Marley', stickerSrc: marley },
  'own bird': { name: 'Koa', stickerSrc: koa },
  'no pets or loading': undefined,
  'failed sticker': { name: 'Unavailable', stickerSrc: 'data:image/png;base64,broken' },
  'long English name': { name: 'Sir Fluffington the Third', stickerSrc: maodu },
};
const entry: GalleryEntry = {
  name: 'PetGameCover', group: 'components', states: Object.fromEntries(
    (['shop', 'salon'] as const).flatMap(variant => Object.entries(pets).map(([name, pet]) => [
      variant + ' / ' + name, () => <Sample variant={variant} pet={pet} />,
    ])),
  ),
};
export default entry;

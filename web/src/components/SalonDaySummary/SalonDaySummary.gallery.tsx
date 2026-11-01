import type { GalleryEntry } from '../../dev/gallery/types';
import { DEVELOPER_PETS } from '../../game/easterEggs';
import { stickerUrl } from '../../game/pets';
import { SalonDaySummary } from './SalonDaySummary';

const noop = () => {};
const frame = { width: 358, margin: '0 auto' } as const;
const pets = [
  { petId: 'a', name: 'Maodu 毛肚', stickerSrc: stickerUrl(DEVELOPER_PETS[0], 128) },
  { petId: 'b', name: 'Boluo 菠萝', stickerSrc: stickerUrl(DEVELOPER_PETS[1], 128) },
  { petId: 'c', name: 'Sir Fluffington the Third', stickerSrc: stickerUrl(DEVELOPER_PETS[0], 128) },
];

const entry: GalleryEntry = {
  name: 'SalonDaySummary',
  group: 'components',
  states: {
    'saved with new pets (zh)': () => <div style={frame}><SalonDaySummary day={3} tips={1860} servedCount={9} goodRate={0.92} fastestMs={18_000} stars={3} starBonus={186} perfectCount={11} maxCombo={7} newPets={pets} onShop={noop} onNextDay={noop} /></div>,
    'no new pets, nobody served': () => <div style={frame}><SalonDaySummary day={1} tips={0} servedCount={0} goodRate={1} fastestMs={null} stars={0} starBonus={0} perfectCount={0} maxCombo={0} newPets={[]} onShop={noop} onNextDay={noop} /></div>,
    saving: () => <div style={frame}><SalonDaySummary day={3} tips={1860} servedCount={9} goodRate={0.92} fastestMs={18_000} stars={2} starBonus={null} perfectCount={4} maxCombo={3} newPets={[]} saving onShop={noop} onNextDay={noop} /></div>,
    'save failed': () => <div style={frame}><SalonDaySummary day={3} tips={1860} servedCount={9} goodRate={0.92} fastestMs={18_000} stars={1} starBonus={null} perfectCount={4} maxCombo={3} newPets={[]} failed onRetry={noop} onShop={noop} onNextDay={noop} /></div>,
  },
};
export default entry;

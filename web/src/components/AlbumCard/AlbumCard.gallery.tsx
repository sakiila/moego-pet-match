import type { GalleryEntry } from '../../dev/gallery/types';
import { DEVELOPER_PETS } from '../../game/easterEggs';
import { silhouetteUrl, stickerUrl } from '../../game/pets';
import { AlbumCard } from './AlbumCard';

const noop = () => {};
const frame = { width: 358, margin: '0 auto' } as const;
const stickers = [0, 1, 2, 3, 4].map((i) => {
  const id = DEVELOPER_PETS[i % 2];
  const collected = i < 3;
  return { petId: `p${i}`, src: collected ? stickerUrl(id, 128) : silhouetteUrl(id, 128), collected };
});

const entry: GalleryEntry = {
  name: 'AlbumCard',
  group: 'components',
  states: {
    'in progress (zh)': () => <div style={frame}><AlbumCard collected={46} total={82} stickers={stickers} titles={{ unlocked: 5, total: 8 }} onOpen={noop} onTitles={noop} /></div>,
    'just started': () => <div style={frame}><AlbumCard collected={0} total={82} stickers={stickers.map((s) => ({ ...s, collected: false }))} titles={{ unlocked: 0, total: 8 }} onOpen={noop} /></div>,
    'titles unknown': () => <div style={frame}><AlbumCard collected={21} total={82} stickers={stickers} titles={null} onOpen={noop} /></div>,
    loading: () => <div style={frame}><AlbumCard collected={0} total={0} stickers={[]} titles={null} onOpen={noop} loading /></div>,
    failed: () => <div style={frame}><AlbumCard collected={0} total={0} stickers={[]} titles={null} onOpen={noop} failed onRetry={noop} /></div>,
  },
};
export default entry;

import type { GalleryEntry } from '../../dev/gallery/types';
import { DEVELOPER_PETS } from '../../game/easterEggs';
import { stickerUrl } from '../../game/pets';
import { PetCardTeaser } from './PetCardTeaser';

const noop = () => {};
const frame = { width: 358, margin: '0 auto' } as const;
const sticker = stickerUrl(DEVELOPER_PETS[0], 128);

const entry: GalleryEntry = {
  name: 'PetCardTeaser',
  group: 'components',
  states: {
    'locked (zh)': () => <div style={frame}><PetCardTeaser unlocked={false} stickerSrc={sticker} onOpen={noop} onPlay={noop} /></div>,
    unlocked: () => <div style={frame}><PetCardTeaser unlocked stickerSrc={sticker} onOpen={noop} onPlay={noop} /></div>,
  },
};
export default entry;

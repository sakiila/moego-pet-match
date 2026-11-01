import type { GalleryEntry } from '../../dev/gallery/types';
import { DEVELOPER_PETS } from '../../game/easterEggs';
import { stickerUrl } from '../../game/pets';
import { PetProfileHeader } from './PetProfileHeader';

const noop = () => {};
const frame = { width: 358, margin: '0 auto' } as const;
const sticker = stickerUrl(DEVELOPER_PETS[0], 512);
const people = ['Alex', 'Cindy', 'Dan', 'Erika', 'Fiona'].map((name) => ({ userId: `U_${name}`, name }));

const entry: GalleryEntry = {
  name: 'PetProfileHeader',
  group: 'components',
  states: {
    'default (zh)': () => <div style={frame}><PetProfileHeader name="Maodu 毛肚" stickerSrc={sticker} species="cat" owner={{ userId: 'U_BOB', name: 'Bob' }} onOwner={noop} knownBy={{ count: 23, recent: people }} /></div>,
    'nobody met yet': () => <div style={frame}><PetProfileHeader name="Maodu 毛肚" stickerSrc={sticker} species="cat" owner={{ userId: 'U_BOB', name: 'Bob' }} onOwner={noop} knownBy={{ count: 0, recent: [] }} /></div>,
    'loading (no owner yet)': () => <div style={frame}><PetProfileHeader name="Maodu 毛肚" stickerSrc={sticker} species="pet" /></div>,
    'long names (en)': () => (
      <div style={frame}>
        <PetProfileHeader name="Sir Fluffington the Third of Pawshire" stickerSrc={sticker} species="dog"
          owner={{ userId: 'U_LONG', name: 'Alexandria Montgomery-Whitfield' }} onOwner={noop} knownBy={{ count: 3, recent: people.slice(0, 3) }} />
      </div>
    ),
  },
};
export default entry;

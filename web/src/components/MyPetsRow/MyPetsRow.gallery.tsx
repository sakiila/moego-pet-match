import type { GalleryEntry } from '../../dev/gallery/types';
import { DEVELOPER_PETS } from '../../game/easterEggs';
import { stickerUrl } from '../../game/pets';
import { MyPetsRow, type MyPetsRowItem } from './MyPetsRow';

const noop = () => {};
const frame = { width: 358, margin: '0 auto' } as const;
const pets: MyPetsRowItem[] = [
  { petId: 'maodu', name: 'Maodu 毛肚', stickerSrc: stickerUrl(DEVELOPER_PETS[0], 512), newPaws: 3 },
  { petId: 'boluo', name: 'Boluo 菠萝', stickerSrc: stickerUrl(DEVELOPER_PETS[1], 512), newPaws: 0 },
];

const entry: GalleryEntry = {
  name: 'MyPetsRow',
  group: 'components',
  states: {
    'two pets with new pawprints (zh)': () => <div style={frame}><MyPetsRow pets={pets} onOpen={noop} onAdd={noop} /></div>,
    'no pets yet': () => <div style={frame}><MyPetsRow pets={[]} onOpen={noop} onAdd={noop} /></div>,
    'many pets, long names (en)': () => (
      <div style={frame}>
        <MyPetsRow pets={[...pets, { ...pets[0], petId: 'x', name: 'Sir Fluffington the Third', newPaws: 128 }, { ...pets[1], petId: 'y' }]} onOpen={noop} onAdd={noop} />
      </div>
    ),
    loading: () => <div style={frame}><MyPetsRow pets={[]} onOpen={noop} onAdd={noop} loading /></div>,
    failed: () => <div style={frame}><MyPetsRow pets={[]} onOpen={noop} onAdd={noop} failed onRetry={noop} /></div>,
  },
};
export default entry;

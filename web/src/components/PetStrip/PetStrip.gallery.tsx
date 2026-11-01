import type { GalleryEntry } from '../../dev/gallery/types';
import { DEVELOPER_PETS } from '../../game/easterEggs';
import { stickerUrl } from '../../game/pets';
import { PetStrip, type PetStripItem } from './PetStrip';

const noop = () => {};
const frame = { width: 358, margin: '0 auto', overflow: 'hidden', padding: '0 16px' } as const;
const names = ['Maodu 毛肚', 'Boluo 菠萝', 'Naicha 奶茶', 'Pingguo 苹果', 'Kele 可乐', 'Deedee', 'Tuantuan'];
const pets: PetStripItem[] = names.map((name, i) => ({ petId: `pet-${i}`, name, stickerSrc: stickerUrl(DEVELOPER_PETS[i % 2], 128) }));

const entry: GalleryEntry = {
  name: 'PetStrip',
  group: 'components',
  states: {
    'default (zh)': () => <div style={frame}><PetStrip pets={pets} total={82} onOpen={noop} onAll={noop} /></div>,
    loading: () => <div style={frame}><PetStrip pets={[]} total={0} onOpen={noop} onAll={noop} loading /></div>,
    'long names (en)': () => (
      <div style={frame}>
        <PetStrip pets={pets.map((p) => ({ ...p, name: 'Sir Fluffington the Third' }))} total={128} onOpen={noop} onAll={noop} />
      </div>
    ),
    'few pets': () => <div style={frame}><PetStrip pets={pets.slice(0, 2)} total={2} onOpen={noop} onAll={noop} /></div>,
  },
};
export default entry;

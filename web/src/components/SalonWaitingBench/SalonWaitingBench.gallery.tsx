import type { GalleryEntry } from '../../dev/gallery/types';
import { DEVELOPER_PETS } from '../../game/easterEggs';
import { stickerUrl } from '../../game/pets';
import { SalonWaitingBench, type SalonSeatGuest } from './SalonWaitingBench';

const noop = () => {};
const frame = { width: 358, margin: '0 auto' } as const;
const seat = (id: number, patience: number, extra: Partial<SalonSeatGuest> = {}): SalonSeatGuest => ({
  customerId: id, name: id % 2 ? '毛肚' : 'Boluo 菠萝', stickerSrc: stickerUrl(DEVELOPER_PETS[id % 2], 128), steps: ['bath', 'dry', 'trim'], done: 0, patience, ...extra,
});

const entry: GalleryEntry = {
  name: 'SalonWaitingBench',
  group: 'components',
  states: {
    'two waiting, one empty': () => <div style={frame}><SalonWaitingBench seats={[seat(1, 0.9), seat(2, 0.2), null]} onSelect={noop} /></div>,
    'selected, traits': () => <div style={frame}><SalonWaitingBench seats={[seat(1, 0.6, { selected: true, trait: { kind: 'hasty', label: '急性子' } }), seat(2, 0.8, { trait: { kind: 'clean', label: '爱干净' } })]} onSelect={noop} /></div>,
    'VIP seat and someone storming off': () => (
      <div style={frame}>
        <SalonWaitingBench vip={seat(9, 0.5, { trait: { kind: 'vip', label: 'VIP' } })} seats={[seat(2, 0.7, { dragging: true }), null]}
          leaving={[{ key: 1, name: '毛肚', stickerSrc: stickerUrl(DEVELOPER_PETS[1], 128) }]} onSelect={noop} />
      </div>
    ),
    'all empty': () => <div style={frame}><SalonWaitingBench seats={[null, null]} onSelect={noop} /></div>,
    'four seats full (en)': () => <div style={frame}><SalonWaitingBench seats={[seat(1, 0.9), seat(2, 0.7), seat(3, 0.5, { name: 'Sir Fluffington the Third' }), seat(4, 0.1)]} onSelect={noop} /></div>,
  },
};
export default entry;

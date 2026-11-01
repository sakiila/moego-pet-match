import type { GalleryEntry } from '../../dev/gallery/types';
import { DEVELOPER_PETS } from '../../game/easterEggs';
import { stickerUrl } from '../../game/pets';
import { SalonStation, type SalonStationGuest } from './SalonStation';

const noop = () => {};
const grid = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, width: 358, margin: '0 auto' } as const;
const guest = (extra: Partial<SalonStationGuest>): SalonStationGuest => ({
  name: '毛肚', stickerSrc: stickerUrl(DEVELOPER_PETS[0], 512), steps: ['bath', 'dry', 'trim'], done: 0, patience: 0.8, mode: 'hold',
  perfectFrom: 0.8, holdLabel: '按住搓泡泡', releaseLabel: '松手！', ...extra,
});
const styles = [
  { value: 'round', label: '圆脸', icon: 'salon-style-round' }, { value: 'square', label: '方脸', icon: 'salon-style-square' }, { value: 'lion', label: '小狮子', icon: 'salon-style-lion' },
] as const;

const entry: GalleryEntry = {
  name: 'SalonStation',
  group: 'components',
  states: {
    'all states (zh)': () => (
      <div style={grid}>
        <SalonStation station="bath" state={{ kind: 'busy', guest: guest({ progress: 0.45, holding: true, activity: 'bath' }) }} onHoldStart={noop} onHoldEnd={noop} />
        <SalonStation station="dry" state={{ kind: 'busy', guest: guest({ done: 2, mode: 'move', nextStation: '修剪台', patience: 0.2, flash: { key: 1, kind: 'check' } }) }} onTap={noop} />
        <SalonStation station="trim" state={{ kind: 'busy', guest: guest({ done: 2, mode: 'choose', options: [...styles], trait: { kind: 'regular', label: '熟客' } }) }} onChoose={noop} />
        <SalonStation station="accessory" state={{ kind: 'locked', unlockDay: 5 }} />
      </div>
    ),
    'perfect zone and checkout float': () => (
      <div style={grid}>
        <SalonStation station="bath" state={{ kind: 'busy', guest: guest({ progress: 0.88, holding: true, activity: 'bath' }) }} onHoldStart={noop} onHoldEnd={noop} />
        <SalonStation station="dry" state={{ kind: 'empty' }} float={{ key: 1, text: '+86' }} />
      </div>
    ),
    'empty and drop target': () => (
      <div style={grid}>
        <SalonStation station="bath" state={{ kind: 'empty', target: true }} onTap={noop} />
        <SalonStation station="dry" state={{ kind: 'empty' }} />
      </div>
    ),
    'bubble overflow and blocked bath': () => (
      <div style={grid}>
        <SalonStation station="bath" state={{ kind: 'busy', guest: guest({ progress: 0.3 }) }} bubbles={5} onPop={noop} />
        <SalonStation station="bath" state={{ kind: 'empty' }} blockedSeconds={6} />
      </div>
    ),
    'selected guest, long name (en)': () => (
      <div style={grid}>
        <SalonStation station="dry" state={{ kind: 'busy', guest: guest({ name: 'Sir Fluffington the Third', done: 2, mode: 'move', nextStation: 'Trim Table', selected: true, trait: { kind: 'hasty', label: 'Hasty' } }) }} onTap={noop} />
        <SalonStation station="trim" state={{ kind: 'locked' }} />
      </div>
    ),
  },
};
export default entry;

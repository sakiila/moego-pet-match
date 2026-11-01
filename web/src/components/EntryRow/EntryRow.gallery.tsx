import type { GalleryEntry } from '../../dev/gallery/types';
import { EntryRow } from './EntryRow';

const noop = () => {};
const frame = { width: 358, margin: '0 auto' } as const;

const entry: GalleryEntry = {
  name: 'EntryRow',
  group: 'components',
  states: {
    'my moments (zh)': () => <div style={frame}><EntryRow icon="paw-print" label="我的动态" onClick={noop} /></div>,
    'long label (en)': () => <div style={frame}><EntryRow icon="paw-print" label="My Moments and every photo I have ever posted" onClick={noop} /></div>,
  },
};
export default entry;

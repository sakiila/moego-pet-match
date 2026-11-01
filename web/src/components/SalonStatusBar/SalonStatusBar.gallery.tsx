import type { GalleryEntry } from '../../dev/gallery/types';
import { SalonStatusBar } from './SalonStatusBar';

const noop = () => {};
const frame = { width: 358, margin: '0 auto' } as const;

const entry: GalleryEntry = {
  name: 'SalonStatusBar',
  group: 'components',
  states: {
    'day 3 (zh)': () => <div style={frame}><SalonStatusBar day={3} remainingMs={84_000} tips={1260} onPause={noop} /></div>,
    'last seconds': () => <div style={frame}><SalonStatusBar day={12} remainingMs={8_200} tips={12_480} onPause={noop} /></div>,
    'no pause button': () => <div style={frame}><SalonStatusBar day={1} remainingMs={120_000} tips={0} /></div>,
  },
};
export default entry;

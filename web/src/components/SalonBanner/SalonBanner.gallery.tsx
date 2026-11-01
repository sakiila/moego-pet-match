import type { GalleryEntry } from '../../dev/gallery/types';
import { SalonBanner } from './SalonBanner';

const frame = { position: 'relative', width: 358, height: 72, margin: '0 auto' } as const;

const entry: GalleryEntry = {
  name: 'SalonBanner',
  group: 'components',
  states: {
    'bubbles (zh)': () => <div style={frame}><SalonBanner tone="bubbles" text="泡泡溢出！快点掉泡泡" /></div>,
    'vip (zh)': () => <div style={frame}><SalonBanner tone="vip" text="VIP 到店！坐专座，等不了太久" /></div>,
    'rain (en)': () => <div style={frame}><SalonBanner tone="rain" text="It's raining — more guests are coming!" /></div>,
    'bath blocked': () => <div style={frame}><SalonBanner tone="blocked" text="洗澡池被泡泡淹了，清理中" /></div>,
  },
};
export default entry;

import type { GalleryEntry } from '../../dev/gallery/types';
import { ComingSoonCard } from './ComingSoonCard';

const frame = { width: 358, margin: '0 auto' } as const;

const entry: GalleryEntry = {
  name: 'ComingSoonCard',
  group: 'components',
  states: {
    'default (zh)': () => <div style={frame}><ComingSoonCard text="更多小游戏筹备中" /></div>,
    'en': () => <div style={frame}><ComingSoonCard text="More mini-games on the way" /></div>,
  },
};
export default entry;

import type { GalleryEntry } from '../../dev/gallery/types';
import { SalonGoalBar } from './SalonGoalBar';

const frame = { width: 358, margin: '0 auto' } as const;
const stars = (n: number) => [0.4, 0.6, 0.8].map((at, i) => ({ at, reached: i < n }));

const entry: GalleryEntry = {
  name: 'SalonGoalBar',
  group: 'components',
  states: {
    'start of day': () => <div style={frame}><SalonGoalBar progress={0} stars={stars(0)} combo={0} /></div>,
    'one star, combo ×4': () => <div style={frame}><SalonGoalBar progress={0.5} stars={stars(1)} combo={4} /></div>,
    'three stars, combo ×12': () => <div style={frame}><SalonGoalBar progress={1} stars={stars(3)} combo={12} /></div>,
  },
};
export default entry;

import type { GalleryEntry } from '../../dev/gallery/types';
import { SalonRings } from './SalonRings';

const box = { position: 'relative', width: 104, height: 104 } as const;
const ring = (props: Parameters<typeof SalonRings>[0]) => () => <div style={box}><SalonRings {...props} /></div>;

const entry: GalleryEntry = {
  name: 'SalonRings',
  group: 'components',
  states: {
    'patience only': ring({ patience: 0.8 }),
    'holding, before zone': ring({ patience: 0.55, progress: 0.4, perfectFrom: 0.8 }),
    'in perfect zone': ring({ patience: 0.7, progress: 0.88, perfectFrom: 0.8 }),
    'low patience': ring({ patience: 0.2, progress: 0.1, perfectFrom: 0.8 }),
    empty: ring({ patience: 0 }),
  },
};
export default entry;

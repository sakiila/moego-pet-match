import type { GalleryEntry } from '../../dev/gallery/types';
import { SalonGameBar } from './SalonGameBar';

const entry: GalleryEntry = {
  name: 'SalonGameBar',
  group: 'components',
  states: {
    default: () => <div style={{ width: 358 }}><SalonGameBar onSettings={() => {}} onBack={() => {}} /></div>,
  },
};
export default entry;

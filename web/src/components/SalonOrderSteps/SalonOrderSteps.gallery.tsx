import type { GalleryEntry } from '../../dev/gallery/types';
import { SalonOrderSteps } from './SalonOrderSteps';

const entry: GalleryEntry = {
  name: 'SalonOrderSteps',
  group: 'components',
  states: {
    'bath + dry, nothing done': () => <SalonOrderSteps steps={['bath', 'dry']} done={0} />,
    'full order, two done': () => <SalonOrderSteps steps={['bath', 'spa', 'dry', 'trim', 'accessory']} done={2} />,
    'all done': () => <SalonOrderSteps steps={['bath', 'dry', 'trim']} done={3} />,
  },
};
export default entry;

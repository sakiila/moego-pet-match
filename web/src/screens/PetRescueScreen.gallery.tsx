import type { GalleryEntry } from '../dev/gallery/types';
import { PetRescueScreen } from './PetRescueScreen';
const entry: GalleryEntry = {
  name: 'PetRescueScreen', group: 'screens', states: {
    'full screen / 中文与 English': () => <PetRescueScreen playerId="GALLERY_RESCUE_SCREEN" onBack={() => {}} />,
  },
};
export default entry;

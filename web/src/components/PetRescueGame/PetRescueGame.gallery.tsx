import type { GalleryEntry } from '../../dev/gallery/types';
import { PetRescueGame, PetRescueShell } from './PetRescueGame';
const noop = () => {};
const entry: GalleryEntry = {
  name: 'PetRescueGame', group: 'components', states: {
    'default / 中文与 English': () => <PetRescueGame playerId="GALLERY_RESCUE" petName="Deedee" onBack={noop} persist={false} />,
    'completed gardens': () => <PetRescueGame playerId="GALLERY_RESCUE" petName="Deedee" onBack={noop} persist={false} initialProgress={{ version: 1, currentLevel: 6, completedLevels: [1, 2, 3, 4, 5] }} />,
    'cloud saved': () => <PetRescueGame playerId="GALLERY_RESCUE" petName="Deedee" onBack={noop} persist={false} saveStatus="saved" />,
    'cloud syncing': () => <PetRescueGame playerId="GALLERY_RESCUE" petName="Deedee" onBack={noop} persist={false} saveStatus="syncing" />,
    'cloud offline backup': () => <PetRescueGame playerId="GALLERY_RESCUE" petName="Deedee" onBack={noop} persist={false} saveStatus="offline" />,
    'cloud unsaved': () => <PetRescueGame playerId="GALLERY_RESCUE" petName="Deedee" onBack={noop} persist={false} saveStatus="unsaved" />,
    'advanced gardens': () => <PetRescueGame playerId="GALLERY_RESCUE_ADVANCED" petName="Deedee" onBack={noop} persist={false} initialProgress={{ version: 1, currentLevel: 9, completedLevels: [1, 2, 3, 4, 5, 6, 7, 8] }} />,
    'final challenge': () => <PetRescueGame playerId="GALLERY_RESCUE_FINAL" petName="Deedee" onBack={noop} persist={false} initialProgress={{ version: 1, currentLevel: 12, completedLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }} />,
    loading: () => <PetRescueShell status="loading" onBack={noop} onRetry={noop} />,
    error: () => <PetRescueShell status="error" onBack={noop} onRetry={noop} />,
    'storage unavailable': () => <PetRescueShell status="ready" savingFailed onBack={noop} onRetry={noop} />,
    'long pet name': () => <PetRescueGame playerId="GALLERY_RESCUE" petName="Deedee the Very Fluffy Garden Guardian" onBack={noop} persist={false} />,
  },
};
export default entry;

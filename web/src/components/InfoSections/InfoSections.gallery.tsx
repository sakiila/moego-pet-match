import type { GalleryEntry } from '../../dev/gallery/types';
import { InfoSections } from './InfoSections';

const entry: GalleryEntry = {
  name: 'InfoSections',
  group: 'components',
  states: {
    'all six sections (before and after profile selection)': () => <InfoSections />,
    'social-first redesign (pets and owners public)': () => <InfoSections community />,
  },
};
export default entry;

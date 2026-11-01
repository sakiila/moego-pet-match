import type { GalleryEntry } from '../../dev/gallery/types';
import { IdentityScreen } from '../../screens/IdentityScreen';
import { PinLogin } from '../PinLogin/PinLogin';
import { IdentityLayout } from './IdentityLayout';
const noop = () => {};
const entry: GalleryEntry = { name: 'IdentityLayout', group: 'components', states: {
  empty: () => <IdentityScreen onConfirm={noop} search={async () => []} />,
  'search results': () => <IdentityScreen onConfirm={noop} initialQuery="Bob" search={async () => [{ userId: 'U_TEST_BOB', name: 'Bob' }]} />,
  'PIN returning': () => <IdentityLayout><PinLogin colleague={{ userId: 'U_TEST_BOB', name: 'Bob' }} loadState={async () => ({ userId: 'U_TEST_BOB', name: 'Bob', hasPin: true })} submit={async () => {}} onSuccess={noop} onBack={noop} /></IdentityLayout>,
}};
export default entry;

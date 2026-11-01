import type { GalleryEntry } from '../../dev/gallery/types';
import type { PlayerLikesState } from '../../game/playerLikes';
import { HomeProfileCard } from './HomeProfileCard';

const noop = () => {};
const frame = { width: 358, margin: '0 auto' } as const;
const likes = (receivedLikes: number): PlayerLikesState => ({
  view: { receivedLikes, likedByViewer: false, canLike: false }, loading: false, sending: false, error: null, celebration: 0,
});

const entry: GalleryEntry = {
  name: 'HomeProfileCard',
  group: 'components',
  states: {
    'with title (zh)': () => <div style={frame}><HomeProfileCard name="Bob" userId="U_BOB" equippedTitle="neighbors" likes={likes(18)} onProfile={noop} onTitles={noop} /></div>,
    'equipped album, zero likes': () => <div style={frame}><HomeProfileCard name="Bob 包博" userId="U_BOB" equippedTitle="album" likes={likes(0)} onProfile={noop} onTitles={noop} /></div>,
    'no title': () => <div style={frame}><HomeProfileCard name="Alex" userId="U_ALEX" likes={likes(4)} onProfile={noop} /></div>,
    'long name (en)': () => <div style={frame}><HomeProfileCard name="Alexandria Montgomery-Whitfield" userId="U_LONG" equippedTitle="cats" likes={likes(1234)} onProfile={noop} onTitles={noop} /></div>,
  },
};
export default entry;

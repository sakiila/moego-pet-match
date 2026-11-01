import type { GalleryEntry } from '../../dev/gallery/types';
import type { PawBookView, PetPaw } from '../../api/types';
import type { PawBookState } from '../../game/pawBook';
import { PawBookPreview } from './PawBookPreview';

const noop = () => {};
const frame = { width: 358, margin: '0 auto' } as const;
const paw = (id: string, name: string, message: PetPaw['message'], replied = false): PetPaw => ({
  id, sender: { userId: `U_${name}`, name }, message, version: 1, createdAt: '2026-10-30T02:00:00Z',
  reply: replied ? { owner: { userId: 'U_BOB', name: 'Bob' }, at: '2026-10-30T03:00:00Z' } : null, unreadMessage: false, unreadReply: false,
});
const view = (extra: Partial<PawBookView> = {}): PawBookView => ({
  petId: 'maodu', petName: 'Maodu 毛肚', own: false, count: 12, unreadCount: 0, mine: null, mineVersion: 0,
  entries: [paw('2', 'Alex', 'pets'), paw('1', 'Erika', 'love', true)], nextCursor: null, ...extra,
});
const state = (extra: Partial<PawBookState> = {}): PawBookState => ({
  view: view(), loading: false, loadingMore: false, sending: false, error: null, unavailable: false, celebration: 0, ...extra,
});
const show = (s: PawBookState) => () => <div style={frame}><PawBookPreview state={s} petName="毛肚" avatarSrc={() => null} onChoose={noop} onOpenAll={noop} onRetry={noop} /></div>;

const entry: GalleryEntry = {
  name: 'PawBookPreview',
  group: 'components',
  states: {
    'default (zh)': show(state()),
    'my pawprint selected': show(state({ view: view({ mine: paw('3', 'Me', 'cute'), mineVersion: 1 }) })),
    sending: show(state({ sending: true })),
    'send failed': show(state({ error: 'send' })),
    'owner view': show(state({ view: view({ own: true }) })),
    empty: show(state({ view: view({ count: 0, entries: [] }) })),
    loading: show(state({ view: null, loading: true })),
    'load failed': show(state({ view: null, error: 'load' })),
    unavailable: show(state({ view: null, unavailable: true })),
  },
};
export default entry;

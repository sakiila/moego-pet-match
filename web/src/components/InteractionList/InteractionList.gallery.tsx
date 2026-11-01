import type { GalleryEntry } from '../../dev/gallery/types';
import { DEVELOPER_PETS } from '../../game/easterEggs';
import { stickerUrl } from '../../game/pets';
import { InteractionList, type InteractionItem } from './InteractionList';

const noop = () => {};
const frame = { width: 358, margin: '0 auto' } as const;
const items: InteractionItem[] = [
  { id: 'paw', text: 'Maodu 毛肚 收到 3 个新爪印', stickerSrc: stickerUrl(DEVELOPER_PETS[0], 128), unread: true },
  { id: 'comment', text: 'Erika 评论了你的动态：出门兜风也要坐专车。', person: { userId: 'U_ERIKA', name: 'Erika' }, time: '10月25日', unread: true },
  { id: 'reply', text: 'Boluo 菠萝 的主人回了你一个爪印', stickerSrc: stickerUrl(DEVELOPER_PETS[1], 128), unread: false },
];

const entry: GalleryEntry = {
  name: 'InteractionList',
  group: 'components',
  states: {
    'mixed (zh)': () => <div style={frame}><InteractionList items={items} onOpen={noop} /></div>,
    empty: () => <div style={frame}><InteractionList items={[]} onOpen={noop} /></div>,
    loading: () => <div style={frame}><InteractionList items={[]} onOpen={noop} loading /></div>,
    failed: () => <div style={frame}><InteractionList items={[]} onOpen={noop} failed onRetry={noop} /></div>,
    'long text (en)': () => (
      <div style={frame}>
        <InteractionList onOpen={noop} items={[{ id: 'x', text: 'Alexandria Montgomery-Whitfield commented: This is the most adorable thing I have seen all week, truly.', person: { userId: 'U_L', name: 'Alexandria' }, time: 'Oct 25', unread: true }]} />
      </div>
    ),
  },
};
export default entry;

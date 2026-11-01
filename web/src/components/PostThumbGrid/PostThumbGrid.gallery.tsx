import type { GalleryEntry } from '../../dev/gallery/types';
import { DEVELOPER_PETS } from '../../game/easterEggs';
import { stickerUrl } from '../../game/pets';
import { PostThumbGrid, type PostThumb } from './PostThumbGrid';

const noop = () => {};
const frame = { width: 358, margin: '0 auto' } as const;
const posts: PostThumb[] = [
  { id: '1', photoSrc: stickerUrl(DEVELOPER_PETS[0], 512), text: '今天也在认真晒太阳。' },
  { id: '2', photoSrc: null, text: '洗完澡的样子，委屈巴巴。下次再也不洗了，真的。' },
  { id: '3', photoSrc: stickerUrl(DEVELOPER_PETS[1], 512), text: '' },
];

const entry: GalleryEntry = {
  name: 'PostThumbGrid',
  group: 'components',
  states: {
    'default (zh)': () => <div style={frame}><PostThumbGrid posts={posts} onOpen={noop} /></div>,
    'one post': () => <div style={frame}><PostThumbGrid posts={posts.slice(1, 2)} onOpen={noop} /></div>,
    empty: () => <div style={frame}><PostThumbGrid posts={[]} onOpen={noop} /></div>,
    loading: () => <div style={frame}><PostThumbGrid posts={[]} onOpen={noop} loading /></div>,
    failed: () => <div style={frame}><PostThumbGrid posts={[]} onOpen={noop} failed onRetry={noop} /></div>,
  },
};
export default entry;

import type { GalleryEntry } from '../../dev/gallery/types';
import { DEVELOPER_PETS } from '../../game/easterEggs';
import { stickerUrl } from '../../game/pets';
import { SalonDragGhost } from './SalonDragGhost';

// 陈列页里用相对定位的框模拟手指位置。
const frame = { position: 'relative', width: 358, height: 120, margin: '0 auto', transform: 'translateZ(0)' } as const;

const entry: GalleryEntry = {
  name: 'SalonDragGhost',
  group: 'components',
  states: {
    'dragging a guest': () => <div style={frame}><SalonDragGhost x={179} y={70} stickerSrc={stickerUrl(DEVELOPER_PETS[0], 128)} /></div>,
  },
};
export default entry;

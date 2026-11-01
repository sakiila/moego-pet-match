import type { GalleryEntry } from '../../dev/gallery/types';
import { Button } from '../../ui/primitives/Button';
import { StickyActions } from './StickyActions';

const entry: GalleryEntry = {
  name: 'StickyActions',
  group: 'components',
  states: {
    'over long content': () => (
      <div style={{ width: 358, height: 260, overflow: 'auto', margin: '0 auto', padding: '0 16px' }}>
        {Array.from({ length: 12 }, (_, i) => <p key={i}>第 {i + 1} 行内容</p>)}
        <StickyActions><Button size="lg" block>开门营业 · 第 4 天</Button></StickyActions>
      </div>
    ),
  },
};
export default entry;

import type { GalleryEntry } from '../../dev/gallery/types';
import { SalonGuestTag } from './SalonGuestTag';

// 标签以底边中点对齐；陈列页留出上方和右侧（小票）的位置。
const frame = { display: 'flex', justifyContent: 'center', width: 240, paddingTop: 24 } as const;
const show = (node: React.ReactNode) => () => <div style={frame}>{node}</div>;

const entry: GalleryEntry = {
  name: 'SalonGuestTag',
  group: 'components',
  states: {
    'bathing, holding': show(<SalonGuestTag name="豆豆" patience={0.8} progress={0.45} perfectFrom={0.8} icon="salon-bath" steps={['bath', 'dry', 'trim']} done={0} hint="按住洗澡" />),
    'perfect zone': show(<SalonGuestTag name="Mochi" patience={0.55} progress={0.9} perfectFrom={0.8} icon="salon-dryer" steps={['bath', 'dry']} done={1} hint="松手！" />),
    'choose style': show(<SalonGuestTag name="年糕" patience={0.3} icon="scissors" steps={['bath', 'dry', 'trim']} done={2} />),
    'check flash': show(<SalonGuestTag name="Lucky" patience={0.7} icon="salon-bath" flash={{ key: 1, kind: 'check' }} steps={['bath', 'dry']} done={1} />),
    'perfect flash': show(<SalonGuestTag name="Lucky" patience={0.7} icon="salon-bath" flash={{ key: 2, kind: 'perfect', label: '完美！' }} />),
    'seat, hasty': show(<SalonGuestTag size="sm" name="Coco" patience={0.4} trait={{ kind: 'hasty', label: '急性子' }} />),
    'seat, vip selected': show(<SalonGuestTag size="sm" name="Bartholomew the Third" patience={0.9} trait={{ kind: 'vip', label: 'VIP' }} selected />),
    'long English name': show(<SalonGuestTag name="Princess Marshmallow" patience={0.6} progress={0.2} perfectFrom={0.8} icon="salon-spa" steps={['spa', 'dry', 'accessory']} done={0} hint="Hold to spa" />),
  },
};
export default entry;

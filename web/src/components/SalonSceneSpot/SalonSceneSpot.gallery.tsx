import type { GalleryEntry } from '../../dev/gallery/types';
import { SalonGuestTag } from '../SalonGuestTag/SalonGuestTag';
import { SalonSceneSpot } from './SalonSceneSpot';

// 用虚线框示意 3D 场景里投影出的可点范围。
const frame = { position: 'relative', width: 240, height: 240, outline: '1px dashed var(--line)' } as const;
const anchor = { head: { x: 120, y: 110 }, rect: { left: 30, top: 40, width: 180, height: 180 } };
const show = (node: React.ReactNode) => () => <div style={frame}>{node}</div>;

const entry: GalleryEntry = {
  name: 'SalonSceneSpot',
  group: 'components',
  states: {
    'guest with tag': show(<SalonSceneSpot anchor={anchor} station="bath" label="洗澡池" tag={<SalonGuestTag name="豆豆" patience={0.8} progress={0.5} perfectFrom={0.8} icon="salon-bath" />} />),
    'choose options': show(<SalonSceneSpot anchor={anchor} station="trim" label="修剪台" options={[{ value: 'round', label: '圆脸', icon: 'salon-style-round' }, { value: 'square', label: '方脸', icon: 'salon-style-square' }, { value: 'lion', label: '小狮子', icon: 'salon-style-lion' }]} />),
    locked: show(<SalonSceneSpot anchor={anchor} station="accessory" label="配饰盒" locked="还没解锁" />),
    'bubbles overflow': show(<SalonSceneSpot anchor={anchor} station="bath" label="洗澡池" bubbles={5} />),
    'bath blocked': show(<SalonSceneSpot anchor={anchor} station="bath" label="洗澡池" blocked="洗澡池停用 6 秒" />),
    'tip float': show(<SalonSceneSpot anchor={anchor} station="dry" label="吹风位" float={{ key: 1, text: '+12' }} />),
  },
};
export default entry;

import type { GalleryEntry } from '../../dev/gallery/types';
import { SalonUpgradeCard } from './SalonUpgradeCard';

const noop = () => {};
const frame = { display: 'grid', gap: 8, width: 358, margin: '0 auto' } as const;

const entry: GalleryEntry = {
  name: 'SalonUpgradeCard',
  group: 'components',
  states: {
    'all states (zh)': () => (
      <div style={frame}>
        <SalonUpgradeCard icon="scissors" title="修剪造型" description="解锁修剪台：客人会要求圆脸、方脸或小狮子" state="owned" />
        <SalonUpgradeCard icon="salon-bow" title="蝴蝶结配饰" description="解锁配饰盒，单价更高" state="buy" cost={2800} onBuy={noop} />
        <SalonUpgradeCard icon="salon-spa" title="SPA 香氛" description="新服务：按住更久，小费更高" state="locked" lockedLabel="第 6 天开放" />
        <SalonUpgradeCard icon="salon-scarf" title="小围巾配饰" description="配饰盒新增围巾款" state="buy" cost={3600} affordable={false} onBuy={noop} />
      </div>
    ),
    'busy and long text (en)': () => (
      <div style={frame}>
        <SalonUpgradeCard icon="salon-bench" title="Another chair for the waiting area" description="Yet another waiting seat so guests stop leaving when the bench is full" state="buy" cost={12_000} busy onBuy={noop} />
      </div>
    ),
  },
};
export default entry;

import type { GalleryEntry } from '../../dev/gallery/types';
import { DEVELOPER_PETS } from '../../game/easterEggs';
import { stickerUrl } from '../../game/pets';
import { SalonGuest } from './SalonGuest';

const row = { display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'end', width: 358, margin: '0 auto', paddingTop: 12 } as const;
const src = (i = 0) => stickerUrl(DEVELOPER_PETS[i % DEVELOPER_PETS.length], 512);

const entry: GalleryEntry = {
  name: 'SalonGuest',
  group: 'components',
  states: {
    'progress, perfect zone, patience moods': () => (
      <div style={row}>
        <SalonGuest name="毛肚" stickerSrc={src()} patience={0.9} progress={0.45} perfectFrom={0.8} />
        <SalonGuest name="菠萝" stickerSrc={src(1)} patience={0.5} progress={0.86} perfectFrom={0.8} />
        <SalonGuest name="Pika" stickerSrc={src()} patience={0.15} size="sm" />
      </div>
    ),
    'activities (bath / spa / dry / snip)': () => (
      <div style={row}>
        <SalonGuest name="Bath" stickerSrc={src()} patience={0.9} progress={0.3} perfectFrom={0.8} activity="bath" />
        <SalonGuest name="SPA" stickerSrc={src(1)} patience={0.9} progress={0.3} perfectFrom={0.8} activity="spa" />
        <SalonGuest name="Dry" stickerSrc={src()} patience={0.9} progress={0.6} perfectFrom={0.8} activity="dry" />
        <SalonGuest name="Snip" stickerSrc={src(1)} patience={0.9} activity="snip" />
      </div>
    ),
    'flashes (replay by reopening)': () => (
      <div style={row}>
        <SalonGuest name="Check" stickerSrc={src()} patience={0.7} flash={{ key: 1, kind: 'check' }} />
        <SalonGuest name="Perfect" stickerSrc={src(1)} patience={0.7} flash={{ key: 2, kind: 'perfect', label: '完美！' }} />
        <SalonGuest name="Mistake" stickerSrc={src()} patience={0.7} flash={{ key: 3, kind: 'mistake' }} />
      </div>
    ),
    'traits, selected, dragging, long name (en)': () => (
      <div style={row}>
        <SalonGuest name="Doudou" stickerSrc={src()} patience={0.8} trait={{ kind: 'regular', label: 'Regular' }} selected />
        <SalonGuest name="Xiaohei" stickerSrc={src(1)} patience={0.4} trait={{ kind: 'hasty', label: 'Hasty' }} size="sm" />
        <SalonGuest name="Sir Fluffington the Third" stickerSrc={src()} patience={0.6} trait={{ kind: 'clean', label: 'Neat freak' }} size="sm" />
        <SalonGuest name="Tuantuan" stickerSrc={src(1)} patience={0.9} trait={{ kind: 'vip', label: 'VIP' }} size="sm" dimmed />
      </div>
    ),
  },
};
export default entry;

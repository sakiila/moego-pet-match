import type { GalleryEntry } from '../../dev/gallery/types';
import { DEVELOPER_PETS } from '../../game/easterEggs';
import { stickerUrl } from '../../game/pets';
import { SalonScene3D, type SalonSceneView } from './SalonScene3D';

const frame = { display: 'flex', width: 358, height: 560 } as const;
const pet = (i: number) => ({ stickerSrc: stickerUrl(DEVELOPER_PETS[i % DEVELOPER_PETS.length], 512) });
const base: SalonSceneView = {
  stations: { bath: { guest: null }, dry: { guest: null }, trim: { guest: null }, accessory: { guest: null } },
  seats: [null, null, null],
  vip: null,
  bubbles: false,
};
const show = (view: SalonSceneView) => () => <div style={frame}><SalonScene3D view={view} /></div>;

const entry: GalleryEntry = {
  name: 'SalonScene3D',
  group: 'components',
  states: {
    'busy day': show({
      stations: { bath: { guest: pet(0), activity: 'bath' }, dry: { guest: pet(1), activity: 'dry' }, trim: { guest: pet(2), activity: 'snip' }, accessory: { guest: null, target: true } },
      seats: [pet(3), pet(4), null],
      vip: pet(5),
      bubbles: false,
    }),
    empty: show(base),
    'day 1, two stations locked': show({ ...base, stations: { ...base.stations, trim: { guest: null, locked: true }, accessory: { guest: null, locked: true } }, seats: [pet(0), null] }),
    'bubbles overflow': show({ ...base, stations: { ...base.stations, bath: { guest: pet(1) } }, bubbles: true }),
  },
};
export default entry;

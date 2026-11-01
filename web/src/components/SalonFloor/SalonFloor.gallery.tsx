import type { GalleryEntry } from '../../dev/gallery/types';
import { SalonStation } from '../SalonStation/SalonStation';
import { SalonWaitingBench } from '../SalonWaitingBench/SalonWaitingBench';
import { SalonFloor } from './SalonFloor';

const noop = () => {};

const entry: GalleryEntry = {
  name: 'SalonFloor',
  group: 'components',
  states: {
    'day 1 layout': () => (
      <div style={{ width: 358, height: 640, margin: '0 auto', display: 'flex' }}>
        <SalonFloor
          stations={<>
            <SalonStation station="bath" state={{ kind: 'empty' }} />
            <SalonStation station="dry" state={{ kind: 'empty' }} />
            <SalonStation station="trim" state={{ kind: 'locked' }} />
            <SalonStation station="accessory" state={{ kind: 'locked' }} />
          </>}
          bench={<SalonWaitingBench seats={[null, null]} onSelect={noop} />}
        />
      </div>
    ),
  },
};
export default entry;

import type { ReactNode } from 'react';
import styles from './SalonFloor.module.css';

/** 营业页的店面布局：上方 2×2 工位，下方等候区；横幅等浮层叠在店面上方，不推动工位。 */
export function SalonFloor({ stations, bench, overlay }: { stations: ReactNode; bench: ReactNode; overlay?: ReactNode }) {
  return (
    <div className={styles.floor}>
      <div className={styles.stations}>{stations}</div>
      {bench}
      {overlay}
    </div>
  );
}

import styles from './SalonRings.module.css';

const R_PATIENCE = 47;
const R_PROGRESS = 40;
const arc = (r: number, from: number, to: number) => {
  const c = 2 * Math.PI * r;
  return { strokeDasharray: `${c * Math.max(0, to - from)} ${c}`, strokeDashoffset: -c * from };
};

/** 客人头上的同心双环：外圈细环为耐心（绿→黄→红），内圈为按住类步骤的进度，金色弧标出完美区。铺满父元素。 */
export function SalonRings({ patience, progress, perfectFrom }: {
  /** 剩余耐心比例 0–1。 */
  patience: number;
  /** 按住类步骤的进度 0–1；没有时不画进度环。 */
  progress?: number;
  /** 完美区起点（0–1）。 */
  perfectFrom?: number;
}) {
  const mood = patience > 0.6 ? 'ok' : patience > 0.3 ? 'mid' : 'low';
  const inZone = progress !== undefined && perfectFrom !== undefined && progress >= perfectFrom;
  return (
    <svg viewBox="0 0 100 100" className={styles.svg} aria-hidden>
      <circle cx="50" cy="50" r={R_PATIENCE} className={styles.track} />
      <circle cx="50" cy="50" r={R_PATIENCE} className={styles.patience} data-mood={mood} style={arc(R_PATIENCE, 0, patience)} />
      {progress !== undefined && (
        <>
          <circle cx="50" cy="50" r={R_PROGRESS} className={styles.progressTrack} />
          {perfectFrom !== undefined && <circle cx="50" cy="50" r={R_PROGRESS} className={styles.zone} style={arc(R_PROGRESS, perfectFrom, 1)} />}
          <circle cx="50" cy="50" r={R_PROGRESS} className={styles.progress} data-zone={inZone || undefined} style={arc(R_PROGRESS, 0, progress)} />
        </>
      )}
    </svg>
  );
}

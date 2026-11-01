import type { Pool } from '../db/pool.ts';
import type { RescueCloudProgress, RescueProgress } from '../../../web/src/api/rescue.ts';

function view(row: { current_level: number; completed_levels: number[]; updated_at: Date } | undefined): RescueCloudProgress {
  return row ? {
    progress: { version: 1, currentLevel: row.current_level, completedLevels: row.completed_levels },
    updatedAt: row.updated_at.toISOString(),
  } : { progress: { version: 1, currentLevel: 1, completedLevels: [] }, updatedAt: null };
}

export async function loadRescueProgress(pool: Pool, playerId: string): Promise<RescueCloudProgress> {
  const { rows } = await pool.query('SELECT current_level, completed_levels, updated_at FROM pet_match.rescue_progress WHERE player_id=$1', [playerId]);
  return view(rows[0]);
}

/** 单条 upsert 合并完成记录，并发设备不能抹掉对方已经通过的关卡。 */
export async function saveRescueProgress(pool: Pool, playerId: string, progress: RescueProgress): Promise<RescueCloudProgress> {
  const { rows } = await pool.query(
    `INSERT INTO pet_match.rescue_progress AS saved (player_id, current_level, completed_levels)
     VALUES ($1, $2, ARRAY(SELECT DISTINCT level FROM unnest($3::integer[]) AS item(level) ORDER BY level))
     ON CONFLICT (player_id) DO UPDATE SET
       current_level=EXCLUDED.current_level,
       completed_levels=ARRAY(SELECT DISTINCT level FROM unnest(saved.completed_levels || EXCLUDED.completed_levels) AS item(level) ORDER BY level),
       updated_at=now()
     RETURNING current_level, completed_levels, updated_at`,
    [playerId, progress.currentLevel, progress.completedLevels],
  );
  return view(rows[0]);
}

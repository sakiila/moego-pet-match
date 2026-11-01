import { levelCount } from '../../mini-games/pet-rescue/config.json';

export const RESCUE_LEVEL_COUNT = levelCount;

/** 本人护崽存档；只同步关卡，不参与排行、图鉴或奖励。 */
export interface RescueProgress {
  version: 1;
  currentLevel: number;
  completedLevels: number[];
}

/** updatedAt=null 表示账号尚无云存档，允许首次迁入旧本机记录。 */
export interface RescueCloudProgress {
  progress: RescueProgress;
  updatedAt: string | null;
}

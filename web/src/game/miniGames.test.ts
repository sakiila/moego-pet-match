import { describe, expect, it } from 'vitest';
import { en } from '../i18n/en';
import { zh } from '../i18n/zh';
import { MINI_GAMES } from './miniGames';

describe('小游戏注册表', () => {
  it('每个游戏的 id 与模式唯一，文案中英齐全', () => {
    expect(new Set(MINI_GAMES.map((g) => g.id)).size).toBe(MINI_GAMES.length);
    const ranked = MINI_GAMES.filter(g => g.kind === 'match3');
    expect(new Set(ranked.map((g) => g.mode)).size).toBe(ranked.length);
    for (const game of MINI_GAMES) {
      for (const key of [game.title, game.subtitle, game.start]) {
        expect(zh[key], key).toBeTruthy();
        expect(en[key], key).toBeTruthy();
      }
    }
  });
  it('隐藏彩蛋（鱼关）不出现在一起玩列表', () => {
    expect(MINI_GAMES.some((g) => g.kind === 'match3' && g.mode === 'fish')).toBe(false);
  });
  it('护崽是独立闯关，不借用三消模式、排行或打卡', () => {
    const rescue = MINI_GAMES.find(g => g.id === 'pet-rescue');
    expect(rescue?.kind).toBe('pet-rescue');
    expect(rescue).not.toHaveProperty('mode');
    expect(rescue?.todayRank).toBe(false); expect(rescue?.streak).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { zh, type MessageKey } from '../../i18n/zh';
import { en } from '../../i18n/en';
import { translate } from '../../i18n';
import { RESCUE_LEVEL_COUNT } from './progress';

describe('护崽关卡目录与文案', () => {
  it('每一关都有完整的中英文标题、概念和提示', () => {
    for (let level = 1; level <= RESCUE_LEVEL_COUNT; level++) {
      for (const field of ['title', 'concept', 'hint']) {
        const key = `rescue.level.${level}.${field}` as MessageKey;
        expect(zh[key], key).toBeTruthy(); expect(en[key], key).toBeTruthy();
      }
    }
  });
  it('进度和全部通关提示跟随实际关数，不再写死八关', () => {
    for (const locale of ['zh', 'en'] as const) {
      for (const key of ['play.rescue_progress', 'play.rescue_progress_value', 'rescue.progress', 'rescue.win_all'] as const) {
        const copy = translate(locale, key, { count: 8, total: RESCUE_LEVEL_COUNT });
        expect(copy).toContain(String(RESCUE_LEVEL_COUNT)); expect(copy).not.toMatch(/\{\w+\}/);
      }
    }
  });
});

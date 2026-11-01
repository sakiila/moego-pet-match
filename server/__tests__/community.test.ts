import { describe, expect, it } from 'vitest';
import { communityEnabledFor, communityFromEnv } from '../src/social/community.ts';

describe('社交为主改版开关', () => {
  it('未设置或未知取值时关闭，预览名单去空格去空项', () => {
    expect(communityFromEnv({})).toEqual({ mode: 'off', previewIds: [] });
    expect(communityFromEnv({ PET_COMMUNITY_MODE: 'ON' })).toEqual({ mode: 'off', previewIds: [] });
    expect(communityFromEnv({ PET_COMMUNITY_MODE: ' preview ', PET_COMMUNITY_PREVIEW_IDS: ' U1, ,U2 ' }))
      .toEqual({ mode: 'preview', previewIds: ['U1', 'U2'] });
    expect(communityFromEnv({ PET_COMMUNITY_MODE: 'on' }).mode).toBe('on');
  });
  it('只对预览名单或全员开放时生效；未登录一律不生效', () => {
    expect(communityEnabledFor(undefined, 'U1')).toBe(false);
    expect(communityEnabledFor({ mode: 'off', previewIds: ['U1'] }, 'U1')).toBe(false);
    expect(communityEnabledFor({ mode: 'preview', previewIds: ['U1'] }, 'U1')).toBe(true);
    expect(communityEnabledFor({ mode: 'preview', previewIds: ['U1'] }, 'U2')).toBe(false);
    expect(communityEnabledFor({ mode: 'on', previewIds: [] }, 'U2')).toBe(true);
    expect(communityEnabledFor({ mode: 'on', previewIds: [] }, null)).toBe(false);
  });
});

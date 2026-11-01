/** 社交为主改版开关：关闭、仅预览名单、全员开放。依赖动态墙开关，动态墙关闭时一律不生效。 */
export type CommunityMode = 'off' | 'preview' | 'on';
export interface CommunityOptions {
  mode: CommunityMode;
  previewIds: string[];
}

/** 读取 PET_COMMUNITY_MODE 与 PET_COMMUNITY_PREVIEW_IDS；未知取值按关闭处理，不因拼写错误意外全员开放。 */
export function communityFromEnv(env: Record<string, string | undefined>): CommunityOptions {
  const raw = env.PET_COMMUNITY_MODE?.trim();
  const mode: CommunityMode = raw === 'preview' || raw === 'on' ? raw : 'off';
  const previewIds = (env.PET_COMMUNITY_PREVIEW_IDS ?? '').split(',').map((id) => id.trim()).filter(Boolean);
  return { mode, previewIds };
}

/** 该玩家是否使用改版界面与规则；未登录视为不使用。 */
export function communityEnabledFor(options: CommunityOptions | undefined, playerId: string | null | undefined): boolean {
  if (!options || !playerId) return false;
  if (options.mode === 'on') return true;
  return options.mode === 'preview' && options.previewIds.includes(playerId);
}

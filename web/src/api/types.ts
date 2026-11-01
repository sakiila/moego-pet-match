/** 前后端共用的接口数据形状；server 直接引用本文件。 */
import type { AchievementId } from '../game/achievementRules.ts';
import type { Faction, FactionLead } from '../game/factionWeek.ts';
import type { GameState, Timeline } from '../engine/types.ts';
export type { AchievementId } from '../game/achievementRules.ts';
export type { Faction, FactionLead } from '../game/factionWeek.ts';

export interface AchievementStatus {
  id: AchievementId;
  current: number;
  target: number;
  unlockedAt: string | null;
}
export interface AchievementView {
  achievements: AchievementStatus[];
  equippedTitle: AchievementId | null;
}

/** ai：AI 挑战，开放协议（公开种子、整局提交走法），只上 AI 榜。 */
export type GameMode = 'normal' | 'fish' | 'ai';

export type PawMessage = 'cute' | 'pets' | 'play' | 'love';
export interface PetPaw {
  id: string;
  sender: { userId: string; name: string };
  message: PawMessage;
  version: number;
  createdAt: string;
  reply: { owner: { userId: string; name: string }; at: string } | null;
  unreadMessage: boolean;
  unreadReply: boolean;
}
export interface PawBookView {
  petId: string;
  petName: string;
  own: boolean;
  count: number;
  unreadCount: number;
  mine: PetPaw | null;
  /** 撤回的关系也保留版本，阻止旧请求覆盖新的表达。 */
  mineVersion: number;
  entries: PetPaw[];
  nextCursor: string | null;
}
export interface PawNotice { petId: string; petName: string; count: number }
export interface PawNotices { messages: PawNotice[]; replies: PawNotice[] }

/** 玩家永久点赞；独立加载，不影响成绩与名片的可用性。 */
export interface PlayerLikesView {
  receivedLikes: number;
  likedByViewer: boolean;
  canLike: boolean;
}

/** 排行榜公开名片：不暴露邮箱、原始对局 payload 或宠物主人关系。 */
export interface PlayerProfileView {
  userId: string;
  name: string;
  mode: GameMode;
  bestScore: number | null;
  completedGames: number;
  collection: { collected: number; total: number };
  equippedTitle: AchievementId | null;
  unlockedTitles: AchievementId[];
  recentGames: { gameId: string; completedAt: string; score: number; newCollected: number }[];
}

export interface ColleagueResult {
  userId: string;
  name: string;
}

/** 连续开工天数：days 为连续天数（今天没开则连到昨天），today 为今天是否已开工。 */
export interface Streak {
  days: number;
  today: boolean;
}

export interface PlayerView {
  userId: string;
  name: string;
  best: { normal: number | null; fish: number | null; ai?: number | null };
  progress: { completedNormalGames: number; fishUnlocked: boolean };
  equippedTitle?: AchievementId | null;
  streak: Streak;
}

export interface LineupPet {
  petId: string;
  name: string;
  /** 鱼色有中英文名；宠物名保留原文，不设英文名。 */
  nameEn?: string;
}

export interface RegisteredGame {
  gameId: string;
  seed: number;
  rulesVersion: number;
  mode: GameMode;
  lineup: LineupPet[];
  /** 本局入选的自家宠物（普通局），用于准备页「{petName} 也来啦！」。 */
  ownPetIds: string[];
  /** 本局阵容中玩家尚未收集的宠物（局中新宠暂记提示用）。 */
  uncollectedPetIds: string[];
  /** 本局阵容中属于同主多宠家庭的宠物 → 家庭标识（双宠团聚用）。 */
  families: Record<string, string>;
  /** 正式环境开局前必须完成人机验证。 */
  verificationRequired?: boolean;
  /** 服务端执棋：每次交换都提交服务端，由服务端决定补落；种子只决定开局棋盘。 */
  live?: boolean;
}

/** 服务端执棋的一步：服务端结算后的棋局状态（不含随机数状态）与本步时间线。 */
export interface LiveMoveResponse {
  state: GameState;
  timeline: Timeline;
}

export interface GameMove {
  at: number;
  from: { r: number; c: number };
  to: { r: number; c: number };
}

/** 客户端提交的冻结结果（来自引擎 getSummary）。 */
export interface ResultPayload {
  rulesVersion: number;
  /** 正常到时完成；主动退出的局不提交。 */
  completed: true;
  score: number;
  clearedCells: number;
  clearedByMultiplier: number[];
  rushSucceeded: boolean;
  maxChain: number;
  toolsFired: number;
  validMoves: number;
  actedInLastSeconds: boolean;
  pets: { id: string; served: number; firstServedSeq: number | null }[];
  /** 实际受理的交换，包括无效回弹；正式对局必须提供供服务端重演。 */
  moves?: GameMove[];
}

export interface SettleResponse {
  gameId: string;
  /** 本局总分：引擎原始分，加上已答对的猜主人奖励。 */
  score: number;
  personalBest: { previous: number | null; current: number; isNew: boolean };
  /** 本局新收集的宠物（仅普通局）。 */
  newCollected: LineupPet[];
  progress: { completedNormalGames: number; fishUnlocked: boolean; unlockedNow: boolean; counted: boolean };
  /** 符合频率与资格时的猜主人题目；不揭晓答案。 */
  quiz: QuizQuestion | null;
  /** 本局阵容里当前已下架的宠物（按当前目录计算）：报告与分享卡不再展示它们的资料。 */
  removedPetIds: string[];
  /** 本局首次授予的成就；旧结算快照可能没有此字段。 */
  newAchievements?: AchievementId[];
  /** 结算后的连续开工天数；firstToday 为本局是否今天第一次打卡。旧结算快照可能没有此字段。 */
  streak?: Streak & { firstToday: boolean };
  /** 阵营周已报名玩家本局为阵营带来的积分；capped 为当天已满 5 局、本局不计。未参赛或非活动期没有此字段。 */
  faction?: FactionContribution;
}

export interface FactionContribution {
  faction: Faction;
  points: number;
  capped: boolean;
}

export interface FactionPerson { userId: string; name: string; points: number }
export interface FactionPetStat { petId: string; name: string; cells: number }

export interface FactionSideView {
  /** 报名人数与至少计过 1 局的人数（平衡系数按后者）。 */
  members: number;
  active: number;
  factor: number;
  /** 迷雾期为 null，只给领先程度。 */
  points: number | null;
  adjusted: number | null;
}

/** 猫派 vs 狗派周（docs/events/CAT_DOG_WEEK.md）。hidden 表示当前不展示活动。 */
export type FactionState = { phase: 'hidden' } | FactionView;

export interface FactionView {
  phase: 'active' | 'fog' | 'ended';
  eventId: string;
  startsOn: string;
  endsOn: string;
  sides: Record<Faction, FactionSideView>;
  lead: FactionLead;
  me: {
    faction: Faction | null;
    /** 本期个人积分（迷雾期也给自己的数）。 */
    points: number;
    /** 今天还能计分的局数；未报名或已收官为 null。 */
    todayLeft: number | null;
  };
  /** 昨日看点：双方积分最高的成员与被服务最多的宠物；开赛首日为 null。 */
  yesterday: { stars: Record<Faction, FactionPerson | null>; pets: Record<Faction, FactionPetStat | null> } | null;
  /** 收官结果；只在 ended 阶段提供。badge 为本人获得的限时徽章。 */
  result: { winner: Faction | null; top: Record<Faction, FactionPerson[]>; pets: Record<Faction, FactionPetStat | null>; badge: AchievementId | null } | null;
}

export interface QuizQuestion {
  quizId: string;
  petId: string;
  petName: string;
  options: { userId: string; name: string }[];
}

export interface QuizResult {
  correct: boolean | null;
  skipped: boolean;
  owner: { userId: string; name: string };
  /** 本题带来的加分：答对为固定奖励，答错或跳过为 0。 */
  bonus: number;
  /** 作答后的本局总分与个人最好成绩。 */
  score: number;
  personalBest: SettleResponse['personalBest'];
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  score: number;
  equippedTitle?: AchievementId | null;
}

export type LeaderboardScope = 'today' | 'all';

export interface LeaderboardView {
  mode: GameMode;
  /** today：当天（北京自然日）每人最好；all：个人历史最好。 */
  scope: LeaderboardScope;
  /** 服务端当前的北京日期（YYYY-MM-DD），今日榜据此显示。 */
  date: string;
  /** 按名次排序的全部已保存成绩（同分并列 1、2、2、4）。 */
  entries: LeaderboardEntry[];
  /** 当前玩家在本模式的名次；没有已保存成绩为 null。 */
  me: LeaderboardEntry | null;
}

export interface CollectionPet {
  petId: string;
  name: string;
  collected: boolean;
  /** 首次保存收集的时间（新收集靠前排序用）。 */
  collectedAt: string | null;
  /** 只对已收集宠物或玩家自己的宠物返回，未收集不泄露主人。 */
  owner: { userId: string; name: string } | null;
  own: boolean;
}

export interface CollectionView {
  total: number;
  collected: number;
  pets: CollectionPet[];
  /** 贴纸册格位：petId 按主人英文名、再按宠物英文名排列；不含主人信息。 */
  sheetOrder: string[];
}

/** 玩家名片中的已上架自家宠物；collected 始终属于当前查看者。 */
export interface PlayerPet {
  petId: string;
  name: string;
  collected: boolean;
}

export interface PetDetail {
  petId: string;
  name: string;
  collected: boolean;
  own: boolean;
  owner: { userId: string; name: string } | null;
  /** 主人说：owner_quote 优先，否则飞书原介绍；未收集或没有内容为 null。 */
  quote: string | null;
  hasPhoto: boolean;
  listed: boolean;
  /** 认识人数包含已收集的当前用户，头像取最近收集的至多 5 位同事；只对已收集或自家宠物返回，否则为 null。 */
  knownBy: { count: number; recent: { userId: string; name: string }[] } | null;
}

/** 服务端当前运行的版本：构建版本（本地开发为 null）与引擎规则版本；首页据此提示旧页面刷新。 */
export interface VersionInfo {
  version: string | null;
  rulesVersion: number;
}

/** 社交为主改版：社区里公开的宠物名录项（不含生活照与主人说，二者仍是收集奖励）。 */
export interface CommunityPet {
  petId: string;
  name: string;
  /** 按名录物种归一：猫、狗，其余为 pet。 */
  species: 'cat' | 'dog' | 'pet';
  owner: { userId: string; name: string } | null;
  /** 有效爪印留言人数（不含主人自己）。 */
  pawCount: number;
  /** 关联这只宠物、仍在展示的动态数。 */
  postCount: number;
}

export interface DailyManager {
  /** 北京时间日期 YYYY-MM-DD。 */
  date: string;
  pet: { petId: string; name: string };
}

/** 删除申请状态：提交后待处理，人工核实并清理后为已处理。 */
export type DeletionStatus = 'pending' | 'processed';

export interface MyPet {
  petId: string;
  name: string;
  collected: boolean;
  /** 这只宠物最近一条删除申请；没有申请为 null。 */
  request: { status: DeletionStatus } | null;
}

export interface DeletionRequestView {
  requestId: string;
  /** 一般申请或宠物已下架时为 null。 */
  petId: string | null;
  petName: string | null;
  status: DeletionStatus;
  createdAt: string;
}

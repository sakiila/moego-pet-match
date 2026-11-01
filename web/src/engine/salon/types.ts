/** 美容台的服务步骤：洗澡、SPA、吹干为按住类；修剪、配饰为选择类。顺序固定为本表顺序。 */
export type Step = 'bath' | 'spa' | 'dry' | 'trim' | 'accessory';
export type Station = 'bath' | 'dry' | 'trim' | 'accessory';
export type TrimStyle = 'round' | 'square' | 'lion';
export type Accessory = 'bow' | 'scarf';
export type UpgradeLine = 'speed' | 'service' | 'waiting';
/** 客人的小脾气：急性子、爱干净、熟客（你给它留过爪印）、VIP（小插曲）。 */
export type Trait = 'hasty' | 'clean' | 'regular' | 'vip';
export type IncidentKind = 'bubbles' | 'vip' | 'rain';
export type Upgrades = Record<UpgradeLine, number>;

export interface Order {
  steps: Step[];
  /** 有修剪步骤时客人要的造型。 */
  style?: TrimStyle;
  /** 有配饰步骤时客人要的款式。 */
  accessory?: Accessory;
}

export type CustomerPlace = { kind: 'seat'; index: number } | { kind: 'vip' } | { kind: 'station'; station: Station };

export interface Customer {
  id: number;
  petId: string;
  arriveAt: number;
  order: Order;
  /** 已完成的步骤数（order.steps 的前缀）。 */
  done: number;
  mistakes: number;
  /** 初始耐心与剩余耐心（毫秒）；只在未被按住服务时流逝。 */
  patience: number;
  patienceLeft: number;
  /** 当前步骤已按住的累计时长。 */
  held: number;
  place: CustomerPlace;
  trait?: Trait;
  /** 在完美区松手完成的步骤数；洗澡是否完美（爱干净客人看这个）。 */
  perfects: number;
  perfectBath: boolean;
}

export interface Arrival {
  at: number;
  petId: string;
  order: Order;
  trait?: Trait;
}

export interface Incident {
  at: number;
  kind: IncidentKind;
}

export interface DayState {
  day: number;
  upgrades: Upgrades;
  /** 当天的到店计划（开门前由种子与服务端名单确定）。 */
  schedule: Arrival[];
  nextArrival: number;
  /** 当前时刻：所有状态已推进到这里。 */
  now: number;
  customers: Customer[];
  seats: (number | null)[];
  /** VIP 专座：VIP 客人不占普通座位。 */
  vipSeat: number | null;
  stations: Record<Station, number | null>;
  /** 正在按住的工位；同一时刻只能按住一个。 */
  holding: Station | null;
  nextId: number;
  phase: 'open' | 'closed';
  tips: number;
  /** 当天的小插曲计划与下一个待触发的序号。 */
  incidents: Incident[];
  nextIncident: number;
  /** 泡泡溢出：还剩几个泡泡、几点前要点完；点不完洗澡池停用到 bathBlockedUntil。 */
  bubbles: { left: number; until: number } | null;
  bathBlockedUntil: number;
  combo: number;
  maxCombo: number;
  perfects: number;
  /** 熟客名单（服务端下发：玩家留过爪印的宠物）。 */
  regulars: string[];
  served: { customerId: number; petId: string; tip: number; durationMs: number }[];
  left: { customerId: number; petId: string; reason: 'impatient' | 'no-seat' | 'closing' }[];
}

export type SalonEvent =
  | { kind: 'arrive'; at: number; customerId: number; seat: number | 'vip' }
  | { kind: 'turned-away'; at: number; petId: string }
  | { kind: 'move'; at: number; customerId: number; station: Station }
  | { kind: 'step-done'; at: number; customerId: number; step: Step }
  | { kind: 'mistake'; at: number; customerId: number; step: Step }
  | { kind: 'checkout'; at: number; customerId: number; tip: number; combo: number }
  | { kind: 'perfect'; at: number; customerId: number; step: Step }
  | { kind: 'incident'; at: number; incident: IncidentKind }
  | { kind: 'bubbles-cleared'; at: number }
  | { kind: 'bath-blocked'; at: number; until: number }
  | { kind: 'left'; at: number; customerId: number }
  | { kind: 'close'; at: number };

export type SalonAction =
  | { kind: 'move'; at: number; customerId: number; station: Station }
  | { kind: 'hold-start'; at: number; station: Station }
  | { kind: 'hold-end'; at: number }
  | { kind: 'choose'; at: number; station: Station; option: TrimStyle | Accessory }
  | { kind: 'pop'; at: number };

export interface DaySummary {
  day: number;
  tips: number;
  servedCount: number;
  leftCount: number;
  /** 好评率：服务完成数 / (完成 + 生气离开 + 没座位离开)，0–1；当天没有客人为 1。 */
  goodRate: number;
  /** 最快一单：到店到结账的毫秒数；没有完成的单为 null。 */
  fastestMs: number | null;
  /** 当天完整服务过的宠物（去重，按首次完成顺序）。 */
  servedPets: string[];
  perfectCount: number;
  maxCombo: number;
  /** 0–3 星：当日小费达到三档目标中的几档。 */
  stars: number;
  /** 星级奖励（2 星 5%、3 星 10% 当日小费），由服务端按同一规则另行计入。 */
  starBonus: number;
}

-- 毛孩子美容台（design/reviews/2026-10-30-grooming-salon/PROPOSAL.md）：多天经营进度、每天的开门凭证与日结。
-- 数值与规则在 web/src/engine/salon/；服务端只发放当天客人名单与种子，并按同一份规则校验日结。

-- 经营进度：每人一行。day 为下一个要营业的天数；小费只在日结时增加、买升级时扣减。
CREATE TABLE pet_match.salon_progress (
  player_id text PRIMARY KEY,
  day integer NOT NULL DEFAULT 1 CHECK (day >= 1),
  coins integer NOT NULL DEFAULT 0 CHECK (coins >= 0),
  upgrades jsonb NOT NULL DEFAULT '{"speed": 0, "service": 0, "waiting": 0}',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 每天一张开门凭证：同一天重复开门返回同一张（种子与客人名单不变），日结后写入结果，重试幂等。
CREATE TABLE pet_match.salon_days (
  day_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id text NOT NULL,
  day integer NOT NULL CHECK (day >= 1),
  seed bigint NOT NULL,
  pet_ids text[] NOT NULL,
  upgrades jsonb NOT NULL,
  opened_at timestamptz NOT NULL DEFAULT now(),
  closed_at timestamptz,
  tips integer CHECK (tips >= 0),
  -- 客户端提交的日结与服务端写入的结果（新认识的宠物、新称号），用于重试时原样返回
  result jsonb,
  UNIQUE (player_id, day)
);

-- 美容台服务过的宠物也记入统一图鉴：收集来源为某一局开店游戏或美容台的某一天，二选一。
ALTER TABLE pet_match.collections ALTER COLUMN first_game_id DROP NOT NULL;
ALTER TABLE pet_match.collections ADD COLUMN first_salon_day_id uuid REFERENCES pet_match.salon_days (day_id);
ALTER TABLE pet_match.collections ADD CONSTRAINT collections_source_check
  CHECK ((first_game_id IS NULL) <> (first_salon_day_id IS NULL));

-- 一笔护崽：按登录身份保存关卡，完成记录合并，不写入三消成绩或奖励。
CREATE TABLE pet_match.rescue_progress (
  player_id text PRIMARY KEY,
  current_level integer NOT NULL DEFAULT 1 CHECK (current_level >= 1),
  completed_levels integer[] NOT NULL DEFAULT '{}'
    CHECK (0 < ALL(completed_levels) AND array_position(completed_levels, NULL) IS NULL),
  updated_at timestamptz NOT NULL DEFAULT now()
);

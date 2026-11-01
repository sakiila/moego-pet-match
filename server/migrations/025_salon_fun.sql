-- 美容台第二轮（design/reviews/2026-10-30-grooming-salon「第二轮」）：熟客名单随开门凭证保存，日结按同一份名单重算到店计划。
-- 熟客 = 开门时玩家在爪印簿给它留过爪印（未撤回）的当天客人。星级奖励写在 result 里，不另设列。
ALTER TABLE pet_match.salon_days ADD COLUMN regulars text[] NOT NULL DEFAULT '{}';

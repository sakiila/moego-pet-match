-- 024–026 新表补授应用角色读写权限（与 appGrants.ts 的 RW_TABLES 一致）；本地未建该角色时跳过。

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'pet_match_app') THEN
    GRANT SELECT, INSERT, UPDATE ON pet_match.salon_progress, pet_match.salon_days, pet_match.rescue_progress TO pet_match_app;
  END IF;
END $$;

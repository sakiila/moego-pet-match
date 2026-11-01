# 一笔护崽账号存档

当前接口契约沿用项目 TypeScript API 类型与 Fastify / Vitest 测试，类型在 `web/src/api/rescue.ts`，回归检查在 `server/__tests__/rescue.test.ts`。本模块不另建 Postman 工作区或公开接口文档。

## 接口

- `GET /api/rescue/progress?playerId=<本人 ID>`：需要现有会话 cookie，响应 `{ progress: { version: 1, currentLevel: 1, completedLevels: [] }, updatedAt: null }`。无云记录时不写数据库。
- `POST /api/rescue/progress`：JSON `{ playerId, progress: { version: 1, currentLevel, completedLevels } }`，返回同样结构，`updatedAt` 为服务端时间。
- 关号为 1 至当前关卡总数；已完成关卡去重、排序。未知字段、非法版本或关号返回 400；未登录返回 401，身份不匹配返回 403，不存在的身份返回 404。
- 只允许本人读写，响应禁止缓存。写入原子合并已完成关卡，不清除其他设备已完成记录；当前关卡以最近一次成功保存为准。重复提交不重复产生奖励或成绩。

## 客户端

登录后按身份读取云记录；首次将旧本机记录合入账号。已完成关卡取并集，本机有待同步的实际操作时保留本机当前关卡，否则以云端当前关卡为准。旧本机缓存继续保留，断网时记录待同步进度；联网、重新聚焦或定时重试后继续同步。上传串行化，较早请求的回执不覆盖较新的本机操作。初始读取失败时可用本机进度继续游戏，存档状态在游戏提示面板显示。

美容台已通过原 `/api/salon` 接口按身份保存已结算的天数、小费和升级；同一天日结重试幂等。营业中离开后重开当天的原规则不变。

## 数据库与上线边界

新增迁移 `026_rescue_progress` 与应用角色读写权限。开发、测试及 ngrok 试玩仅使用各自本地数据库；正式 RackNerd 迁移仍按项目约定先预览、确认后执行，不因本次代码改动自动应用。

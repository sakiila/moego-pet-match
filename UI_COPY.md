# MoeGo 毛孩子全明星 · 首版中英文案草稿

日期：2026-10-22  
文案复核：2026-10-25
状态：文案已接入游戏，与 web/src/i18n/zh.ts、en.ts 同步维护；采用已确认的友好、俏皮、轻吐槽方向。本轮复核玩法提示、数值与当前规则的一致性。

规则依据：[第一版规则总表](V1_RULES.md)、[游戏流程](GAME_FLOW.md)。游戏名称已确认：「MoeGo 毛孩子全明星 / MoeGo Pet All-Stars」。各页已确认的关键文案与其他修订范围见下表；正式信息说明、处理边界与实际页面排版仍需后续核对。

## 逐页校读进度

| 页面 | 当前状态 |
| --- | --- |
| 游戏入口 | 名称已确认；副标题明确 90 秒消消乐，首次直接搜索并选择同事身份 |
| 同事身份 | 带名字的确认按钮已确认，其他文案已作校读修订 |
| 门店首页 | 默认店长宣言已确认，其他文案已作校读修订 |
| 开局准备 | 「开始这班」按钮已确认，90 秒时长放在计时说明中，其他文案已作校读修订 |
| 棋盘与反馈 | 「时间到，收完这波就下班」已确认，其他文案已作校读修订 |
| Report Card | 「这班辛苦啦，看看毛孩子怎么说」已确认，其他文案已作校读修订 |
| 图鉴与卡片详情 | 展示的关键文案已确认，其他文案已作校读修订 |
| 我的宠物 | 展示的关键文案已确认，其他文案已作校读修订 |
| 上传照片 | 「核对处理好，就让毛孩子来上班」成功句已确认，其他文案已作校读修订 |
| 删除申请 | 展示的关键文案已确认，其他文案已作校读修订 |
| 排行榜 | 展示的关键文案已确认，其他文案已作校读修订 |
| 隐藏鱼关 | 展示的关键文案已确认，其他文案已作校读修订 |
| 猜主人 | 展示的关键文案已确认 |
| 设置、退出与访问异常 | 展示的关键文案已确认 |

已确认保留游戏名，用入口副标题解释玩法。首次直接搜索并选择同事身份，按钮使用「以 {playerName} 身份 Clock In / Clock In as {playerName}」，直观核对当前将使用哪个同事身份。

## 使用约定

- 游戏角色台词可以俏皮；身份、保存、上传、删除和错误提示直接说明当前状态。角色台词不作为真实主人的原话展示。
- 界面首次跟随浏览器支持的中文或英文，均不匹配时默认英文；手动选择优先记住。分享图跟随当前界面、单张单语，语言切换只重排同一局结果和对应台词。
- 宠物、同事姓名保留原文；MoeGo、Slack、Smart Scheduling、Grooming Report Card、Fish Report Card 保留名称。中文谐音梗在英文中自然改写，事实与幽默强度保持一致。
- `{petName}`、`{playerName}`、`{ownerName}`、`{fishColorName}`、`{count}`、`{collected}`、`{total}`、`{seconds}`、`{score}`、`{waveScore}`、`{rank}` 和 `{chain}` 为真实显示数据。服务格数与独立宠物数量分别表达，不把同一宠物的多格消除写成多个不同宠物。
- 「已保存」「新收集」「个人新纪录」等完成态按已确认的保存条件显示，重试不重复奖励。称号和评语由本局实际表现决定，翻译或分享不重新抽取。
- 表中的 Key 仅便于后续对照，不代表已创建代码或数据结构。手机小屏优先保留状态和操作，较长说明放在既有详情区域。

## 1. 通用导航与动作

| Key | 中文 | English |
| --- | --- | --- |
| nav.home | 门店 | Shop |
| nav.collection | 宠物图鉴 | Pet Collection |
| nav.leaderboard | 排行榜 | Leaderboard |
| nav.my_pets | 我的宠物 | My Pets |
| nav.settings | 设置 | Settings |
| action.open_shop | 开始营业 | Open Shop |
| action.play_again | 再开一局 | Play Again |
| action.keep_playing | 继续游玩 | Keep Playing |
| action.back_to_shop | 回门店 | Back to the Shop |
| action.retry | 重试 | Try Again |
| action.refresh | 刷新 | Refresh |
| action.cancel | 取消 | Cancel |
| action.close | 关闭 | Close |
| action.back_to_top | 返回顶部 | Back to top |

「再开一局」继续当前报告的模式；首页「开始营业」固定普通宠物局。名称沿用相应页面语境，不增加模式选择窗口。

## 2. 进入与同事身份

### 2.1 游戏入口 · 名称已确认，直接选择身份

| Key | 中文 | English |
| --- | --- | --- |
| access.title | MoeGo 毛孩子全明星 | MoeGo Pet All-Stars |
| access.subtitle | 和同事家的毛孩子，来一局 90 秒消消乐。 | A 90-second match-3 with your coworkers' pets. |
| security.title | 开局验证 | Ready check |
| security.checking | 开局前确认一下，准备好就能玩。 | One quick check before your shift. |
| security.verified | 验证完成，可以开始这班啦。 | All checked. Ready for your shift! |
| security.failed | 验证暂时没有通过，请重试。 | The check did not go through. Please try again. |
| security.starting | 正在开局… | Starting… |
| security.verifying | 毛孩子就位中… | Pets getting in place… |
| security.rate_limited | 操作有点频繁，请稍后再试。 | Too many attempts. Please wait a moment and try again. |
| access.internal | 仅供 MoeGo 同事游玩 | For MoeGo Coworkers |

副标题承担玩法说明。游戏入口直接提供下方的同事身份搜索与带名字的确认按钮，确认后进入门店；文案已接入身份页；页面状态与排版验收记录见 design-qa.md。

手机合并入口 v2 在同一页依次放置游戏名与副标题、较小的身份区标题、搜索与选中卡、信息摘要及确认按钮，页面视觉已确认；信息摘要仍待随正式说明核对。姓名、查询结果与带名字的按钮保持一致，不增加独立欢迎步骤。

### 2.2 同事身份 · 按钮已确认，文案已校读修订

| Key | 中文 | English |
| --- | --- | --- |
| auth.loading | 正在确认登录方式… | Checking sign-in options… |
| auth.setup_title | 设置四位数字密码 | Set a four-digit PIN |
| auth.login_title | 欢迎回来 | Welcome back |
| auth.setup_hint | 第一次来？设置一个密码，下次登录时使用。 | First time here? Set a PIN to use next time you sign in. |
| auth.login_hint | 输入你的四位数字密码，继续开店。 | Enter your four-digit PIN to open the shop. |
| auth.pin_label | 四位数字密码 | Four-digit PIN |
| auth.confirm_label | 再输入一次 | Enter your PIN again |
| auth.invalid_pin | 请输入四位数字。 | Enter four digits. |
| auth.pin_mismatch | 两次密码不一致，请重新确认。 | The PINs don’t match. Please try again. |
| auth.wrong_pin | 密码不对，再试一次。 | That PIN isn’t right. Try again. |
| auth.locked | 密码连续输错，请 15 分钟后再试。 | Too many incorrect attempts. Try again in 15 minutes. |
| auth.pin_exists | 这个身份已设置密码，请输入密码登录。 | This profile already has a PIN. Enter it to sign in. |
| auth.failed | 暂时没能完成登录，请重试。 | We couldn’t sign you in. Please try again. |
| auth.submitting | 正在登录… | Signing in… |
| auth.login | 登录并 Clock In | Sign In & Clock In |
| auth.setup | 设置密码并 Clock In | Set PIN & Clock In |
| auth.forgot | 忘记密码？联系 Bob 核实后重置。 | Forgot your PIN? Contact Bob to verify your identity and reset it. |
| auth.change_player | 返回选择身份 | Choose another profile |
| auth.logout_failed | 暂时没能退出，请重试。 | We couldn’t sign you out. Please try again. |
| identity.title | 你是哪位同事？ | Who's Playing? |
| identity.choose_first | 先选择你的名字 | Pick Your Name |
| identity.search | 搜索你的 Slack 名字 | Search your Slack name |
| identity.hint | 选择自己的身份，成绩和图鉴会记在这里。 | Choose your own profile. Your scores and collection will be saved to it. |
| identity.selected | 当前选择：{playerName} | Selected: {playerName} |
| identity.confirm | 以 {playerName} 身份继续 | Continue as {playerName} |
| identity.menu | {playerName} 的身份菜单 | Profile menu for {playerName} |
| action.clock_out | Clock Out | Clock Out |
| identity.not_found | 没找到你的同事身份。换个名字试试，或联系 Bob 更新资料。 | We couldn't find your coworker profile. Try another name or contact Bob. |
| identity.load_failed | 暂时没能读取同事名单，请重试。 | We couldn't load the team directory. Please try again. |
| info.use_link | 信息使用说明 | How Your Information Is Used |
| info.entry_summary | 游戏会保存并展示名字、头像、成绩和收集记录。点击 Clock In 表示同意信息使用说明；不上传宠物也能玩。 | The game saves and displays your name, avatar, scores, and collection activity. Tapping Clock In means you agree to the information notice. Pet uploads are optional. |
| info.removal_link | 资料删除申请 | Request Data Removal |

身份来自 Slack 同步维护的有效同事名册；选择名字不写成「已验证 Slack 本人」。查询失败与未找到身份使用不同提示，头像缺失使用默认头像，不阻止有效同事游戏。完整说明见下方 2.3。

`info.entry_summary` 放在身份确认按钮附近，并保留完整说明入口；点击「以 {playerName} 身份 Clock In」即表示同意，不增加勾选框或第二次确认弹窗。

2026-10-26 用户选定密码输入 A「独立圆角格」：设置与确认各四格，后续登录仅一组；焦点橙边、输入显示圆点，错误沿用 `auth.wrong_pin` / `auth.pin_mismatch`，文案仍用上表键值。

### 2.3 完整信息使用说明 · 要点已确认，正文为草稿

六项要点已确认：收集内容、展示范围、AI 处理、存储位置、删除方式、同意方式；选择身份前后完整展示同一份正文，不按是否已选身份省略同意方式。须如实写出 AI 处理和实际存储方式。2026-10-25 数据库已迁至 RackNerd，图片继续保留在 R2 亚太区域；中英文存储说明与运行文案保持一致。

| 键 | 中文 | English |
| --- | --- | --- |
| info.full.title | 这个游戏会用到哪些信息 | What This Game Uses |
| info.full.intro | 这是为 MoeGo 同事制作、由 Bob 维护的小游戏。自愿参与，不上传宠物也能玩。 | A game made for MoeGo coworkers and maintained by Bob. Participation is optional; you can play without uploading a pet. |
| info.full.collect | **会记录什么**：Slack 名册中的 ID、名字、头像和工作邮箱（邮箱用于搜索，不展示）；成绩、游玩与收集进度；玩家点赞、宠物固定短句、主人回应及已读状态；你提交的宠物照片、名字、主人信息及删除申请。初始宠物资料来自同事分享的飞书文档。浏览器记住登录状态和偏好；服务器保存密码的加盐哈希、登录凭证及常规访问日志，不保存明文密码。 | **What we record**: Slack directory IDs, names, avatars, and work emails (for search, not display); scores, play and collection progress; player likes, preset pet messages, owner replies, and read status; pet photos, names, owner details, and removal requests you submit. Initial pet data comes from the shared Feishu document. Your browser remembers your sign-in and preferences; the server stores a salted PIN hash, sign-in sessions, and standard access logs, never your plain-text PIN. |
| info.full.display | **会在哪里展示**：名字、头像、成绩、收集记录和称号会在排行榜、玩家卡或宠物卡展示。宠物贴纸和名字用于游戏，玩家卡会列出该同事已上架的宠物名字与收集状态；未收集的他人宠物显示剪影，已收集该宠物的玩家和主人还可查看主人说、处理后的照片，以及爪印簿中的同事姓名、头像、固定短句和主人回应。游戏不验证 Slack 身份，持有链接的人也可能查看，请勿转发链接。 | **Where it shows up**: names, avatars, scores, collection activity, and titles appear on leaderboards, player cards, or pet cards. Pet stickers and names are used in the game. Player cards list a coworker's published pet names and your collection status; other people's uncollected pets appear as silhouettes. Players who collect a pet and its owner can also see the owner's quote, processed photos, and the coworker names, avatars, preset messages, and owner replies in its Pawprint Book. Slack identities are not verified; anyone with the link may be able to view this information. Please do not forward it. |
| info.full.ai | **AI 处理**：上传照片私有保存，通常会去除位置等元数据；设备无法处理时可能保留。Bob 会先去除这些信息，再交给外部 AI 图像服务制作贴纸，核对后上架。游戏只展示处理后的照片，请避免上传不愿分享的人脸、地址等内容。 | **AI processing**: uploads are stored privately. Location and other metadata are usually removed, but may remain if your device cannot process the photo. Bob removes that metadata before sending photos to an external AI image service for stickers, then reviews them before listing. Only processed photos are displayed. Avoid faces, addresses, or other content you do not want to share. |
| info.full.storage | **存在哪里**：游戏服务和数据库在 RackNerd，图片在 Cloudflare R2（亚太）；服务器及 Bob 本地会保留缓存或处理副本。资料仅用于本次游戏，可能在你所在国家或地区以外存储或处理。 | **Where it is stored**: the game and database run on RackNerd; images are in Cloudflare R2 (Asia-Pacific), with cache or processing copies on the server and Bob's device. Data is used only for this game and may be stored or processed outside your country or region. |
| info.full.removal | **想删除怎么办**：登录后在本页或「我的宠物」提交申请；也可直接在 Slack 联系 Bob，无需登录。Bob 人工核实处理，提交不会立即删除；可说明希望移除哪些个人资料。仅移除宠物会保留成绩；Clock Out 不会删除已保存资料。飞书、AI 服务、备份及已保存或分享的副本不能自动同步删除。 | **Want something removed?** Sign in to request removal here or in My Pets, or contact Bob on Slack without signing in. Specify which personal data to remove. Bob reviews requests manually; deletion is not immediate. Removing a pet keeps scores, and Clock Out does not delete saved data. Feishu, AI-service, backup, and saved or shared copies cannot be deleted automatically. |
| info.full.consent | **同意方式**：点击「Clock In」表示同意以上使用方式，仅查看本页不算同意。上传宠物为可选；提交即表示同意照片说明中的处理和展示方式。 | **Consent**: tapping Clock In means you agree to the use described above; viewing this page does not. Uploading a pet is optional. Submitting means you agree to the processing and display described in the photo notice. |


选中卡片展示姓名与头像，确认后只进入门店，不开始 90 秒计时、不增加第二次确认弹窗。带姓名的按钮已确认，名字须与当前选中卡片一致；较长姓名允许换行并保证可读，不把名字截成无法核对的内容。其他身份页文字为校读修订稿。

## 3. 首页与开局准备

### 3.1 门店首页 · 宣言已确认，文案已校读修订

| Key | 中文 | English |
| --- | --- | --- |
| brand.tagline | 在家逆子，在外顶流。✨ | A menace at home.<br>A star in the game. ✨ |
| home.manager | 今日店长 | Today's Shop Manager |
| home.manager_line | 你负责排班，我负责可爱。 | You handle the schedule. I'll bring the cuteness. |
| home.manager_line_maodu | 键盘我踩过了，bug 归店长。 | I walked the keyboard. Today's bugs are on me. |
| home.manager_line_boluo | 我是店长，不是水果，别切。 | Manager, not a fruit. No slicing. |
| manager.poster_title | 店长小海报 | Manager Poster |
| manager.poster_date | {year} 年 {month} 月 {day} 日 · 深圳时间 | {monthName} {day}, {year} · Shenzhen Time |
| home.personal_best | 宠物店个人最好 | Pet Shop Personal Best |
| home.no_record | 第一份营业纪录，等你来写。 | Your first shop record starts here. |
| home.streak_active | 连续 {days} 天开工 · 今天已打卡 | {days}-day streak · clocked in today |
| home.streak_pending | 连续 {days} 天开工 · 今天还没开工 | {days}-day streak · not clocked in yet today |
| home.streak_none | 今天开一局，打卡从今天算起 | Play a round today to start your streak |
| home.sound_tip_title | 开点声音，更好玩 | More fun with sound |
| home.sound_tip_lead | 在下方「设置」中打开 | In Settings below, turn on |
| home.sound_tip_features | 背景音乐和消除音效 | Background Music and Sound Effects |
| home.sound_tip_tail | ，体验更好。 | for more fun.（前含空格） |
| home.photo_notice | 宠物照片由人工核对和处理，难免有误，如有纰漏，请 Slack 联系 @Bob（毛肚和菠萝的铲屎官） | Pet photos are manually reviewed and processed, so mistakes may happen. If you spot an error, please contact @Bob on Slack (Maodu and Boluo's human). |
| home.version | 版本 {version} | Version {version} |
| home.footer_info | 信息使用说明 | Privacy |
| home.footer_removal | 资料删除申请 | Data Removal |
| home.copyright | © {year} {holder} · 由 {author} 制作 | © {year} {holder} · Made by {author} |
| home.update_available | 游戏更新了，刷新后再开工。 | The game was updated. Refresh before your next shift. |
| home.github_link | GitHub：{repository}（在新标签页打开） | GitHub: {repository} (opens in a new tab) |

2026-10-25 首页页尾精简为三行（用户确认）：第一行 `home.footer_info` · `home.footer_removal` · `nav.settings` 小字链接，英文用短文案，打开后的说明页标题仍用 `info.use_link` / `info.removal_link`；第二行版本 · 版权；第三行只显示「GitHub」小链接（读屏用 `home.github_link`）。身份页链接不变。版本号在首页页尾链接下方居中展示，使用低层级小字。格式为 `YYYYMMDD.N`（例如 `20261025.5`）：日期取最新 Git 提交的北京时间，序号取当前分支主线（first-parent）中同日提交数。启动／构建时自动生成并固定到产物，同一提交重复构建不换号，未提交的本地修改不递增。GitHub 构建自动向 Docker 传入相同版本；开发服务运行期间提交后，重启开发服务可读取新值。

版本号下方展示 GitHub 仓库地址 `github.com/sakiila/moego-pet-match`，小字居中并保留下划线，点击在新标签页打开项目首页。`home.github_link` 用作链接的中英文可访问名称，提示新标签页行为；可见地址保持原文。

首页主按钮共用「开始营业 / Open Shop」，进入普通宠物局准备，不直接开始计时；次级入口沿用图鉴、排行榜、我的宠物。个人最好只展示普通宠物局记录，不将鱼关成绩混入首页字段。人工处理提示保留用户指定原句，首页没有鱼关入口或解锁预告。

2026-10-26 用户确认首次声音提示：同一浏览器首次选定身份进入首页后显示一次，气泡左上仅保留音乐图标，指向高亮的「设置」。说明按 lead / features / tail 组合，中文在 lead 后换行，英文自然折行；两项声音名称用橙色强调。点击关闭或设置收起，展示时即记住已提示；刷新、退出再选身份不重复。提示不改变音乐与音效开关；较长页面在提示出现时将设置入口滚入可视范围。

点击右上角头像，在头像下方展开下拉框，显示「Clock Out」（中英文一致）；再次点击头像、点击外部或按 Escape 收起。点击「Clock Out」先撤销当前登录凭证，再清除浏览器记住的身份并返回身份选择页；失败可重试，后续登录输入四位密码。

店长小海报已确认（2026-10-23，图稿 manager-poster-v1）：点门店的今日店长打开预览，海报含店长贴纸、「今日店长 · 名字」、既定宣言与北京日期；不自动弹出。保存与分享沿用成绩卡的 `share.save`、`share.send`、`share.failed`。

2026-10-26 品牌宣传语：用户确认 `brand.tagline` 仅用于店长小海报，按当前界面语言显示单一语言；英文在两句之间换行。首页与身份选择页继续使用 `access.subtitle`，保留 90 秒消消乐介绍。海报宣传语放在收据虚线下、日期上方，保留店长宣言和小票外网址。

默认店长宣言已确认：「你负责排班，我负责可爱。 / You handle the schedule. I'll bring the cuteness.」这是游戏角色台词，不是主人原话，不增加每日随机或其他新机制。

### 3.2 开局准备 · 按钮已确认，文案已校读修订

| Key | 中文 | English |
| --- | --- | --- |
| prep.loading | 毛孩子正在集合…… | Getting the pets ready… |
| prep.preparing | 阵容加载中… | Loading lineup… |
| prep.guests | 本局来客 | This Round's Guests |
| prep.guests_lead | 本局 | This Round's |
| prep.guests_accent | 来客 | Guests |
| prep.own_pet | {petName} 也来啦！ | {petName} is here too! |
| prep.rule | 交换相邻棋子，让 3 个及以上相同宠物连成一线。 | Swap neighbors. Line up 3 or more of the same pet. |
| prep.controls | 可以拖拽，也可以先点一格、再点相邻格。 | Drag to swap, or tap a tile and then its neighbor. |
| prep.timer_hint | 本局 90 秒。准备和读说明不计时，点下方按钮后开始。 | This round lasts 90 seconds. The timer starts when you tap the button below. |
| prep.timer_duration | 90 秒 | 90 seconds |
| prep.start | 开始这班 | Start My Shift |
| prep.failed | 本局还没准备好，请重试。 | This round isn't ready yet. Please try again. |

只有实际入选自家宠物时显示 `prep.own_pet`。最多显示一行，只提示阵容中第一只自家宠物；长名字省略末尾，保留「也来啦」后缀，完整名字保留在悬停提示中。准备、加载和读规则不计时；玩家确认开始后才进入 90 秒。首页不显示鱼缸、鱼关入口或三局预告，`@Bob` 关联已核实的 Slack 身份 `U03FPQWGTN2`（工作区 `T011CF3CMJN`，可指向 `slack://user?team=T011CF3CMJN&id=U03FPQWGTN2` 或 `https://moego.slack.com/team/U03FPQWGTN2`）。

准备是棋盘的计时前状态，不新增独立经营页面；素材与对局准备完成后，才允许点击开始。首次只说明三消和交换方式，工具用法继续按首次自然出现时轻提示。按钮已确认使用「开始这班 / Start My Shift」，90 秒时长写在按钮上方的说明里，保持按钮简短；计时规则不变。其他文案为校读修订稿。

## 4. 普通宠物局：棋盘与反馈 · 收尾句已确认

| Key | 中文 | English |
| --- | --- | --- |
| board.score | 分数 {score} | Score {score} |
| board.time_left | 本局剩余 {seconds} 秒 | Time Left: {seconds}s |
| board.chain | {chain} 连消！ | {chain}-Step Cascade! |
| board.chain_max | ×5 顶格！ | MAX ×5! |
| board.cheer_nice | Nice! | Nice! |
| board.cheer_great | Great! | Great! |
| board.cheer_amazing | Amazing! | Amazing! |
| board.cheer_wow | Wow! | Wow! |
| board.wave_score | +{waveScore} | +{waveScore} |
| board.new_pets | 新认识了 {count} 位毛孩子 | Met {count} New Pets |
| board.reunion | 终于一起下班了！ | Clocking Out Together! |
| board.reunion_hotpot | 毛肚菠萝到齐，开锅！ | Maodu & Boluo are in. Fire up the pot! |
| tutorial.comb | 梳子到位！和邻格交换，梳开一整行或列。 | Comb's ready! Swap with a neighbor to sweep a row or column. |
| tutorial.scissors | 剪刀登场！和邻格交换，清出一个十字。 | Scissors are here! Swap with a neighbor for a cross-shaped clear. |
| tutorial.tool_combo | 相邻工具交换，搭档开工！ | Swap neighboring tools. Teamwork time! |
| tutorial.dryer_merge | 两把剪刀相邻交换，合成吹风机！ | Swap two neighboring scissors to merge them into a hair dryer! |
| tutorial.dryer | 吹风机到位！和任意邻格交换，吹走整个棋盘。 | Hair dryer ready! Swap it with any neighbor to blow the whole board clear. |
| board.move_hint | 卡住啦？试试这一步。 | Stuck? Try This Move. |
| board.shuffle | 换个站位，继续营业。 | A quick reshuffle, then back to work. |
| board.live_offline | 网络断了，这局先停在这里，已有成绩照常保存。 | Connection lost. This round stops here; your score so far still counts. |
| rush.title | 临时加单！ | Rush Order! |
| rush.goal | 20 秒内服务 12 格 | Clear 12 tiles in 20s |
| rush.progress | 已服务 {count}/12 格 · 催单剩余 {seconds} 秒 | {count}/12 tiles · Rush time: {seconds}s |
| rush.success | 安排得明明白白！+1000 分 | All Sorted! +1000 Points |
| rush.expired | 这单没赶上，继续营业！ | Missed this one. Keep the shop rolling! |
| round.last_seconds | 最后 10 秒，稳住这班。 | Final 10 Seconds. You've Got This. |
| round.finishing | 时间到，收完这波就下班。 | Time's up. Clocking out after this chain. |
| round.finished | 收工啦！ | Shift Complete! |
| round.thanks | 这一班辛苦啦 | You made this shift! |
| board.title | Smart Scheduling | Smart Scheduling |
| board.tagline | 拖一拖，安排得明明白白。 | Drag it, sort it. |
| board.time_label | 本局剩余 | Time Left |
| board.score_label | 分数 | Score |
| board.exit | 退出 | Exit |
| rush.remaining | 催单剩余 {seconds} 秒 | Rush: {seconds}s |
| rush.served | 已服务 {count}/12 格 | {count}/12 tiles |

2026-10-25 棋盘确认稿：临时加单采用前台夹单小票，倒计时显示「还剩 N 秒 / Left N s」，底行仅保留已服务格数与进度条，不再重复显示 `rush.goal`。20 秒服务 12 格的规则不变。用于强调色与粗数字的分段 key 为 `rush.title_lead` / `rush.title_accent`、`rush.seconds_lead` / `rush.seconds_unit`、`rush.served_lead` / `rush.served_unit`、`rush.success_lead` / `rush.success_accent`、`rush.bonus` / `rush.bonus_unit`；分别组合成上表完整事实，不新增奖励。收工的感谢句只在至少有一张实际服务过的贴纸时随头像出现，零服务局仅挂牌。

催单在游戏时钟第 30 秒触发，目标和倒计时区分主时钟，成功才显示 +1000。`board.chain` 的链数与计分倍率分别计算，不因为显示第六轮就变成六倍。新宠提示是局内暂记，正式收集等结算保存；同次连消合并一条，家庭团聚按同家每局一次。提示、收集和团聚不叠满棋盘。`round.finishing` 只在最后有效连消仍待结算时显示，`round.last_seconds` 不新增奖励。

加分飘字已确认每个逻辑清除批次合并一条。`{waveScore}` 为本批次去重后、按当前连消倍率计算的清除分，不是累计总分，也不含催单 +1000；同批工具命中不拆成多条，补落形成下一批消除时再显示下一条。任务奖励继续用 `rush.success` 原位反馈，固定总分按实际结算实时更新，两种模式一致。

到时收尾句已确认：「时间到，收完这波就下班。 / Time's up. Clocking out after this chain.」只表达正在完成已生效的最后连消，不开放新操作、不自动引爆闲置工具或额外加分；没有待完成连消时直接进入正常结算，不为台词增加停留。

## 5. Report Card、称号与分享 · 副标题已确认

| Key | 中文 | English |
| --- | --- | --- |
| report.title | Grooming Report Card | Grooming Report Card |
| report.subtitle | 这班辛苦啦，看看毛孩子怎么说。 | Shift complete. Here's what your MVP has to say. |
| report.final_score | 本局得分 | Round Score |
| report.mvp | 本局 MVP：{petName} | This Round's MVP: {petName} |
| report.service_tiles | 服务格数 | Tiles Served |
| report.highest_chain | 最高连消 | Longest Cascade |
| report.tools_used | 工具发动次数 | Tools Activated |
| report.new_collection | 本局新收集 | New to Your Collection |
| report.personal_best | 个人新纪录！ | New Personal Best! |
| report.developer_certified | 开发者家的认证 | Developer's pets, certified |
| report.quiz_bonus | 含猜家长 +{points} | Incl. owner quiz +{points} |
| report.saving | 正在保存本局结果…… | Saving Your Results… |
| report.saved | 本局结果已保存 | Results Saved |
| report.sync_retryable | 暂未确认保存，可在当前报告重试。 | Saving hasn't been confirmed. You can retry from this report. |
| report.sync_retry | 重试保存 | Retry Saving |
| report.validation_failed | 本局结果未通过检查，未计入线上记录。 | This round didn't pass validation and wasn't recorded online. |
| report.generic_title | 本局成绩 | This Round's Results |
| report.generic_caption | 今天的营业成果，记在这里。 | Your shift, in the books. |
| share.open | 分享成绩 | Share Results |
| share.preview | 成绩卡预览 | Results Card Preview |
| share.save | 保存图片 | Save Image |
| share.send | 分享图片 | Share Image |
| share.player | 本局玩家：{playerName} | Played by: {playerName} |
| share.failed | 图片还没生成好，请重试。 | We couldn't create the image. Please try again. |
| share.generating | 正在生成图片… | Creating image… |

`report.subtitle` 只用于有真实服务的普通宠物局；零服务使用下方店长鼓励，省略 MVP，不编造宠物满意或洗护成果。保存失败、校验失败不伪装已上榜；服务端确认严格超过该模式已有个人最好后才显示新纪录，首个成绩不算突破。原 MVP 下架时用通用 MoeGo 图案和中性标题承接，保留真实统计，不改选 MVP。分享按钮不等待揭晓动画，不放二维码。

普通宠物局的页头副标题已确认：「这班辛苦啦，看看毛孩子怎么说。 / Shift complete. Here's what your MVP has to say.」，承接「收工」并引出本局 MVP 的评语。副标题是普通说明文字，不增加领取评语或点开评语的步骤；最终分数立即显示、MVP 与称号随后出现的既定揭晓，以及再开／分享按钮可操作的规则不变。

手机报告已确认正文可滚动，底部固定「再开一局 / Play Again」与「分享成绩 / Share Results」。保存状态随正文结果展示；固定操作不增加领取、确认或强制观看步骤，正文末尾不得被按钮遮挡。

成绩重试已确认保持简单：仅在当前报告页保留未保存结果并提供 `report.sync_retry`；离开、刷新或关闭后不提供未保存结果的恢复入口，不增加首页待同步提示或历史页。已发出的请求如果实际保存成功，已保存记录仍保留；提示不能把未确认保存写成已上榜或已解锁。

预览里的操作已确认（2026-10-23）：「保存图片」始终下载 PNG；浏览器支持分享图片文件时另显示「分享图片」（`share.send`），调起系统分享面板，不自动发送。

2026-10-25 分享图片底部统一附上 `https://star.baobo.me/`：普通／鱼关成绩卡与店长小海报放在小票外的独立页脚，采用较轻字重；贴纸册放在既有页尾文案下方，两行间留足空白。中英文均保留相同完整网址，不翻译。系统图片分享附带相同网址文字。

成绩分享卡的玩家署名已确认使用 `share.player`，取原对局玩家姓名，保持次级字号；不使用当前查看者或 MVP 主人姓名替代，切换语言时姓名保持原文。本轮未增加玩家头像、联系方式或新奖励。

### 按实际表现选用的角色评语

普通宠物局与鱼关共用同一套固定优先级，先选择首个满足条件的场景，再从该场景的 5 条评语中选一条（与称号体系独立计算，不新增竞技分）：

| 优先级 | 触发条件 | Key / 场景 | 中文 | English |
| --- | --- | --- | --- | --- |
| 1 | 有效服务格数 `== 0` | `review.pet.no_service` / 零服务，由店长鼓励 | 我先可爱，你慢慢来。 | Take your time. I'll be cute. |
| 2 | 单次操作最高连消 `>= 5` | `review.pet.high_chain` / 高连消 | 等等，我还没反应过来！ | Wait! I'm still catching up! |
| 3 | `rushCompleted == true` | `review.pet.rush_success` / 催单成功 | 赶上了，我撤回那个眼神。 | On time. I take back that look. |
| 4 | 发动过梳＋梳、梳＋剪合体或吹风机 | `review.pet.tool_combo` / 实际发动过道具合体 | 有两下子，比我多两下。 | You've got skills. I brought none. |
| 5 | 其他有真实服务的完整对局（有效服务格数 `>= 1`） | `review.pet.normal` / 有真实服务的普通完成 | 先抱抱，别的等会儿。 | Cuddles first. Everything else later. |

鱼关 `review.fish.*`（见第 8 节）按完全相同的 1–5 优先级判定。英文表达不是主人的真实名言。

2026-10-25 结算评语扩充为每个场景 5 条，共 50 条中英文对应文案。上表及第 8 节列出各场景的第 1 条，以下为第 2–5 条。同一局的评语变体保持固定，报告重开、保存重试、分享与切换语言不重新抽取；新对局可出现同场景的其他表达。本次按用户选定的第二版替换全部 50 句：中文用简短的撒娇、嘴硬、贪吃、装忙与轻吐槽，英文保留对应笑点与口吻，不逐字硬译。评语不要求玩家理解连消、合体或道具术语；零服务用轻松鼓励或玩笑，不编造本局已服务的表现。

| Key | 中文 | English |
| --- | --- | --- |
| review.pet.no_service.2 | 没事，我也刚睡醒。 | It's fine. I just woke up too. |
| review.pet.no_service.3 | 开工？我以为开饭。 | Work time? I heard snack time. |
| review.pet.no_service.4 | 这把算热身，我说了算。 | Warm-up round. I make the rules. |
| review.pet.no_service.5 | 不急，我还没伸完懒腰。 | No rush. Still stretching. |
| review.pet.high_chain.2 | 还有？零食都快吃完了。 | More? I'm running out of snacks. |
| review.pet.high_chain.3 | 你忙你的，我已经看呆。 | Carry on. I'm busy staring. |
| review.pet.high_chain.4 | 刚才没看清，再来。 | Missed that. Do it again. |
| review.pet.high_chain.5 | 行吧，刚才算你帅。 | Fine. That was pretty cool. |
| review.pet.rush_success.2 | 我急，是因为饭点到了。 | I'm in a hurry. It's dinner time. |
| review.pet.rush_success.3 | 催你的事，替我保密。 | Don't tell anyone I rushed you. |
| review.pet.rush_success.4 | 好了，不用喊我家长了。 | Fine. No need to call my human. |
| review.pet.rush_success.5 | 下次加急，我自带零食。 | Next rush, I'll bring snacks. |
| review.pet.tool_combo.2 | 我躺好了，你看着办。 | I'm comfy. Do your thing. |
| review.pet.tool_combo.3 | 顺便挠挠？就一下。 | A little scratch too? Just one. |
| review.pet.tool_combo.4 | 动静挺大，我先装睡。 | Bit loud. I'll pretend to sleep. |
| review.pet.tool_combo.5 | 嘘，我在假装上班。 | Shh. I'm pretending to work. |
| review.pet.normal.2 | 好了，轮到你夸我。 | Okay, your turn to praise me. |
| review.pet.normal.3 | 嘴上嫌弃，心里续约。 | Acting picky. Secretly rebooking. |
| review.pet.normal.4 | 别停，我才刚躺好。 | Don't stop. I just got comfy. |
| review.pet.normal.5 | 人可以走，零食留下。 | You may go. The snacks stay. |
| review.fish.no_service.2 | 别紧张，先吐个泡泡。 | Nervous? Blow a bubble first. |
| review.fish.no_service.3 | 等等，我游反了。 | Wait. Wrong way. |
| review.fish.no_service.4 | 慢慢来，我先绕一圈。 | Take your time. I'll do a lap. |
| review.fish.no_service.5 | 本鱼批准，下次再试。 | This fish approves another try. |
| review.fish.high_chain.2 | 我都忘了往哪儿游了。 | I forgot where I was swimming. |
| review.fish.high_chain.3 | 泡泡还没吐完，又来了！ | More? Let me finish this bubble! |
| review.fish.high_chain.4 | 刚才那段，我要吹一年。 | I'm bragging about that all year. |
| review.fish.high_chain.5 | 这热闹，够我下饭了。 | Dinner and a show. I'm in. |
| review.fish.rush_success.2 | 我没急，尾巴自己动的。 | Not nervous. That's just my tail. |
| review.fish.rush_success.3 | 没事了，我先潜水。 | Crisis over. Going quiet. |
| review.fish.rush_success.4 | 刚才那串泡泡，是催你的。 | Those bubbles meant 'hurry up.' |
| review.fish.rush_success.5 | 催完就跑，有点不好意思。 | Rushed you, then left. Awkward. |
| review.fish.tool_combo.2 | 小点声，隔壁虾在睡觉。 | Keep it down. The shrimp's asleep. |
| review.fish.tool_combo.3 | 我负责游，你负责秀。 | You show off. I'll swim. |
| review.fish.tool_combo.4 | 这排场，我要收门票了。 | I should sell tickets to this. |
| review.fish.tool_combo.5 | 这手艺，隔壁虾知道吗？ | Do the shrimp next door know? |
| review.fish.normal.2 | 本店工资，发鱼粮吗？ | Do you pay in fish food? |
| review.fish.normal.3 | 我先下班，你帮我看缸。 | Clocking out. Watch my tank. |
| review.fish.normal.4 | 认识你了，下次不躲。 | I know you now. No hiding next time. |
| review.fish.normal.5 | 别送了，我知道回缸的路。 | No escort. I know the way to my tank. |

### 既定主称号的中英文对应

| 实际触发条件（按既定优先级） | 中文 | English |
| --- | --- | --- |
| 剪刀＋剪刀全盘合体；鱼关对应珍珠贝壳双合体 | 这下真没了 | Poof. All gone. |
| 单次操作最高连消达到 5 轮 | 我手都松开了 | I let go. It kept going. |
| 催单成功 | 急什么我会消 | Relax. I got this. |
| 实际发动至少 3 个工具 | 道具比我还忙 | My tools work harder. |
| 最后 3 秒发起有效操作 | 差点准时下班 | Almost clocked out. |
| 其他完整结束的对局 | 这班没白上 | That counts as work. |

2026-10-24 用户确认改用趣味称号章（`assets/icons/report-title-stamps-original-v1`，每款中英两版）上的文案，替换原「全店大扫除负责人」等称号名；i18n key、触发条件与优先级不变，报告页与分享卡显示对应语言的称号章图片。普通局和鱼关使用同一套既定称号及判定，鱼关工具按对应能力计数。称号只发一个，不能因换外观或语言切换重新判定。

## 6. 图鉴、搜索、我的宠物与竞猜

### 6.1 图鉴与卡片详情 · 关键文案已确认

| Key | 中文 | English |
| --- | --- | --- |
| collection.progress | 已收集 {collected} / {total} 位毛同事 | Pets Collected: {collected} / {total} |
| collection.filter_all | 全部 | All |
| collection.filter_collected | 已收集 | Collected |
| collection.filter_uncollected | 未收集 | Not Collected |
| collection.empty | 第一位毛同事，等你开门服务。 | Your first furry colleague is waiting. Time to open up! |
| collection.search | 搜宠物名或主人名 | Search pets or owners |
| collection.search_scope | 宠物名可搜全部已上架宠物；主人名搜已收集和自家的宠物。 | Search all listed pets by name. Owner searches cover collected pets and your own. |
| collection.search_empty | 当前范围里没找到。试试宠物名，或换个筛选。 | No matches in this view. Try a pet's name or a different filter. |
| collection.view_list | 列表 | List |
| collection.view_sheet | 贴纸册 | Sticker Book |
| collection.sheet_hint | 按主人和宠物名排序 · 点贴纸看详情 | Sorted by owner, then pet name · Tap a sticker for details |
| collection.sheet_title | {playerName} 的贴纸册 | {playerName}'s Sticker Album |
| collection.sheet_share | 分享贴纸册图片 | Share Sticker Album |
| collection.sheet_share_hint | 我的毛孩子朋友，都在这里啦 | All my furry friends, right here. |
| collection.sheet_preview | 贴纸册图片预览 | Sticker Album Preview |
| pet.owner | 主人 | Owner |
| pet.owner_developer | 本游戏开发者 | the game's developer |
| pet.original_photo | 翻面看原图 | Flip for the Original Photo |
| pet.owner_quote | 主人说 | A Word from Home |
| pet.unlisted | 这位伙伴已下架，回图鉴看看其他伙伴吧。 | This pet is no longer listed. Browse the rest of the collection. |
| pet.quote_more | 展开全文 | Read More |
| pet.quote_less | 收起 | Show Less |
| pet.flip_back | 翻回正面 | Flip Back |
| pet.known_by_one | 已有 1 位同事认识了 TA | 1 coworker has met this pet |
| pet.known_by_other | 已有 {count} 位同事认识了 TA | {count} coworkers have met this pet |
| pet.known_by_more | 还有 {count} 位同事 | and {count} more |

`pet.owner_quote` 下方显示飞书原介绍的原文摘录（不翻译，过长截取前一两句），或 Bob 手工补录的主人名言；两者都没有时隐藏整块。

`pet.known_by_*` 只在已收集或自家宠物详情正面底部出现，人数与下方同事头像均包含已收集的当前登录用户（2026-10-25 调整）；人数为 0 时整区隐藏，人数为 1 用 `_one`，其余用 `_other`；下方头像叠放超出 5 位时显示「+{count}」，`pet.known_by_more` 作为该标记的无障碍朗读文本。

图鉴展示的关键文案已确认。2026-10-26 用户要求移除宠物详情下的收集条件长提示及英文。宠物仍在本局实际服务过、完整结束且结果保存成功后自动收集，不要求另点领取或手动保存。单纯登场、点选或查看卡片不算收集。搜索空结果只说明当前范围没有匹配，不表示该同事没有宠物。没有已收集宠物时，提示与未收集剪影列表并存，不以空白页替代列表。既定排序、搜索范围和收集条件不变。

### 6.2 我的宠物 · 关键文案已确认

| Key | 中文 | English |
| --- | --- | --- |
| my_pets.empty | 暂时没有与你关联的已上架宠物。 | No listed pets are linked to you yet. |
| my_pets.list_scope | 新提交的宠物，人工处理并上架后可在这里查看。 | New submissions can be viewed here after they're prepared, reviewed, and listed. |
| my_pets.add | 添加我家毛孩子 | Add My Pet |
| my_pets.view | 查看资料 | View Profile |
| my_pets.collection_hint | 这里能看完整资料；棋盘上服务过 TA，完整收工、成绩保存成功后，就会自动收进图鉴。 | Their full profile is available here. Serve them on the board and finish the round; they'll join your collection once your result is saved. |

「我的宠物」展示的关键文案已确认。完整资料仅指当前所选同事身份关联的已上架宠物，不开放其他未收集宠物的主人信息。收集说明仅对尚未收集的自家宠物使用，查看资料不改变收集进度。`my_pets.list_scope` 是静态上架说明，不代表某份上传已收到或正在处理，也不增加提交进度、审核状态或自动上架通知。

### 6.3 猜主人 · 关键文案已确认

| Key | 中文 | English |
| --- | --- | --- |
| quiz.question | {petName} 的家长是谁？ | Who is {petName}'s human? |
| quiz.correct | 认亲成功！总分 +{points} | You Found Their Human! +{points} points |
| quiz.incorrect | 差一点！原来是 {ownerName}。 | Not quite! It's {ownerName}. |
| quiz.developer_correct | 没错，就是写这个游戏的那位。 | Yep, the one who built this game. |
| quiz.developer_incorrect | 它们可是开发者家的猫。 | They're the developer's cats. |
| quiz.skip | 跳过 | Skip |

题目、答对、答错与跳过四处文案已确认。答题后在原卡片揭晓真实主人头像与名字，错误反馈不责备玩家；可跳过，不增加确认步骤，也不影响本局成绩与下一局。文案不承诺答题奖励。

排序保持已收集优先、新收集靠前；未收集始终是名字与剪影，搜索不揭晓主人。`collection.empty` 仅在没有任何已收集宠物时显示；搜索空结果不表示目录缺资料或该同事没有宠物。`my_pets.collection_hint` 仅用于尚未收集的自家宠物。主人名言只在真实、自愿提供时显示，缺少时省略。竞猜沿用既定频率及资格，不编造候选主人；答对总分 +1000，答错不扣分。2026-10-24 已加入永久收集成就，按本节新增文案展示称号与本局新解锁徽章，成就不加竞技分。贴纸册视图格内不放文字，读屏按「宠物名 · 未收集」朗读未收集格（复用 `collection.filter_uncollected`），已收集格只读宠物名。

## 7. 排行榜 · 关键文案已确认

| Key | 中文 | English |
| --- | --- | --- |
| leaderboard.pets | 宠物店 | Pet Shop |
| leaderboard.fish | 摸鱼分店 | Fish Tank |
| leaderboard.ai | AI 榜 | AI Board |
| leaderboard.ai_note | 这里是 AI 挑战的成绩：AI 代打随便用，和真人榜分开排名。 | AI Challenge scores live here. Bots welcome; this board is ranked apart from human play. |
| leaderboard.ai_challenge | 开始 AI 挑战 | Start AI Challenge |
| leaderboard.near_me | 我附近 | Near Me |
| leaderboard.all | 全榜 | All Rankings |
| leaderboard.find_me | 回到我附近 | Back to Near Me |
| leaderboard.near_range | 第 {from}–{to} 名 · 你的前后 | Ranks {from}–{to} · around you |
| leaderboard.rank | 名次 | Rank |
| leaderboard.best_score | 最好成绩 | Best Score |
| leaderboard.no_score | 本模式还没有你的已保存成绩。开一局，留下第一笔纪录。 | No saved score in this mode yet. Play a round to get on the board. |
| leaderboard.tied_rank | 同分并列 | Shared Rank |
| leaderboard.top_players | 领先玩家 | Top Players |
| leaderboard.hall_of_fame | 毛孩子光荣榜 | Pet Hall of Fame |
| leaderboard.tagline | 谁把毛孩子安排得最明白？ | Who keeps the fur crew in line? |
| leaderboard.points | {score} 分 | {score} pts |
| leaderboard.colleague | 同事 | Coworker |
| leaderboard.scope | 榜单范围 | Board range |
| leaderboard.today | 今日榜 | Today |
| leaderboard.all_time | 总榜 | All-Time |
| leaderboard.today_caption | {date} · 今天全公司同一盘棋 | {date} · Same board for everyone today |
| leaderboard.today_best | 今日最好 | Today's Best |
| leaderboard.today_empty | 今天还没有人开工，你来第一个。 | Nobody has clocked in today. Be the first. |
| leaderboard.today_no_score | 今天还没有你的成绩。开一局，上今日榜。 | No score from you today yet. Play a round to get on today's board. |
| report.today_first | 今日第 1 名，全店最明白 | #1 today. Nobody runs the shop better. |
| report.today_rank | 今日第 {rank} 名 | #{rank} today |
| report.today_alone | 今天第一个开工，等同事来挑战 | First to clock in today. Let's see who follows. |
| report.streak_day | 打卡第 {days} 天 | Day {days} streak |
| report.next_up_label | 店长说 | Manager says |
| report.next_up_named_label | {name} 店长说 | Manager {name} says |
| report.next_up_fish | 再完成 {n} 局，解锁一个隐藏彩蛋。 | Finish {n} more round(s) to unlock a hidden surprise. |
| report.next_up_cats | 再认识 {n} 只猫，解锁称号「{title}」。 | Meet {n} more cat(s) to unlock the “{title}” title. |
| report.next_up_dogs | 再认识 {n} 只狗，解锁称号「{title}」。 | Meet {n} more dog(s) to unlock the “{title}” title. |
| report.next_up_friends | 再认识 {n} 只毛孩子，解锁称号「{title}」。 | Meet {n} more pet(s) to unlock the “{title}” title. |
| report.next_up_species | 再认识 {n} 种新动物，解锁称号「{title}」。 | Meet {n} more kind(s) of animal to unlock the “{title}” title. |
| report.next_up_neighbors | 再认识 {n} 位同事家的毛孩子，解锁称号「{title}」。 | Meet pets from {n} more coworker(s) to unlock the “{title}” title. |
| report.next_up_album | 再认识 {n} 只，就集齐全部毛孩子，解锁称号「{title}」。 | Meet {n} more to complete the collection and unlock the “{title}” title. |
| report.next_up_milestone | 再认识 {n} 只毛孩子，图鉴就到 {percent}%。 | Meet {n} more pet(s) and your collection hits {percent}%. |
| report.next_up_tomorrow | 明天换一盘新棋，今日榜重新排。 | New board tomorrow. Today’s ranks reset. |
| report.tip_comb | 四只相同毛孩子连成直线，会生成梳子；和邻格交换，清一整行或列。 | Match 4 identical pets in a line to make a comb. Swap it with a neighbor to clear a row or column. |
| report.tip_scissors | 相同毛孩子连成 L、T 或＋形（没有五连直线），生成剪刀；和邻格交换清十字。 | Match identical pets in an L, T or + with no line of 5 or more to make scissors. Swap the scissors with a neighbor to clear a cross. |
| report.tip_dryer | 五只及以上相同毛孩子连成直线，会生成吹风机；和任意邻格交换，清空全盘！ | Match 5 or more identical pets in a line to make a hair dryer. Swap it with any neighbor to clear the whole board! |
| report.tip_comb_comb | 两把相邻的梳子交换，合体清十字，试试看！ | Swap two neighboring combs to clear a cross. Give it a try! |
| report.tip_comb_scissors | 相邻的梳子和剪刀交换，能清除落点附近三行三列。 | Swap a comb with neighboring scissors to clear three rows and three columns around the landing spot. |
| report.harvest | 本局收获 | This Round's Haul |
| report.new_title_tag | 新称号 | New title |
| leaderboard.challenge | 再挑战一次 | Play Another Round |
| leaderboard.load_failed | 暂时没能读取排行榜，请重试。 | We couldn't load the leaderboard. Please try again. |

2026-10-25「店长说」加入玩法提示：普通局保存后，每局只显示一句，约一半对局从五条道具提示（梳子、剪刀、吹风机、梳＋梳、梳＋剪）中随机抽一条，另一半保留原有进度预告；按对局 ID 固定抽签，猜主人、分享或切换语言不重新抽取。鱼关解锁邀请仍优先，鱼关报告不显示这些宠物工具提示。报告不再轮播双剪刀合成提示；局内双剪刀／双珍珠贝壳合成与相应带教仍保留，详见 V1_RULES「道具合体与吹风机」。

默认领先玩家＋本人附近，名次使用真实并列结果，未保存的成绩不生成名次。鱼榜标签仅对个人已发现鱼关的玩家显示，不放锁定标签或解锁预告。挑战当前榜单对应模式，不新增挑战邀请或相同棋盘对战。

`leaderboard.top_players`（领先三人小标题）、`leaderboard.colleague`（列表表头，与 `leaderboard.rank`、`leaderboard.best_score` 一起）于 2026-10-24 按 mobile-leaderboard-v1 确认补入。2026-10-25 取消本人行的「你 / You」标签，仅保留橙色高亮；并列仍在行内标「同分并列」，不另加页脚说明。

2026-10-24 排行榜页改为「毛孩子光荣榜 / Pet Hall of Fame」标题字标（图片，读屏读 `leaderboard.hall_of_fame`）与副标题 `leaderboard.tagline`；排行记录的是个人最好成绩，副标题不写「今天」。领奖台分数用 `leaderboard.points`。领奖台上方不再显示 `leaderboard.top_players`。鱼关页签仍只对已发现鱼关的玩家显示，不加锁定标签或解锁预告。

聚焦本人及相邻名次的视图标签 2026-10-27 改为「我附近 / Near Me」（原「我的名次 / My Rank」易被理解为完整名次），列表上方用 `leaderboard.near_range` 标出实际名次段；保留已定的邻近排名列表，不改成只显示本人；「回到我附近」回到该视图。全榜标签用「All Rankings」，与棋盘区分。无成绩提示仅在数据读取成功且当前模式确无已保存成绩时显示，读取失败用对应重试提示；真实已保存的 0 分仍是记录。无成绩时先展示全榜，不生成虚构名次。本页展示的关键文案已确认，排名规则与模式入口不变。

## 8. 已发现后的 Peter 小鱼关 · 关键文案已确认

| Key | 中文 | English |
| --- | --- | --- |
| fish.invitation | Peter 悄悄递来一个鱼缸：这批客人不用吹干。 | Peter slips you a fish tank. These guests can skip the blow-dry. |
| fish.invitation_action | 去看看 | Take a Peek |
| fish.prep_title | 小鱼也来排班啦 | The Fish Have Appointments Too |
| fish.board_title | 小鱼也来排班啦 | The Fish Have Appointments Too |
| fish.prep_rule | 交换相邻棋子，让 3 个及以上同色小鱼连成一线。 | Swap neighbors. Line up 3 or more fish of the same color. |
| ai.prep_rule | AI 挑战：可以让 AI 代打，成绩只上 AI 榜，不计图鉴、打卡和称号。 | AI Challenge: let a bot play if you like. Scores go to the AI Board only, not your Petdex, streak, or titles. |
| fish.big_wave | 大浪花 | Big Wave |
| fish.conch | 海螺 | Conch |
| fish.conch_hint | 和邻格交换，螺口喷出水流，清一行或一列。 | Swap with a neighbor to sweep a row or column. |
| fish.pearl_shell | 珍珠贝壳 | Pearl Shell |
| fish.pearl_shell_hint | 和邻格交换，贝壳一开，清出一个十字。 | Swap with a neighbor. It pops open and clears a row and column. |
| fish.rush_title | Peter 的小鱼加急啦！ | A Rush Order from Peter! |
| fish.rush_goal | 20 秒内清除 12 格 | Clear 12 tiles in 20s |
| fish.rush_progress | 已清除 {count}/12 格 · 催单剩余 {seconds} 秒 | {count}/12 tiles cleared · Rush time: {seconds}s |
| fish.report_title | Fish Report Card | Fish Report Card |
| fish.report_subtitle | 今天，这批客人不用吹干。 | These guests can skip the blow-dry. |
| fish.report_mvp | 本局 MVP：{fishColorName} | This Round's MVP: {fishColorName} |
| fish.report_tiles | 清除格数 | Tiles Cleared |
| fish.leaderboard | 摸鱼分店排行榜 | Fish Tank Leaderboard |
| fish.prep_loading | 小鱼正在入缸…… | The fish are swimming in… |
| fish.rush_served | 已清除 {count}/12 格 | {count}/12 tiles cleared |
| tutorial.big_wave_merge | 两个珍珠贝壳相邻交换，合成大浪花！ | Swap two neighboring pearl shells to merge them into a big wave! |
| tutorial.big_wave | 大浪花到位！和任意邻格交换，卷走整片海底。 | Big wave ready! Swap it with any neighbor to sweep the whole seabed. |
| tutorial.conch | 海螺：和邻格交换，螺口喷出水流，清一行或一列。 | Conch: swap with a neighbor to sweep a row or column. |
| tutorial.pearl_shell | 珍珠贝壳：和邻格交换，贝壳一开，清出一个十字。 | Pearl Shell: swap with a neighbor to clear a row and column. |
| review.fish.high_chain | 谁开的派对？没通知我？ | A party? Where's my invite? |
| review.fish.rush_success | 赶上饭点了，原谅你。 | Dinner on time. You're forgiven. |
| review.fish.tool_combo | 吹风机就免了。 | I'll skip the blow-dry. |
| review.fish.normal | 我嘴很严，只吐泡泡。 | I keep secrets. Only bubbles escape. |
| review.fish.no_service | 我没摸鱼，我就是鱼。 | Not slacking. Just being a fish. |

邀请仅在第三个有效完整普通局成功保存后的报告出现，不用于首页或提前预告。点击只是进入准备页，个人解锁已保存；未点击也可随后从鱼榜重玩。鱼关规则说明保留「连成一线」含义：直线三消与已确认的四消、五连、L / T 形规则并用；`{fishColorName}` 是本局鱼色类别的界面名称，使用相应语言，不是给个体鱼编造姓名。零服务省略 MVP；海螺／珍珠贝壳沿用梳子／剪刀能力、合体和称号条件，鱼关不使用毛发评语。

`fish.prep_loading`、`fish.rush_served`、`tutorial.conch`、`tutorial.pearl_shell`（原 `tutorial.water_jet`、`tutorial.bubble_machine`）于 2026-10-23 确认补入：后三条由已确认的名称、说明与 `fish.rush_progress` 拆分或拼成；鱼关工具合体带教复用通用的 `tutorial.tool_combo`。

2026-10-24 按 V1_RULES 已定的海底元素改名并确认文案：`fish.water_jet`／`fish.bubble_machine`（及 `_hint`）改为 `fish.conch`／`fish.pearl_shell`，带教键同步改为 `tutorial.conch`／`tutorial.pearl_shell`；`tutorial.big_wave_merge` 改为珍珠贝壳合成。`fish.big_wave`、`tutorial.big_wave` 与评语中的「水流」「水花」不变。

2026-10-26 界面统一：准备页与局内标题使用已确认的 Smart Scheduling 字标，局内副标题复用 `board.tagline`。准备页的交换图标、`prep.controls`、`prep.timer_hint` 与普通关一致，`fish.prep_rule` 采用相同句式并保留同色小鱼。用户确认只统一提示、保留海底道具，因此局内带教统一使用 `tutorial.comb`、`tutorial.scissors`、`tutorial.dryer_merge`、`tutorial.dryer` 与 `tutorial.tool_combo` 的原图标和文案；上表四条海底带教文案保留历史记录，不再用于局内提示。鱼关催单进度仍用「已清除」表达格数，不表示独立鱼的数量，倒计时和奖励条件不变。

鱼色名称沿用当前素材清单的中英文展示名；例如「天蓝色 / Sky Blue」是一个鱼色类别，不是个体鱼的名字。鱼报告的「清除格数」与工具、连消统计仍按同一套真实结算口径，排行榜入口指向当前已解锁的鱼榜。

邀请、准备规则、水族道具与鱼关评语的关键文案已确认；只有已触发的玩家能在对应局外位置看到这些内容，不以本段文案增加首页预告或提前模式入口。「不用吹干」是已定鱼关主题梗，不表示真实洗护操作。

## 9. 上传照片与删除申请

### 9.1 上传照片 · 成功句已确认，文案已校读修订

| Key | 中文 | English |
| --- | --- | --- |
| upload.title | 添加我家毛孩子 | Add My Pet |
| upload.photo_hint | 每次添加一只宠物，选一张主体清楚的照片。 | Add one pet at a time with a clear photo of them. |
| upload.choose_photo | 选择照片 | Choose a Photo |
| upload.change_photo | 换一张 | Choose Another Photo |
| upload.preview | 原图预览 | Original Photo Preview |
| upload.preview_hint | 这是原图预览。游戏形象会在人工处理和核对后上架。 | This is the original photo. The game portrait will be manually prepared and checked before it goes live. |
| upload.pet_name | 宠物名字 | Pet Name |
| upload.pet_name_placeholder | 填写宠物名字 | Enter your pet's name |
| upload.owner_quote | 主人说（选填） | A Word from Home (Optional) |
| upload.owner_quote_placeholder | 用英文对大家介绍一下这位毛孩子 | Introduce your pet to everyone in English |
| upload.owner_quote_english | 主人说只能用英文字母、数字和英文标点。 | Please use English letters, numbers, and punctuation only. |
| upload.owner | 主人：{ownerName} | Owner: {ownerName} |
| upload.owner_hint | 将以当前游戏身份提交。 | This submission will use your current game profile. |
| upload.use_info | 查看照片展示与处理说明 | Photo Use and Processing |
| upload.display_summary | 提交即同意将照片交给外部 AI 制作贴纸，并在上架后展示处理后的照片、宠物资料和主人信息。不上传也能玩。 | By submitting, you agree to external AI processing for a sticker and display of processed photos, pet details, and your owner profile once listed. You can play without uploading. |
| upload.submit | 提交 | Submit |
| upload.preparing | 正在处理照片…… | Preparing Your Photo… |
| upload.uploading | 正在上传 {percent}% | Uploading {percent}% |
| upload.submitting | 正在提交照片和资料…… | Sending Your Photo and Details… |
| upload.received | 资料收到啦！核对处理好，就让毛孩子来上班。 | Submission received! We'll prepare and review it before your pet joins the crew. |
| upload.photo_required | 先选一张照片吧。 | Choose a photo first. |
| upload.name_required | 请填写宠物名字。 | Enter your pet's name. |
| upload.preview_unavailable | 已选择 {fileName}，这里暂时预览不了，可以照常提交。 | {fileName} selected. Preview isn't available here, but you can still submit. |
| upload.too_large | 照片超过 20 MB，换一张小一点的吧。 | This photo is over 20 MB. Please choose a smaller one. |
| upload.daily_limit | 今天已经提交 10 次啦，明天再来吧。 | You've made 10 submissions today. Please try again tomorrow. |
| upload.invalid_photo | 这张图片暂时无法使用，请换一张。 | We couldn't use this image. Please choose another. |
| upload.failed | 还没提交成功，填写内容已保留，请重试。 | Your submission didn't go through. Your details are kept. Please try again. |
| upload.leave_title | 照片和名字还没提交，要离开吗？ | Your photo and pet name haven't been submitted. Leave this page? |
| upload.keep_editing | 继续填写 | Keep Editing |
| upload.discard_and_leave | 放弃并离开 | Discard and Leave |

提交成功必须以照片与资料均保存成功为准。原图预览不代表最终形象；「人工处理」包含既定素材制作与核对，不声称全部手绘。没有在线裁切、处理进度、自动生成或专门审核管理页。主人信息展示与照片使用说明放在提交前，完整说明仍需按实际处理范围核对；展示摘要不替代说明正文。

上传主人已确认固定使用当前游戏身份，只读展示；上传页不提供修改主人或重新选择身份的入口。`upload.owner_hint` 说明本次资料的提交归属，不增加单独确认步骤。

提交成功句已确认：「资料收到啦！核对处理好，就让毛孩子来上班。 / Submission received! We'll prepare and review it before your pet joins the crew.」，保留「毛同事来上班」的角色感。它只表示资料已收到、后续由人工处理，不表示已核对通过或已加入公共素材，不承诺时间。成功页沿用「继续游玩」与「回门店」，不提前给出「已上架／去查看」反馈。

成功页按钮主次和去向已确认：「继续游玩」为主按钮，进入普通宠物局准备页；「回门店」为次按钮。准备页仍点「开始这班」才启动 90 秒，上传成功不立即开局，也不立即将新宠物加入阵容。提交中保留照片和名字并防止重复点击，失败原页保留内容供重试。

未提交表单的站内离开确认已确认：有照片或名字时，点击「回门店」或站内返回先使用 `upload.leave_title` 提醒；「继续填写」为主按钮，取消离开并保留内容，「放弃并离开」为次按钮，清除本页未提交内容并前往原目标。空白表单直接返回，成功页不显示此提醒。照片说明在当前页展开，关闭后保留内容；不新增草稿箱。

#### 9.1.1 照片展示与处理说明弹层正文

点击 `upload.use_info`（「查看照片展示与处理说明 / Photo Use and Processing」）时，在当前页展开以下说明弹层（与 2.3 口径一致，关闭后保留已选照片与已填名字）：

| Key | 中文 | English |
| --- | --- | --- |
| upload.use_title | 照片展示与处理说明 | Photo Use and Processing |
| upload.use_body | 1. **展示范围**：上架后，宠物贴纸和名字用于游戏；已收集该宠物的玩家和主人还可查看主人信息、处理后的照片及「主人说」。游戏不验证 Slack 身份，持有链接的人也可能查看，请勿转发。<br>2. **AI 与存储**：照片私有保存在 R2（亚太），原始文件不直接公开。上传时通常去除位置等元数据，设备无法处理时可能保留；Bob 会先去除这些信息，再交给外部 AI 服务制作贴纸并人工核对。服务器及 Bob 本地会保留副本，可能在你所在国家或地区以外处理。请避免上传不愿分享的私人内容。<br>3. **自愿与删除**：上传自愿，提交即同意以上使用方式。上架前后都可在信息说明页申请删除，或在 Slack 联系 Bob。Bob 人工核实处理，不会立即生效；仅移除宠物会保留成绩。飞书、AI 服务、备份及已保存或分享的副本不能自动同步删除。 | 1. **Display**: once listed, pet stickers and names are used in the game. Players who collect the pet and its owner can also see owner details, processed photos, and owner quotes. Slack identities are not verified; anyone with the link may be able to view this information. Please do not forward it.<br>2. **AI and storage**: photos are stored privately in R2 (Asia-Pacific); original files are not published directly. Location and other metadata are usually removed on upload, but may remain if device processing fails. Bob removes that metadata before sending photos to an external AI service for stickers, then reviews them. The server and Bob keep copies; processing may occur outside your country or region. Avoid private content you do not want to share.<br>3. **Your choice and removal**: uploading is optional; submitting means you agree to this use. Before or after listing, request removal from the information notice page or contact Bob on Slack. Requests are reviewed manually and do not take effect immediately. Removing a pet keeps scores. Feishu, AI-service, backup, and saved or shared copies cannot be deleted automatically. |

### 9.2 删除申请 · 关键文案已确认

| Key | 中文 | English |
| --- | --- | --- |
| delete.title | 申请移除这只宠物？ | Request Removal of This Pet? |
| delete.hint | 提交后，由 Bob 人工核实和处理；申请不会立即隐藏或删除资料。 | Bob will review and handle your request. Submitting it won't immediately hide or delete the pet's information. |
| delete.note | 补充说明（选填） | Additional Details (Optional) |
| delete.note_hint | 可以说明希望移除哪些资料，方便核实。 | You can tell us which information you'd like removed. |
| delete.submit | 提交申请 | Submit Request |
| delete.received | 申请已收到，等待人工处理。 | Request Received. Awaiting Review. |
| delete.pending | 待处理 | Pending |
| delete.processed | 已处理 | Processed |
| delete.failed | 申请还没提交成功，请重试。 | Your request didn't go through. Please try again. |

删除申请提交不会自动下架，不承诺处理时限；只有人工完成确认范围内的下架与清理后才显示处理完成。只删除宠物不默认删除其主人的游戏身份。对已下载或已分享到外部的图片，不写「已收回」等无法兑现的完成态。

本页展示的关键文案已确认。补充说明沿用既定选填字段，用来表达希望处理的范围，不改变人工核实流程；「申请已收到」只在申请成功保存后显示，保存失败使用重试提示。已开局与待同步合法对局按既定规则结算的处理已确认，删除申请页不增加局内中断或成绩作废提示。

## 10. 设置、退出与访问异常 · 关键文案已确认

| Key | 中文 | English |
| --- | --- | --- |
| settings.language | 语言 | Language |
| settings.chinese | 中文 | 中文 |
| settings.english | English | English |
| settings.music | 背景音乐 | Background Music |
| settings.sfx | 消除音效 | Sound Effects |
| settings.haptics | 轻震 | Haptics |
| settings.preference_hint | 会记住你的选择。 | We'll remember your choices. |
| settings.on | 开 | On |
| settings.off | 关 | Off |
| settings.haptics_unavailable | 此设备暂不支持轻震，可正常游玩。 | Haptics aren't available on this device. You can still play. |
| quit.title | 这班要提前收工吗？ | Clock Out Early? |
| quit.body | 本局成绩和新增收集不会保存，之前的记录保留。确认期间计时继续。 | This round's score and newly collected pets won't be saved. Earlier records stay. The timer keeps running. |
| quit.confirm | 提前收工 | Leave Round |
| error.connection | 暂时没连上，请重试。 | Couldn't connect. Please try again. |

音乐和音效首次关闭，支持轻震的设备首次默认开；各开关显示实际状态并记住选择。2026-10-26 用户要求为棋盘之外的所有页面加入轻松可爱的背景音乐：开启音乐后，局外播放「毛孩子的小小午后」，页面之间连续播放；棋盘计时期间切换原有合成曲，结束或退出后接续局外曲。切到后台时停止，返回后按偏好恢复；局外曲按需加载，失败保持静音并允许重试。消除音效与棋盘旋律仍为浏览器现场合成。门店设置含语言与三个开关，棋盘轻量设置只有三个开关。轻震不可用提示仅在相关设置位置展示，不用弹窗打断。退出确认、设置和后台均不暂停游戏；原局待同步结果保持原玩家关联，不因当前所选身份改变而改归属。

开关标签、轻震不可用、提前退出及连接异常提示的关键文案已确认。默认开关、记住选择及计时规则沿用已确认方案；功能状态直接说明，不使用角色玩笑替代保存损失与操作后果。

## 接入前待核对

- 完整信息使用说明已按六项要点起草（见 2.3），接入前按实际字段再核对；上传照片处理说明沿用同一口径（AI 处理、人工核对；数据库与游戏服务部署在 RackNerd、图片在 R2 亚太区域）。
- 宠物下架前已开局及待同步的合法对局按原规则结算已确认；正常到时、基础校验、主动退出不保存与同局去重仍适用，不把这项规则写成无条件保存承诺。结算展示按当前上架目录过滤，符合条件的普通局仍累计隐藏关解锁进度。
- 本稿没有新增二维码、收齐徽章、公共鱼缸进度、邀请奖励或暂停机制。数字与变量显示、手机换行和英文按钮长度需在实际页面验证；目前仅完成文案草稿。



### 永久收集成就与称号（2026-10-24）

2026-10-26 稀有度图例：在「我的称号」顶部说明与解锁统计之间常驻「稀有度由低到高」，按闪耀 → 卓越 → 非凡 → 传奇 → 镇店之宝展示。图例按已确认的中英渐变刻度稿展示：同一条浅色渐变线与末端箭头，五档标签上下交错，文案及顺序不变；窄屏保持完整文字和连接顺序。称号行保持既有样式。镇店之宝标签不分是否解锁均使用 3 秒流光，未解锁时名称、条件和问号遮罩仍按隐藏称号规则展示；减少动态效果时静止。

2026-10-25 开发者彩蛋：`achievement.hotpot*` 为隐藏称号「火锅搭子」，解锁前在我的称号里用 `achievement.hidden_name` / `hidden_condition` 占位（灰蒙层 + 问号，只露稀有度）；`hidden_condition` 是喵喵喵加颜文字（2026-10-25 用户确认），玩家名片里看的人自己没解锁该隐藏称号时，名称使用 `hidden_name`、解锁条件使用 `hidden_condition`；佩戴称号签、徽章名称、悬浮提示与读屏文字均遵循同一口径，只有自己已解锁才显示真实名称和条件；`rarity_mythic`「镇店之宝」是新增的最高一档。`home.manager_line_maodu` / `_boluo`、`board.reunion_hotpot` 与 `report.developer_certified`（认证章的读屏文字）只在 Maodu 毛肚、Boluo 菠萝出现时使用，宠物名保留中英混写原文。

| Key | 中文 | English |
| --- | --- | --- |
| achievement.cats | 猫猫亲友团 | Cat Circle |
| achievement.dogs | 汪汪好朋友 | Dog Besties |
| achievement.friends | 毛孩子熟人 | Familiar Faces |
| achievement.species | 跨物种交友家 | Across Species |
| achievement.neighbors | 串门小能手 | Neighborhood Pal |
| achievement.family | 一家都熟 | Family Friend |
| achievement.album | 全员点名成功 | Full Album Club |
| achievement.hotpot | 火锅搭子 | Hotpot Buddies |
| achievement.cats_condition | 猫猫 · {current} / {target} 只 | Cats · {current} / {target} |
| achievement.dogs_condition | 狗狗 · {current} / {target} 只 | Dogs · {current} / {target} |
| achievement.friends_condition | 毛孩子 · {current} / {target} 只 | Pets · {current} / {target} |
| achievement.species_condition | 动物 · {current} / {target} 种 | Species · {current} / {target} |
| achievement.neighbors_condition | 主人 · {current} / {target} 位 | Owners · {current} / {target} |
| achievement.family_condition | 多宠家庭 · {current} / {target} 个 | Pet families · {current} / {target} |
| achievement.album_condition | 当期名册 · {current} / {target} 只 | Catalog · {current} / {target} |
| achievement.hotpot_condition | 在一局里面同时服务过开发者家的 Maodu 毛肚和 Boluo 菠萝 | Served the developer's Maodu and Boluo in one game |
| achievement.unlock_condition | 解锁条件 | Unlock Condition |
| achievement.view_condition | 查看「{title}」的解锁条件 | View the unlock condition for {title} |
| achievement.cats_unlock | 收集 {target} 只不同的猫。 | Collect {target} different cats. |
| achievement.dogs_unlock | 收集 {target} 只不同的狗。 | Collect {target} different dogs. |
| achievement.friends_unlock | 收集 {target} 只不同的宠物。 | Collect {target} different pets. |
| achievement.species_unlock | 收集 {target} 类动物，猫狗的不同品种不单独计类。 | Collect {target} animal types. Cat breeds count together, as do dog breeds. |
| achievement.neighbors_unlock | 收集来自 {target} 位不同主人的宠物。 | Collect pets from {target} different owners. |
| achievement.family_unlock | 收齐 {target} 个多宠家庭的全部上架宠物，每家至少 2 只。 | Collect every listed pet from {target} multi-pet family with at least 2 listed pets. |
| achievement.album_unlock | 收齐当期名册中全部上架的普通宠物。 | Collect every listed regular pet in the catalog at the time of unlocking. |
| achievement.hotpot_unlock | 隐藏称号：同一局里把开发者家的毛肚和菠萝都服务到。 | Hidden title: serve the developer's cats, Maodu and Boluo, in the same game. |
| achievement.my_titles | 我的称号 | My Titles |
| achievement.rarity_common | 闪耀 | Radiant |
| achievement.rarity_rare | 卓越 | Outstanding |
| achievement.rarity_epic | 非凡 | Extraordinary |
| achievement.rarity_legendary | 传奇 | Legendary |
| achievement.rarity_mythic | 镇店之宝 | House Special |
| achievement.rarity_guide | 稀有度由低到高 | Rarity: low to high |
| achievement.wearing_named | 正在佩戴「{title}」 | Wearing {title} |
| achievement.pick_hint | 解锁后，挑一个喜欢的挂上。 | Unlock a title, then pick your favorite to wear. |
| achievement.unlocked_count | 已解锁 {count} / {total} | Unlocked {count} / {total} |
| achievement.remove | 不佩戴 | No Title |
| achievement.equip | 佩戴 | Wear |
| achievement.equip_named | 佩戴「{title}」 | Wear {title} |
| achievement.wearing | 佩戴中 | Wearing |
| achievement.locked | 未解锁 | Locked |
| achievement.hidden_name | 隐藏称号 | Hidden Title |
| achievement.hidden_condition | 喵喵喵？喵喵，喵喵喵喵～ (=^･ω･^=) | Meow meow? Mew, mew mew mew~ (=^･ω･^=) |
| achievement.no_score | 只改变展示，不影响分数 | Just for display. Your score stays the same. |
| achievement.loading | 正在整理你的徽章… | Gathering your badges… |
| achievement.load_failed | 徽章暂时没读到，请重试。 | We couldn’t load your badges. Please try again. |
| achievement.equip_failed | 称号没换成功，请再试一次。 | We couldn’t change your title. Please try again. |
| achievement.new_unlocks | 新称号解锁！ | New Titles Unlocked! |
| achievement.worn_by | {playerName} 的称号 | {playerName}'s Title |
| achievement.view_worn | 查看 {playerName} 的称号：{title} | View {playerName}'s title: {title} |

## 玩家名片 · 排行榜点击入口

| Key | 中文 | English |
| --- | --- | --- |
| profile.title | 玩家名片 | Player Card |
| profile.named | {playerName} 的玩家名片 | {playerName}'s Player Card |
| profile.open | 查看 {playerName} 的玩家名片 | View {playerName}'s player card |
| profile.best | 最高分 | Best Score |
| profile.pets | TA 家的毛孩子 | Their Pets |
| profile.pets_own | 我家的毛孩子 | My Pets |
| profile.pets_count | {count} 只 | {count} pets |
| profile.pets_count_one | {count} 只 | {count} pet |
| profile.pets_progress | 你的收集进度 {collected} / {total} | Your collection {collected} / {total} |
| profile.pets_hint | 点卡片查看资料 | Tap a card to view their profile |
| profile.pet_open | 查看 {petName} 的宠物卡片 | View {petName}'s pet card |
| profile.pets_loading | 正在找毛孩子… | Finding the pets… |
| profile.pets_empty | 暂时没有已上架的毛孩子。 | No published pets yet. |
| profile.pets_failed | 毛孩子暂时没读到，请重试。 | Couldn't load the pets. Please try again. |
| profile.collected | 已收集 | Collected |
| profile.games | 已完成局数 | Games Completed |
| profile.badges | 已解锁徽章 | Unlocked Badges |
| profile.recent | 最近 5 局 | Last 5 Games |
| profile.date | 日期 | Date |
| profile.score | 得分 | Score |
| profile.new_collected | 新收集 | New Pets |
| profile.no_badges | 还没有解锁徽章。 | No badges unlocked yet. |
| profile.no_games | 这个模式还没有完成的对局。 | No completed games in this mode yet. |
| profile.loading | 正在读取玩家记录… | Loading player records… |
| profile.load_failed | 玩家记录暂时没读到，请重试。 | We couldn’t load this player’s records. Please try again. |
| profile.not_found | 这位同事暂时不在可查看的名册中。 | This coworker is not currently available in the roster. |

最高分、已完成局数和最近五局跟随当前排行榜模式；收集统计只计当前上架宠物。未结算/退出的对局不进入历史。鱼关历史不展示宠物新增数。名片中的成绩、徽章与历史记录只读；点赞独立保存，不补发或切换对方称号，不展示邮箱、原始对局内容、宠物主人关系。

## Player likes (2026-10-26)

| Key | 中文 | English |
| --- | --- | --- |
| likes.received | 收到 {count} 个赞 | {count} likes received |
| likes.received_one | 收到 {count} 个赞 | {count} like received |
| likes.received_before | 收到 | — |
| likes.received_after | 个赞 | likes received |
| likes.received_after_one | 个赞 | like received |
| likes.like | 送个赞 | Like |
| likes.liked | 已点赞 | Liked |
| likes.sending | 发送中… | Sending… |
| likes.loading | 正在读取赞… | Loading likes… |
| likes.unavailable | 暂时没读到赞 | Likes unavailable |
| likes.load_failed | 赞的数量暂时没读到。 | We couldn’t load the likes. |
| likes.send_failed | 这次没确认成功，请重试。 | We couldn’t confirm your like. Please retry. |
| likes.success | 点赞成功！ | Like sent! |
| likes.open_own | 查看我的玩家名片：收到 {count} 个赞 | View my player card: {count} likes received |
| likes.open_own_one | 查看我的玩家名片：收到 {count} 个赞 | View my player card: {count} like received |
| likes.open_own_loading | 查看我的玩家名片和收到的赞 | View my player card and received likes |

## 毛孩子动态 · 本机交互预览（2026-10-26）

本阶段仅在开发预览与陈列页展示，不连接 Slack，不上传资料，不作为生产身份验证。站内帖子表情与既有永久玩家点赞分开。后续真实服务接入时须同步调整仅适用于预览的提示。

| Key | 中文 | English |
| --- | --- | --- |
| social.title | 毛孩子动态 | Pet Moments |
| social.subtitle | 照片里见，棋盘上见。 | See you in photos. See you on the board. |
| social.entry_hint | 看看大家今天有多可爱 | See what the pets are up to |
| social.preview | 交互预览 · 内容仅保存在此浏览器 | Interactive preview · Saved in this browser only |
| social.preview_gate | 演示模式：使用示例身份，不会连接 Slack。 | Demo mode uses a sample identity. No Slack connection. |
| social.preview_enter | 以示例身份进入 | Continue with a sample identity |
| social.preview_home | 返回预览门店 | Back to preview shop |
| social.all | 全部 | All |
| social.mine | 我的 | Mine |
| social.my_posts | 我的动态 | My Moments |
| social.my_description | 我发布的照片和日常 | Photos and little moments I've shared |
| social.published | 我发布的 | My posts |
| social.imported | Slack 同步 | From Slack |
| social.open_profile | 查看 {name} 的玩家卡片 | View {name}'s player card |
| social.from_slack | 来自 Slack | From Slack |
| social.original | 查看 Slack 原帖 | View original in Slack |
| social.publish | 发布 | Post |
| social.new_post | 发动态 | New post |
| social.post_detail | 动态详情 | Pet Moment |
| social.cancel | 取消 | Cancel |
| social.author | {name} 的动态 | A moment from {name} |
| social.today | 今天 | Today |
| social.yesterday | 昨天 | Yesterday |
| social.comment_count | 留言 {count} | Comments {count} |
| social.reply | 回复 | Reply |
| social.replying | 回复 {name} | Replying to {name} |
| social.reply_cancel | 取消回复 | Cancel reply |
| social.comment_placeholder | 留一句给毛孩子… | Leave a little note… |
| social.comment_local | 留言仅在动态墙内可见 | Comments stay here in Pet Moments |
| social.send | 发送 | Send |
| social.cute | 被你萌到了 | You're adorable! |
| social.pets | 想摸摸头 | Can I pet you? |
| social.play | 想和你玩 | Let's play! |
| social.love | 给你比个心 | Sending you love! |
| social.comments_label | 留言，{count} 条 | Comments, {count} |
| social.comments_title | 留言 | Comments |
| social.source_channel | #the-pet-corner | #the-pet-corner |
| social.view_original | 查看原帖 | View original |
| social.back_shop | 回门店 | Shop |
| social.back_activity | 返回消息 | Back to activity |
| social.back_mine | 返回我的 | Back to mine |
| social.reaction_label | {reaction}，{count}，{state} | {reaction}, {count}, {state} |
| social.selected | 已选 | selected |
| social.unselected | 未选 | not selected |
| social.photo_alt | {name} 分享的照片 {index} | Photo {index} shared by {name} |
| social.view_photo | 查看照片 {index}，共 {count} 张 | View photo {index} of {count} |
| social.photo_count | {index} / {count} | {index} / {count} |
| social.add_photos | 添加照片 | Add photos |
| social.remove_photo | 移除照片 {index} | Remove photo {index} |
| social.photos_count | 照片 {count} / {max} | Photos {count} / {max} |
| social.colleagues_only | 同事可见 | Colleagues only |
| social.post_placeholder | 分享毛孩子的一点日常… | Share a little moment with your pet… |
| social.link_pet | 关联毛孩子（选填） | Link a pet (optional) |
| social.no_pet | 不关联 | No pet linked |
| social.publish_hint | 发布后，同事可以点赞和留言。 | Once posted, colleagues can react and leave notes. |
| social.photos_only | 照片与文字，分享一点日常。 | Photos and text: share a little moment. |
| social.publish_busy | 正在发布… | Posting… |
| social.photo_busy | 正在处理照片… | Preparing photos… |
| social.publish_success | 动态已加入本机预览 | Post added to this local preview |
| social.empty_title | 第一张照片，等你来晒 | The first photo is yours to share |
| social.empty_body | 分享毛孩子的一点日常。 | Share a little moment with your pet. |
| social.empty_action | 发一条动态 | Share a moment |
| social.empty_mine | 还没有你发布的动态 | You haven't posted a moment yet |
| social.empty_imported | 还没有同步的动态 | No synced moments yet |
| social.loading | 正在看看毛孩子们… | Checking in on the pets… |
| social.load_failed | 暂时没加载出来 | Couldn't load the moments |
| social.retry | 重试 | Retry |
| social.activity | 互动消息 | Activity |
| social.mark_read | 全部已读 | Mark all read |
| social.no_activity | 还没有新互动 | No new activity yet |
| social.no_activity_body | 有人送来爪印或留言时，会出现在这里。 | Paws and comments from colleagues will appear here. |
| social.activity_hint | 只提醒与你有关的新互动 | Only new interactions involving you |
| social.notice_cute | {name} 被你萌到了 | {name}: You're adorable! |
| social.notice_pets | {name} 想摸摸头 | {name}: Can I pet you? |
| social.notice_play | {name} 想和你玩 | {name}: Let's play! |
| social.notice_love | {name} 给你比个心 | {name}: Sending you love! |
| social.notice_comment | {name} 留言了 | {name} left a comment |
| social.unread | 未读 | Unread |
| social.more | 更多操作 | More actions |
| social.delete | 删除动态 | Delete post |
| social.hide | 从动态墙隐藏 | Hide from Pet Moments |
| social.feedback | 反馈问题 | Report a problem |
| social.feedback_title | 反馈这条动态 | Report this post |
| social.feedback_hint | 写下需要处理的问题（预览仅在本机记录）。 | Describe the problem (recorded locally in this preview). |
| social.feedback_saved | 反馈已在本次预览中记录 | Feedback recorded for this preview |
| social.delete_title | 删除这条动态？ | Delete this moment? |
| social.delete_body | 照片和留言会一起移除。删除后无法恢复。 | Its photos and comments will be removed. This cannot be undone. |
| social.keep | 保留动态 | Keep the post |
| social.hide_title | 从动态墙隐藏？ | Hide from Pet Moments? |
| social.hide_body | 只在本站隐藏，Slack 原帖保留。 | Hidden here only. The Slack original stays. |
| social.hidden | 已从动态墙隐藏 | Hidden from Pet Moments |
| social.deleted | 动态已删除 | Post deleted |
| social.removed | 这条动态已移除 | This moment has been removed |
| social.removed_body | 照片和留言不再展示。 | Its photos and comments are no longer available. |
| social.back_feed | 返回动态 | Back to moments |
| social.delete_comment | 删除这条留言 | Delete this comment |
| social.discard_title | 要放弃这条动态吗？ | Discard this draft? |
| social.discard_body | 照片和文字尚未发布。 | Your photos and text haven't been posted. |
| social.discard | 放弃并离开 | Discard and leave |
| social.keep_editing | 继续编辑 | Keep editing |
| social.gate_title | 同事的毛孩子，都在这里 | Your colleagues' pets, all here |
| social.gate_body | 验证 MoeGo Slack 身份后，就能看照片、发动态和留言。 | Verify your MoeGo Slack identity to see photos, share moments and leave comments. |
| social.gate_scope | 照片和留言仅对获准同事开放 | Photos and comments are for approved colleagues only |
| social.slack_continue | 使用 Slack 继续 | Continue with Slack |
| social.info | 动态与照片使用说明 | Photos and moments notice |
| social.info_body | 照片与文字仅向获准同事展示。Slack 内容单向导入，站内互动不回写 Slack。你可以删除自己发布的动态，或隐藏自己的同步动态。当前是本机交互预览，不会连接 Slack 或上传资料。 | Photos and text are visible only to approved colleagues. Slack imports are one-way; interactions here are not sent to Slack. You can delete your own posts or hide your synced posts. This is a local interactive preview. Nothing is uploaded or connected to Slack. |
| social.storage_failed | 本机保存暂时不可用；当前内容只在本次预览有效。 | Local saving isn't available. Changes last only for this preview session. |
| social.photo_type | 只支持 JPG、PNG、WebP 照片，不支持视频。 | Use JPG, PNG or WebP photos. Video isn't supported. |
| social.photo_large | 单张照片请控制在 12 MB 以内。 | Please keep each photo under 12 MB. |
| social.photo_decode | 这张照片没读出来，请换一张。 | Couldn't read this photo. Please try another. |
| social.photo_limit | 最多添加 {max} 张照片。 | Add up to {max} photos. |
| social.invalid_post | 请填写文字或添加照片。 | Write something or add a photo first. |
| social.preview_reset | 重置演示数据 | Reset demo data |
| social.preview_reset_title | 重置本机演示数据？ | Reset this browser's demo data? |
| social.preview_reset_body | 你在预览中添加的照片、动态和留言会被清除。 | Photos, posts and comments you added in this preview will be cleared. |
| social.preview_reset_confirm | 重置预览 | Reset preview |
| social.preview_states | 预览状态 | Preview state |
| social.state_normal | 正常 | Normal |
| social.state_empty | 空 | Empty |
| social.state_loading | 加载 | Loading |
| social.state_error | 失败 | Error |
| social.state_gate | 身份验证 | Identity |
| social.demo_pet | 演示毛孩子 | Demo pet |
| social.long_name | Alexandria Catherine Montgomery-Wellington | Alexandria Catherine Montgomery-Wellington |
| social.menu_label | 动态操作 | Post actions |
| social.close | 关闭 | Close |
| social.download | 保存照片 | Save photo |
| social.previous_photo | 上一张 | Previous |
| social.next_photo | 下一张 | Next |
| social.no_comments | 来留第一句话吧。 | Be the first to leave a little note. |
| social.comment_empty | 请先写一句留言。 | Write a comment first. |
| social.chars | {count} / {max} | {count} / {max} |
| social.back | 返回 | Back |
| social.reset_done | 演示数据已重置 | Demo data reset |


## 毛孩子动态 · 真实服务补充（2026-10-26）

真实服务复用游戏登录，不显示“仅保存在此浏览器”的演示提示。原有演示入口单独保留。

| Key | 中文 | English |
| --- | --- | --- |
| social.action_failed | 没有保存成功，请重试。 | Couldn't save. Please try again. |
| social.publish_saved | 动态已发布 | Your moment is posted |
| social.publish_conflict | 这条动态可能已发布，请回列表确认。 | This moment may already be posted. Please check the feed. |
| social.photo_failed | 照片没有上传成功，请重试。 | Couldn't upload this photo. Please try again. |
| social.load_more | 加载更多 | Load more |
| social.earlier_comments | 查看更早的留言 | Show earlier comments |
| social.feedback_sent | 反馈已收到 | Feedback received |
| social.live_feedback_hint | 写下需要处理的问题。 | Tell us what needs attention. |
| social.live_info_body | 照片、文字、表情和留言仅向已登录且仍在同事名册中的用户展示。#the-pet-corner 的内容单向同步，站内互动不回写 Slack。你可以删除自己发布的动态，或从本站隐藏自己的同步动态；原帖仍由 Slack 管理。未发布的照片在 24 小时后清理。删帖或原帖删除后，相关内容与照片入口立即失效，后台继续清理存储副本。 | Photos, text, reactions and comments are visible only to signed-in, eligible colleagues. Content from #the-pet-corner is imported one way; interactions here are not sent to Slack. You can delete your posts or hide your synced posts here; Slack originals stay under Slack's control. Unpublished photos are cleaned up after 24 hours. Removed posts and their photo links stop being available immediately; storage cleanup continues in the background. |
| social.saving | 正在保存… | Saving… |
| social.refresh_failed | 动态暂时没更新，正在显示上次内容。 | Couldn't refresh. Showing the last loaded moments. |
| social.disabled | 动态墙暂未开放 | Pet Moments isn't open yet |
| social.disabled_body | 可以先回门店继续游玩。 | You can head back to the shop and keep playing. |
## Pet Pawprint Book (2026-10-26)

详情入口位于可翻转卡片下方。固定短句按语义保存，切换语言不重发；人数按有效留言身份去重，使用单复数文案。

| Key | 中文 | English |
| --- | --- | --- |
| paw_book.title | 爪印簿 | Pawprint Book |
| paw_book.label | {pet} 的爪印簿 | {pet}'s Pawprint Book |
| paw_book.leave | 留个爪印 | Leave a Pawprint |
| paw_book.left | 已留爪印 | Pawprint Left |
| paw_book.open_own | 看看爪印 | View Pawprints |
| paw_book.prompt | 给 TA 留一句 | Leave a little love |
| paw_book.yours | 你的爪印 | Your Pawprint |
| paw_book.others | 同事的爪印 | Pawprints from Coworkers |
| paw_book.count_one | 1 位同事留过爪印 | 1 coworker left a pawprint |
| paw_book.count_other | {count} 位同事留过爪印 | {count} coworkers left pawprints |
| paw_book.message.cute | 被你萌到了 | You're adorable! |
| paw_book.message.pets | 想摸摸头 | Can I pet you? |
| paw_book.message.play | 想和你玩 | Let's play! |
| paw_book.message.love | 给你比个心 | Sending you love! |
| paw_book.withdraw | 撤回 | Remove |
| paw_book.reply | 回个爪 | Send a Paw Back |
| paw_book.replied | 已回爪 | Paw Sent Back |
| paw_book.reply_text | {owner} 代 {pet} 回了一个爪印 | {owner} sent a paw back on behalf of {pet}. |
| paw_book.locked | 收集 TA 后，可以留个爪印 | Collect this pet to leave a pawprint. |
| paw_book.empty | 还没有爪印，来留第一枚吧 | No pawprints yet. Leave the first one! |
| paw_book.empty_own | 同事留下的爪印会出现在这里 | Pawprints from coworkers will appear here. |
| paw_book.new | 新 | New |
| paw_book.new_count | {count} 条新爪印 | {count} new pawprints |
| paw_book.new_count_one | 1 条新爪印 | 1 new pawprint |
| paw_book.message_notice | {pet} 收到 {count} 个新爪印 | {pet} received {count} new pawprints |
| paw_book.message_notice_one | {pet} 收到 1 个新爪印 | {pet} received 1 new pawprint |
| paw_book.reply_notice | {pet} 的主人回了你一个爪印 | {pet}'s owner sent you a paw back. |
| paw_book.more | 展开更多 | Show More |
| paw_book.owner_hint | 代 {pet} 回应同事的喜欢 | Reply to coworkers on behalf of {pet}. |
| paw_book.sending | 发送中… | Sending… |
| paw_book.loading | 正在读取爪印… | Loading pawprints… |
| paw_book.load_failed | 爪印暂时没读到，请重试 | Pawprints couldn't load. Please retry. |
| paw_book.send_failed | 这次没确认成功，请重试 | We couldn't confirm that. Please retry. |
| paw_book.unavailable | 暂时不能打开这本爪印簿 | This pawprint book is currently unavailable. |
| paw_book.unread | 有新爪印互动 | New pawprint activity |

## 2026-10-27 万圣节限时主题

仅在已启用的普通宠物店万圣节主题中使用；不改变鱼关、任务窗口、目标或奖励。用户已调整为北京时间2026-10-28开始、2026-11-02零时结束；配置须带明确时区且结束晚于开始，开发与陈列预览可单独开启。结束标签由实际配置按深圳时间格式化，不再写死活动天数。

| Key | 中文 | English |
| --- | --- | --- |
| halloween.limited | 万圣节限定 · {end}结束 | Halloween · Ends {end} |
| halloween.rush_title | 不给糖就捣蛋！ | Trick or Treat! |

`{end}` 使用实际活动结束端点，按深圳时间显示日期与24小时制时刻；本期示例为中文 `11/2 00:00`、英文 `Nov 2, 00:00`。

成功、过期、服务进度、剩余秒数和 +1000 反馈沿用现有催单文案；没有新增糖果货币或节日奖励。

## 2026-10-30 社交为主改版 · 草稿

仅在改版开关开启时使用；图稿见 DESIGN_NOTES「社交为主改版 v2」。英文栏名为草稿，待用户确认。宠物名与同事名保留原文。

| Key | 中文 | English |
| --- | --- | --- |
| tabs.community | 社区 | Community |
| tabs.play | 一起玩 | Play |
| tabs.home | 我家 | My Home |
| tabs.unread | {count} 条新互动 | {count} new |
| community.title | 社区 | Community |
| community.post | 发布 | Post |
| community.star_label | 今日来串门 | Today's visitor |
| community.star_owner | {owner} 家 | {owner}'s |
| community.star_open | 看看主页 | View profile |
| community.star_invite | 来留个爪印，认识一下吧 | Leave a pawprint and make a friend |
| community.all_pets | 全部毛孩子 | All Pets |
| community.all_pets_count | {count} 只 | {count} pets |
| community.meet_title | 认识一下 {pet} | Meet {pet} |
| community.meet_owner | {owner} 家的{species} · 来给 TA 留个爪印吧 | {owner}'s {species} · Leave them a pawprint |
| community.meet_action | 打个招呼 | Say hi |
| pet_page.title | {pet}的主页 | {pet}'s Page |
| pet_page.back | 返回社区 | Back to Community |
| pet_page.owner | {owner} 家的{species} | {owner}'s {species} |
| pet_page.posts | TA 的动态 | Their Moments |
| pet_page.card_title | 图鉴卡：生活照与主人说 | Pet Card: photo & owner's note |
| pet_page.card_locked | 在游戏里遇见 TA 后解锁 | Unlocks when you meet them in a game |
| pet_page.card_go | 去一起玩 | Go play |
| play.title | 一起玩 | Play |
| play.event_ends | 本周活动 · 还剩 {days} 天 | This week · {days} days left |
| play.shop_title | 毛孩子全明星 | Pet All-Stars |
| play.shop_subtitle | 90 秒宠物店三消 | 90-second pet shop match-3 |
| play.today_best | 今日最好 {score} · 第 {rank} 名 | Today's best {score} · #{rank} |
| play.leaderboard | 排行榜 | Leaderboard |
| home.title | 我家 | My Home |
| home.pets | 我家毛孩子 | My Pets |
| home.add_pet | 添加 | Add |
| home.no_pet_prompt | 家里也有毛孩子？ | Got a pet at home? |
| home.no_pet_action | 添加我家宠物 | Add my pet |
| home.new_paws | {count} 条新爪印 | {count} new pawprints |
| home.interactions | 收到的互动 | Activity |
| home.interactions_empty | 给毛孩子留爪印，主人回爪会出现在这里。 | Leave pawprints for pets — owners' replies show up here. |
| home.paw_left | {name} 给{pet}留了爪印：{phrase} | {name} left {pet} a pawprint: {phrase} |
| home.paw_replied | {owner} 代{pet}回了你一个爪印 | {owner} pawed back for {pet} |
| home.liked | {name} 给你送了个赞 | {name} gave you a high five |
| home.view_all | 查看全部 | View all |
| home.album | 我的卡册 | My Card Album |
| home.album_progress | 已收集 {collected} / {total} | Collected {collected} / {total} |
| home.album_titles | 称号 {unlocked} / {total} | Titles {unlocked} / {total} |
| home.album_open | 打开卡册 | Open album |
| home.my_posts | 我的动态 | My Moments |
| home.no_posts | 还没发过动态 | No moments yet |
| home.no_posts_action | 去发布 | Post one |

`{species}` 取「猫 / 狗 / 毛孩子」与 cat / dog / pet。动态评论类互动沿用「毛孩子动态 · 真实服务补充」的现有消息文案。

改版生效时（本人在开关内，或已全员开放——登录前的身份页按 `/api/social/config` 的 `communityAll` 判断），信息使用说明的「会在哪里展示」改用下列正文，其余五项不变；开关关闭时沿用 `info.full.display` 原文。

| Key | 中文 | English |
| --- | --- | --- |
| info.full.display_community | **会在哪里展示**：名字、头像、成绩、收集记录和称号会在排行榜、玩家卡或宠物卡展示。所有同事都能在社区和宠物主页看到每只已上架宠物的贴纸、名字、主人（姓名与头像）和认识人数，以及爪印簿中的同事姓名、头像、固定短句和主人回应；处理后的照片与主人说仍只对已收集该宠物的玩家和主人展示。你在社区发布的动态、留言和互动按「动态与照片使用说明」展示。游戏不验证 Slack 身份，持有链接的人也可能查看，请勿转发链接。 | **Where it shows up**: names, avatars, scores, collection activity, and titles appear on leaderboards, player cards, or pet cards. Every coworker can see each published pet's sticker, name, owner (name and avatar), and how many people have met it in Community and on its pet page, along with the coworker names, avatars, preset messages, and owner replies in its Pawprint Book. Processed photos and the owner's quote are still only shown to players who have collected that pet and to its owner. Your Community posts, comments, and reactions are shown as described in the Moments & Photos notice. Slack identities are not verified; anyone with the link may be able to view this information. Please do not forward it. |

### 已实现补充键（2026-10-30，第 2–4 块）

草稿表之外、实现时新增或改名的键；与 web/src/i18n 同步。「我家 · 收到的互动」里的爪印沿用按宠物汇总的 `paw_book.message_notice` / `paw_book.reply_notice`，动态消息沿用 `social.notice_*`。

| Key | 中文 | English |
| --- | --- | --- |
| community.meet_owner_none | 来给 TA 留个爪印吧 | Leave them a pawprint |
| community.species_cat | 猫 | cat |
| community.species_dog | 狗 | dog |
| community.species_pet | 毛孩子 | pet |
| community.pets_failed | 毛孩子名单没读到 | Couldn't load the pets |
| pet_page.back_pets | 返回全部毛孩子 | Back to All Pets |
| pet_page.known | 已有 {count} 位同事认识了 TA | {count} coworkers have met them |
| pet_page.known_none | 还没有同事在游戏里遇见 TA | No one has met them in a game yet |
| pet_page.paw_count | {count} 个爪印 | {count} pawprints |
| pet_page.paw_all | 看看全部爪印 | See all pawprints |
| pet_page.paw_own_hint | 同事留下的爪印会出现在这里 | Coworkers' pawprints will show up here |
| pet_page.posts_empty | 还没有关联 TA 的动态 | No moments about them yet |
| pet_page.card_open | 翻开图鉴卡 | Open pet card |
| pet_page.failed | TA 的资料没读到 | Couldn't load their page |
| pets_page.search | 搜宠物名或主人名 | Search pets or owners |
| pets_page.empty | 没有找到这个名字的毛孩子 | No pets match that name |
| pets_page.clear | 清空搜索 | Clear search |
| home.settings | 设置 | Settings |
| home.clock_out | 收工 | Clock out |
| home.pets_failed | 我家毛孩子没读到 | Couldn't load your pets |
| home.interactions_failed | 互动没读到 | Couldn't load activity |
| home.comment_excerpt | {name} 评论了你的动态：{excerpt} | {name} commented: {excerpt} |
| home.album_failed | 卡册没读到 | Couldn't load your album |


### 一起玩（2026-10-30，第 5 块）

游戏卡文案由小游戏注册表引用；`action.back` 用于改版开启时全屏页的返回按钮（替代「回门店」）。

| Key | 中文 | English |
| --- | --- | --- |
| play.today_none | 今天还没开工 | No shift yet today |
| play.streak | 连续开工 {days} 天 | {days}-day streak |
| play.streak_none | 今天开一局，打卡从今天算起 | Play today to start a streak |
| play.coming_soon | 更多小游戏筹备中 | More mini-games on the way |
| action.back | 返回 | Back |

## 一笔护崽（2026-10-30 · 接入一起玩）

仅显示于社交为主改版的「一起玩」。12 关独立闯关，进度按登录身份同步到后端并保留本机备份，不计入三消分数、排行、打卡、图鉴或阵营积分。原八关后追加四关进阶挑战；进度与全部通关文案的 `{total}` 来自实际关卡总数。

| Key | 中文 | English |
| --- | --- | --- |
| `play.rescue_title` | 一笔护崽 | Draw to Protect |
| `play.rescue_subtitle` | 画一笔，护住 Deedee | One line to keep Deedee safe |
| `play.rescue_start` | 开始守护 | Protect Deedee |
| `play.rescue_progress` | 已守护 {count} / {total} 关 | {count} / {total} gardens protected |
| `rescue.back` | 返回一起玩 | Back to Play |
| `rescue.loading` | 正在准备小花园… | Getting the garden ready… |
| `rescue.load_error` | 小花园没有加载好，请重试。 | The garden could not load. Please retry. |
| `rescue.retry` | 重新加载 | Reload game |
| `rescue.save_failed` | 本机进度暂时无法保存，当前仍可继续玩。 | Progress cannot be saved on this device right now. You can keep playing. |
| `rescue.local_progress` | 进度保存在本设备。 | Progress is saved on this device. |
| `rescue.cloud_syncing` | 正在同步账号进度… | Syncing your progress… |
| `rescue.cloud_saved` | 进度已同步到账号。 | Progress is saved to your account. |
| `rescue.cloud_offline` | 进度已保存在本机，联网后自动同步。 | Progress is saved on this device and will sync when you reconnect. |
| `rescue.cloud_unsaved` | 进度尚未保存，请保持页面打开并联网重试。 | Progress is not saved yet. Keep this page open and reconnect to retry. |
| `rescue.exit_title` | 先离开小花园？ | Leave the garden? |
| `rescue.exit_body` | 这一笔尚未结束，离开后需要重新画；已通关的关卡会保留。 | This attempt will restart when you return. Completed gardens stay saved. |
| `rescue.resume` | 继续守护 | Keep protecting |
| `rescue.leave` | 离开 | Leave |
| `rescue.title` | 一笔护崽 | Draw to Protect |
| `rescue.garden` | 毛孩子的小花园 | A little garden for pets |
| `rescue.subtitle` | 你的一笔，是 TA 的小小避风港。 | One little line. A safe little place. |
| `rescue.ready` | 画一笔，护住 {petName} | Draw one line to protect {petName} |
| `rescue.warning` | 绕开毛孩子、蜂巢和地面哦 | Draw around your pet, hives and solid ground |
| `rescue.closure` | 封口就位，松手开始保护 | Loop joined. Release to start protecting |
| `rescue.drawing` | 慢慢画，松手就开始 | Take your time. Release when ready |
| `rescue.ink_ready` | 小小墨水，刚刚好 | A little ink goes a long way |
| `rescue.ink_drawing` | 松手，就开始保护 | Release to start protecting |
| `rescue.ink_empty` | 墨水用完，松手试试看 | Out of ink. Release to try it |
| `rescue.ink_limited` | 借点地形，省点墨水 | Use the scenery. Save some ink |
| `rescue.timer` | 还要守住 {seconds} 秒 | Keep safe for {seconds}s |
| `rescue.hook` | 挂点 | Hook |
| `rescue.hooked` | 已扣住 | Attached |
| `rescue.leak` | 从这里钻进来了 | The bee got in here |
| `rescue.win` | 护住啦！ | Safe and sound! |
| `rescue.win_all` | {total} 关都守住啦！ | All {total} gardens are safe! |
| `rescue.win_copy` | {petName} 今天也平安可爱。 | {petName} is safe, sound and adorable. |
| `rescue.win_all_copy` | 小花园里的每一处，都有你的保护。 | You made every corner of the garden safe. |
| `rescue.lose` | 哎呀，再试一次 | Oops! Try another line |
| `rescue.lose_bee` | 蜜蜂从这里进来了，补好空隙再来。 | A bee found a way in. Try covering the gap. |
| `rescue.lose_fall` | 挡住还不够，小屋也要站稳。 | The shelter needs to stay steady, too. |
| `rescue.next` | 下一关 | Next garden |
| `rescue.again` | 再逛一圈 | Play again |
| `rescue.redraw` | 重新画 | Redraw |
| `rescue.hint` | 提示 | Hint |
| `rescue.close_hint` | 关闭提示 | Close hints |
| `rescue.chapter` | 第 {level} 关 · {concept} | Garden {level} · {concept} |
| `rescue.progress` | 已守护 {count} / {total} | {count} / {total} gardens protected |
| `rescue.done` | 已完成 | Completed |
| `rescue.pause` | 小花园暂停中 | Garden paused |
| `rescue.pause_copy` | 回到页面后继续保护。 | Return to the game to keep protecting. |
| `rescue.sound_on` | 开启音效 | Turn sound on |
| `rescue.sound_off` | 关闭音效 | Turn sound off |
| `rescue.rules` | 一笔画好 · 松手开始 · 守住 10 秒 | Draw one line · Release · Keep safe for 10 seconds |
| `rescue.states` | 看看小表情 | Little moods |
| `rescue.states_title` | 今天的小表情 | Deedee's little moods |
| `rescue.states_copy` | 靠近会紧张，护住就开心。一起看看 {petName} 的小心情。 | A little nervous when bees get close, delighted when safe. Meet {petName}'s little moods. |
| `rescue.calm` | 平平安安 | Safe and calm |
| `rescue.scared` | 有一点害怕 | A little nervous |
| `rescue.happy` | 护住啦！ | So happy! |
| `rescue.stung` | 哎呀，重来 | Ouch! Try again |
| `rescue.levels_title` | 换一片小花园 | Pick a little garden |
| `rescue.close_states` | 关闭表情预览 | Close moods |
| `rescue.close_levels` | 关闭关卡选择 | Close garden picker |
| `rescue.choose_level` | 选择关卡 | Choose a garden |
| `rescue.ink_label` | 剩余墨水 | Ink remaining |
| `rescue.board_label` | 绘画区：按住拖动，一笔画出屏障，松手开始保护宠物 | Drawing area: hold and draw one barrier, then release to protect your pet |
| `rescue.level.1.title` | 先护住 Deedee | Keep Deedee safe |
| `rescue.level.1.concept` | 画一个能站稳的小屋 | Build a steady shelter |
| `rescue.level.1.hint` | 从地面起笔，给 Deedee 搭个小屋。 | Start from the ground and draw a little shelter. |
| `rescue.level.2.title` | 两边都来了 | Bees on both sides |
| `rescue.level.2.concept` | 一起挡住两个方向 | Cover both directions |
| `rescue.level.2.hint` | 左右都有蜜蜂，一笔护住两边。 | Bees are coming from left and right. Protect both sides. |
| `rescue.level.3.title` | 小心，窄窄的台面 | A tiny place to stand |
| `rescue.level.3.concept` | 挡住，也要站稳 | Keep it safe and steady |
| `rescue.level.3.hint` | 既要挡住蜜蜂，也要让小屋站稳。 | Keep the bees out and your shelter steady. |
| `rescue.level.4.title` | 借一片小屋檐 | Borrow a little roof |
| `rescue.level.4.concept` | 借地形，少画一点 | Use the scenery |
| `rescue.level.4.hint` | 屋檐和左墙已经挡住了，试着补上右边。 | The roof and left wall are ready. Try covering the right side. |
| `rescue.level.5.title` | 斜坡上，慢一点 | Slow down on the slope |
| `rescue.level.5.concept` | 让小屋顺着坡站稳 | Stay steady on a slope |
| `rescue.level.5.hint` | 地面有点斜，右边的小石桩也能帮忙。 | The ground slopes. The little stone post can help. |
| `rescue.level.6.title` | 借个挂钩 | A hook to help |
| `rescue.level.6.concept` | 把保护罩挂起来 | Hang up your shelter |
| `rescue.level.6.hint` | 线经过橙色挂点就会扣住，可以悬挂保护罩。 | Draw through the orange hook to hang your shelter. |
| `rescue.level.7.title` | 窄台上的小屋檐 | A roof on a tiny ledge |
| `rescue.level.7.concept` | 借屋檐，挡住两边 | Use the roof on both sides |
| `rescue.level.7.hint` | 墨水不多，借用屋檐，再补上一条稳稳的边。 | Ink is limited. Borrow the roof and add a steady side. |
| `rescue.level.8.title` | 斜坡上的小屋 | A shelter on the slope |
| `rescue.level.8.concept` | 挂点、斜坡与两侧蜂群 | Hooks, slopes and bees |
| `rescue.level.8.hint` | 台面又窄又斜，试着把小屋挂稳，再护住两边。 | The ledge is narrow and sloped. Hang your shelter and protect both sides. |
| `rescue.level.9.title` | 屋檐下的侧袭 | Bees below the roof |
| `rescue.level.9.concept` | 借右墙，挡住低处蜂群 | Use the right wall against low-flying bees |
| `rescue.level.9.hint` | 蜂群从低处绕来，借右墙与屋檐，把左侧缺口补严。 | Bees are flying low. Use the right wall and roof, then cover the opening on the left. |
| `rescue.level.10.title` | 偏心挂钩 | An off-center hook |
| `rescue.level.10.concept` | 挂点偏右，小屋要平衡 | Balance a shelter from a hook on the right |
| `rescue.level.10.hint` | 挂钩偏在右边，试着平衡两侧，让保护边垂得更深一些。 | The hook sits to the right. Balance both sides and extend the shelter a little farther down. |
| `rescue.level.11.title` | 双钩吊桥 | A bridge with two hooks |
| `rescue.level.11.concept` | 连过两个挂点，守住下方 | Use both hooks and protect from below |
| `rescue.level.11.hint` | 一笔连过两个挂点，再把两侧向下延伸，别让蜜蜂从底下绕进来。 | Pass through both hooks in one line. Extend both sides down so bees cannot fly underneath. |
| `rescue.level.12.title` | 绕过屋顶 | Around the rooftop |
| `rescue.level.12.concept` | 屋顶挡路，两侧都要封住 | Go around the roof and cover both sides |
| `rescue.level.12.hint` | 屋顶不能穿过。绕到它上方，连住两枚挂点，再护住两侧。 | You cannot draw through the roof. Go above it, connect both hooks, then protect both sides. |

## 一起玩 · 海报游戏卡（2026-10-30）

采用第 3 稿与两张独立无字背景。标题、说明、主按钮、成绩、连续开工、排行与通关进度均为真实组件，不烘焙进图片；保留旧完整成绩文案作为读屏与悬浮说明。小屏排行入口可仅显示图标，读屏仍使用完整「排行榜 / Leaderboard」。

| Key | 中文 | English |
| --- | --- | --- |
| play.today_best_label | 今日最好 | Today's best |
| play.streak_label | 连续开工 | Streak |
| play.streak_days | {days} 天 | {days} days |
| play.leaderboard_short | 排行榜 | Ranks |
| play.rescue_progress_label | 已守护 | Protected |
| play.rescue_progress_value | {count} / {total} 关 | {count} / {total} |

## 毛孩子星球品牌（2026-10-31）

| Key | 中文 | English |
| --- | --- | --- |
| planet.name | 毛孩子星球 | Paw Planet |
| planet.tagline | 晒晒毛孩子，一起玩一会儿。 | Share your pets. Play together. |
| identity.hint | 选择自己的身份，宠物、互动和游玩记录都在这里。 | Choose your profile to keep your pets, interactions, and game progress together. |

登录页与三个主栏使用上述整体品牌；毛孩子全明星保留为原三消游戏名。登录页品牌图随语言切换，表单、按钮和说明均为组件文字。

品牌改版同步：auth.login_hint → 输入你的四位数字密码，回到毛孩子星球。 / Enter your four-digit PIN to return to Paw Planet. 身份选择页按钮为继续，下一步仍走原 PIN 登录。

## 2026-10-31 毛孩子美容台（暂名）

只在社交为主改版开启时出现于「一起玩」。小费不是真钱，金额一律为「小费罐图标 + 数字」，不使用货币符号。宠物名保留原文。

| Key | 中文 | English |
| --- | --- | --- |
| play.salon_title | 毛孩子美容台 | Pet Grooming Salon |
| play.salon_own_pet_cover | {pet} 来做美容啦 | {pet} at the salon |
| play.shop_own_pet_cover | {pet} 是毛孩子全明星 | {pet} in Pet All-Stars |
| play.salon_subtitle | 按单洗护，一天一天把小店做大 | Groom to order and grow your shop day by day |
| play.salon_start | 进店 | Enter |
| play.salon_day_label | 营业 | Open |
| play.salon_day_value | 第 {day} 天 | Day {day} |
| play.salon_coins_label | 小费 | Tips |
| play.salon_progress | 第 {day} 天，小费 {coins} | Day {day}, {coins} in tips |
| salon.title | 美容台 | Salon |
| salon.day | 第 {day} 天 | Day {day} |
| salon.time_left | 剩余时间 | Time left |
| salon.tips | 小费 | Tips |
| salon.pause | 暂停 | Pause |
| salon.paused | 暂停中 | Paused |
| salon.resume | 继续营业 | Keep grooming |
| salon.leave | 先离开，回来重开这一天 | Leave and restart this day later |
| salon.leave_hint | 今天的进度不会保存，下次进店从这一天开头重新营业。 | Today's progress won't be saved. Next time you'll start this day over. |
| salon.station.bath | 洗澡池 | Bath |
| salon.station.dry | 吹风位 | Dryer |
| salon.station.trim | 修剪台 | Trim Table |
| salon.station.accessory | 配饰盒 | Accessories |
| salon.step.bath | 洗澡 | Bath |
| salon.step.spa | SPA | Spa |
| salon.step.dry | 吹干 | Dry |
| salon.step.trim | 修剪 | Trim |
| salon.step.accessory | 配饰 | Accessory |
| salon.hold.bath | 按住搓泡泡 | Hold to lather |
| salon.hold.spa | 按住做 SPA | Hold for spa |
| salon.hold.dry | 按住吹蓬松 | Hold to fluff |
| salon.step_done | 完成！ | Done! |
| salon.next_station | 下一步：{station} | Next: {station} |
| salon.empty_station | 空着 | Free |
| salon.locked_day | 第 {day} 天解锁 | Unlocks on day {day} |
| salon.locked | 还没解锁 | Locked |
| salon.move_here | 送到这里 | Bring here |
| salon.style.round | 圆脸 | Round |
| salon.style.square | 方脸 | Square |
| salon.style.lion | 小狮子 | Lion |
| salon.accessory.bow | 蝴蝶结 | Bow |
| salon.accessory.scarf | 小围巾 | Scarf |
| salon.waiting | 等候区 | Waiting Area |
| salon.seat_empty | 空座位 | Empty seat |
| salon.patience | {pet} 的耐心 | {pet}'s patience |
| salon.goal | 今日目标 | Today's goal |
| salon.goal_stars | 今日 {count} 星 | {count} stars today |
| salon.combo | 连击 ×{count} | Combo ×{count} |
| salon.perfect | 完美！ | Perfect! |
| salon.release | 松手！ | Let go! |
| salon.scene_unsupported | 这台设备暂时画不出 3D 小店，换个浏览器试试。 | This device can't draw the 3D salon. Try another browser. |
| salon.settings | 设置 | Settings |
| salon.trait.hasty | 急性子 | Hasty |
| salon.trait.clean | 爱干净 | Neat freak |
| salon.trait.regular | 熟客 | Regular |
| salon.trait.vip | VIP | VIP |
| salon.incident.bubbles | 泡泡溢出！快点掉泡泡 | Bubble overflow! Pop them! |
| salon.incident.vip | VIP 到店！坐专座，等不了太久 | A VIP is here! Short on patience |
| salon.incident.rain | 下雨啦，客人变多 | It's raining — more guests coming |
| salon.incident.blocked | 洗澡池被泡泡淹了，清理中 | The tub flooded with bubbles — cleaning up |
| salon.bath_blocked | 清理中 {seconds} 秒 | Cleaning · {seconds}s |
| salon.pop_bubble | 点掉泡泡 | Pop bubble |
| salon.angry | {pet} 等不及走了 | {pet} left upset |
| salon.star_bonus | 星级奖励 +{bonus} | Star bonus +{bonus} |
| salon.perfects | 完美松手 | Perfect releases |
| salon.perfects_value | {count} 次 | {count} |
| salon.max_combo | 最高连击 | Best combo |
| salon.closed | 打烊啦 | Closed! |
| salon.today_tips | 今日小费 | Today's tips |
| salon.served | 服务客人 | Guests served |
| salon.served_value | {count} 位 | {count} |
| salon.good_rate | 好评率 | Happy rate |
| salon.fastest | 最快一单 | Fastest order |
| salon.fastest_value | {seconds} 秒 | {seconds}s |
| salon.new_pets | 今天新认识的毛孩子 | New pets you met today |
| salon.new_badge | 新 | New |
| salon.to_shop | 去后台升级 | Go upgrade |
| salon.next_day | 直接开下一天 | Start the next day |
| salon.saving | 正在记账… | Counting tips… |
| salon.save_failed | 日结没保存成功 | Couldn't save today's results |
| salon.retry | 重试 | Retry |
| salon.shop | 后台 | Back Office |
| salon.back | 返回 | Back |
| salon.open | 开门营业 · 第 {day} 天 | Open shop · Day {day} |
| salon.opening | 正在开门… | Opening… |
| salon.open_failed | 开门失败 | Couldn't open the shop |
| salon.line.speed | 工位提速 | Speed |
| salon.line.service | 新服务 | Services |
| salon.line.waiting | 等候区 | Waiting Area |
| salon.upgrade.speed1 | 泡泡加倍 | Extra bubbles |
| salon.upgrade.speed1_desc | 洗澡、吹干都快一些 | Bathing and drying go a bit faster |
| salon.upgrade.speed2 | 大功率吹风机 | Turbo dryer |
| salon.upgrade.speed2_desc | 按住时间再缩短 | Shorter holds |
| salon.upgrade.speed3 | 自动冲水 | Auto rinse |
| salon.upgrade.speed3_desc | 洗得更快 | Faster baths |
| salon.upgrade.speed4 | 金牌美容师 | Star groomer |
| salon.upgrade.speed4_desc | 所有按住步骤只要一半时间 | Every hold takes half the time |
| salon.upgrade.service1 | 修剪造型 | Trim styles |
| salon.upgrade.service1_desc | 解锁修剪台：客人会要求圆脸、方脸或小狮子 | Unlock the trim table: guests ask for round, square, or lion cuts |
| salon.upgrade.service2 | 蝴蝶结配饰 | Bow accessories |
| salon.upgrade.service2_desc | 解锁配饰盒，单价更高 | Unlock the accessory box for higher prices |
| salon.upgrade.service3 | 小围巾配饰 | Scarf accessories |
| salon.upgrade.service3_desc | 配饰盒新增围巾款 | Adds scarves to the accessory box |
| salon.upgrade.service4 | SPA 香氛 | Spa scents |
| salon.upgrade.service4_desc | 新服务：按住更久，小费更高 | New service: hold longer for bigger tips |
| salon.upgrade.waiting1 | 加一张椅子 | Extra chair |
| salon.upgrade.waiting1_desc | 等候区多一个座位 | One more seat in the waiting area |
| salon.upgrade.waiting2 | 零食台 | Snack bar |
| salon.upgrade.waiting2_desc | 客人更有耐心 | Guests are more patient |
| salon.upgrade.waiting3 | 再加一张椅子 | Another chair |
| salon.upgrade.waiting3_desc | 等候区再多一个座位 | Yet another waiting seat |
| salon.upgrade.waiting4 | 小电视 | Little TV |
| salon.upgrade.waiting4_desc | 客人耐心大幅提升 | Guests get much more patient |
| salon.owned | 已解锁 | Owned |
| salon.open_on_day | 第 {day} 天开放 | Opens on day {day} |
| salon.need_previous | 先解锁上一级 | Unlock the previous level first |
| salon.buy_failed | 没买成，请重试 | Couldn't buy that, please retry |
| salon.level | {level}/{max} | {level}/{max} |
| salon.load_failed | 美容台没读到 | Couldn't load the salon |


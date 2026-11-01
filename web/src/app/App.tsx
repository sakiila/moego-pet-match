import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ApiError, api } from '../api/client';
import { socialApi } from '../api/social';
import type { AchievementId, DailyManager, GameMode, PlayerView, RegisteredGame } from '../api/types';
import { AchievementOverlay } from '../screens/AchievementOverlay';
import { ScreenTransition } from '../components/ScreenTransition/ScreenTransition';
import { StatusMessage } from '../components/StatusMessage/StatusMessage';
import { TabBar, type TabId } from '../components/TabBar/TabBar';
import { PRESETS } from '../dev/presets';
import { createGame, RULES_VERSION, type GameState, type GameSummary } from '../engine';
import { petFromLineup, preloadPets, waitForLineup } from '../game/pets';
import { needsRefresh } from '../game/updateCheck';
import { useI18n } from '../i18n';
import { BoardScreen } from '../screens/BoardScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { PlayerMenu } from '../components/PlayerMenu/PlayerMenu';
import { SettingsDialog } from '../components/SettingsDialog/SettingsDialog';
import { avatarUrl } from '../game/pets';
import { PlayScreen } from '../screens/PlayScreen';
import { RescueProgressProvider } from '../game/petRescue/RescueProgressProvider';
import { BrandIdentityContext, BrandBackContext } from '../components/BrandHeader/BrandHeader';
import { IdentityScreen } from '../screens/IdentityScreen';
import { LeaderboardScreen } from '../screens/LeaderboardScreen';
import { LiveReport } from '../screens/LiveReport';
import { PetdexScreen } from '../screens/PetdexScreen';
import { UploadScreen } from '../screens/UploadScreen';
import { MyPetsScreen } from '../screens/MyPetsScreen';
import { MyHomeScreen } from '../screens/MyHomeScreen';
import type { SocialPage } from '../components/social/SocialWall';
import { useHomeUnread } from '../game/useHomeUnread';
import { InfoScreen } from '../screens/InfoScreen';
import { PrepScreen } from '../screens/PrepScreen';
import { TurnstileGate } from '../components/TurnstileGate/TurnstileGate';
import { useGameVerification } from '../game/useGameVerification';
import screen from '../screens/Screen.module.css';
import { loadSavedPlayerId, savePlayerId } from './identity';
import { GAME_VERSION } from './version';
import { liveSubmitter } from '../game/live';
import { COPYRIGHT, GITHUB_REPOSITORY_URL } from './project';

/** 社交为主改版：底部三栏各自对应的局外页面；后续逐栏换成新页面。 */
const TAB_ROUTES = { community: 'social', play: 'home', home: 'myHome' } as const;
const tabOf = (name: string): TabId | null =>
  (Object.keys(TAB_ROUTES) as TabId[]).find((tab) => TAB_ROUTES[tab] === name) ?? null;

interface Session {
  registered: RegisteredGame;
  game: GameState;
}

/** 页面加载时是否来自旧的 /moments 链接；只在加载时判断一次，收工后作废。 */
let legacySocial = location.pathname === '/moments'
  ? { start: new URLSearchParams(location.search).get('view') === 'mine' ? ({ name: 'mine' } as const) : undefined }
  : null;
type Route =
  | { name: 'boot' }
  | { name: 'bootFailed' }
  | { name: 'identity'; query?: string }
  | { name: 'home' }
  | { name: 'social'; start?: SocialPage }
  | { name: 'myHome' }
  | { name: 'petRescue' }
  | { name: 'salon' }
  | { name: 'leaderboard'; mode: GameMode }
  | { name: 'petdex' }
  | { name: 'upload' }
  | { name: 'myPets' }
  | { name: 'info'; player: { userId: string; name: string } | null; removal: boolean; back: 'identity' | 'home'; query?: string }
  | { name: 'prep'; mode: GameMode; session: Session | null; ready: boolean; failed: boolean }
  | { name: 'board'; session: Session }
  | { name: 'report'; session: Session; summary: GameSummary }
  | { name: 'devReport'; session: Session; summary: GameSummary };

/** 开发调试：?speed= 调快或放慢游戏时钟，?t0= 从指定游戏毫秒开始，?preset= 载入固定棋盘。生产环境忽略。 */
const params = import.meta.env.DEV ? new URLSearchParams(location.search) : new URLSearchParams();
const speed = Number(params.get('speed')) || 1;
const startAt = Number(params.get('t0')) || 0;
const preset = import.meta.env.DEV ? PRESETS[params.get('preset') ?? ''] : undefined;
/**
 * 开发验收：?report=greedy|casual|zero 刷新即「游戏结束」，直接进入报告页（真实登记、结算与保存；可加 &mode=fish）；
 * ?report=showcase 用伪造的已保存结果让结算页全部元素同时出现（不结算，加 &invite=1 看鱼关邀请）。
 */
const devReport = params.get('report');
const devReportMode: GameMode = params.get('mode') === 'fish' ? 'fish' : 'normal';
const devInvite = params.get('invite') === '1';
/** 宣传片录屏：?demo=<棋盘种子>&play=<走法种子>，用固定种子开局，进棋盘后按 dev/demo 的计划自动走子。 */
const demoSeed = import.meta.env.DEV && params.has('demo') ? Number(params.get('demo')) : null;
const demoPlay = Number(params.get('play')) || 0;
const ReportShowcase = import.meta.env.DEV ? lazy(() => import('../dev/ReportShowcase').then((m) => ({ default: m.ReportShowcase }))) : null;
const LiveSocial = lazy(() => import('../screens/SocialLiveScreen').then(m => ({ default:m.SocialLiveScreen })));
const Salon = lazy(() => import('../screens/SalonScreen').then(m => ({ default: m.SalonScreen })));
const PetRescue = lazy(() => import('../screens/PetRescueScreen').then(m => ({ default: m.PetRescueScreen })));

export function App() {
  const { t } = useI18n();
  const [player, setPlayer] = useState<PlayerView | null>(null);
  const [route, setRoute] = useState<Route>(() => (loadSavedPlayerId() ? { name: 'boot' } : { name: 'identity' }));
  const prepAttempt = useRef(0);
  const [manager, setManager] = useState<DailyManager | null>(null);
  // 服务端已经换了版本（或规则版本不一致）：首页提示刷新；只提示，不打断对局与报告
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [showTitles, setShowTitles] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [socialEnabled, setSocialEnabled] = useState(false);
  // 社交为主改版开关（服务端按登录玩家判断）；开启时局外使用底部三栏，默认进入社区
  const [community, setCommunity] = useState(false);
  /** 改版是否已全员开放：登录前的信息说明也按改版规则展示。 */
  const [communityAll, setCommunityAll] = useState(false);
  /** 从社区切到其他栏时，先退掉动态墙压入的记录，退出后落到这里记下的栏。 */
  const pendingTab = useRef<TabId | null>(null);
  /** 最近停留的栏：从图鉴、上传、信息说明等全屏页返回时回到这里。 */
  const lastTab = useRef<TabId>('community');
  const homeUnread = useHomeUnread(community ? player?.userId ?? null : null, socialEnabled, route.name);
  const [clockOutFailed, setClockOutFailed] = useState(false);
  const clockOutPending = useRef(false);
  const closeTitles = useCallback(() => setShowTitles(false), []);
  const titleVersion = useRef(0);
  const playerId = player?.userId;
  const prepared = route.name === 'prep' ? route.session?.registered ?? null : null;
  const verification = useGameVerification(prepared, playerId, () => setRoute(current =>
    current.name === 'prep' && current.ready && current.session && current.session.registered.gameId === prepared?.gameId
      ? { name: 'board', session: current.session } : current,
  ));
  const onEquipped = useCallback((id: AchievementId | null) => {
    titleVersion.current++;
    setPlayer(p => p && p.userId === playerId && p.equippedTitle !== id ? { ...p, equippedTitle: id } : p);
  }, [playerId]);
  const equipTitle = async (id: AchievementId) => {
    if (!player) return;
    const owner = player.userId;
    const result = await api.equipTitle(owner, id);
    titleVersion.current++;
    setPlayer(p => p?.userId === owner ? { ...p, equippedTitle: result.equippedTitle } : p);
  };

  // 开发验收（?report=）：登记一局 → 自动打完 → 直接进报告页，等同于玩完一局
  const devJumpToReport = useCallback(async (p: PlayerView) => {
    if (!import.meta.env.DEV) return;
    const { autoplay, parseAutoplayStyle } = await import('../dev/autoplay');
    const registered = await api.registerGame(p.userId, devReportMode);
    await preloadPets(registered.lineup.map((x) => petFromLineup(x, devReportMode)));
    const game = createGame({ seed: registered.seed, lineup: registered.lineup.map((x) => x.petId) });
    if (devReport === 'showcase') return setRoute({ name: 'devReport', session: { registered, game }, summary: autoplay(game, 'greedy') });
    setRoute({ name: 'report', session: { registered, game }, summary: autoplay(game, parseAutoplayStyle(devReport)) });
  }, []);

  // 校验浏览器记住的身份：失效回选择页；读取失败显示重试，不当作身份失效
  const restore = useCallback(async () => {
    const saved = loadSavedPlayerId();
    if (!saved) return setRoute({ name: 'identity' });
    setRoute({ name: 'boot' });
    try {
      const restored = await api.getPlayer(saved);
      setPlayer(restored);
      const config = await socialApi.config().catch(() => ({ enabled: false, community: false, communityAll: false }));
      setSocialEnabled(config.enabled);
      setCommunity(!!config.community);
      setCommunityAll(!!config.communityAll);
      if (import.meta.env.DEV && devReport) return void (await devJumpToReport(restored));
      // 旧的 /moments 链接：回到首页网址并补一条首页记录，之后与首页入口一致；重复执行不再多压记录。
      if (legacySocial || config.community) {
        // 先把当前记录改写为本次加载的首页，再压社区根页：刷新后离开社区退一格也停在同一页面内，
        // 不会退到刷新前的旧记录（那会整页重载、又回到社区）。
        history.replaceState(null, '', location.pathname === '/moments' ? '/' : undefined);
        history.pushState({ social: 0 }, '');
        setRoute({ name: 'social', start: legacySocial?.start });
      } else {
        // 在动态墙里刷新会回到首页：清掉当前记录上的动态墙层级，避免被当成墙内页面。
        if (typeof history.state?.social === 'number') history.replaceState(null, '');
        setRoute({ name: 'home' });
      }
    } catch (error) {
      if (error instanceof ApiError && (error.kind === 'not_found' || error.kind === 'unauthorized')) {
        savePlayerId(null);
        setRoute({ name: 'identity' });
      } else {
        setRoute({ name: 'bootFailed' });
      }
    }
  }, [devJumpToReport]);

  useEffect(() => {
    const requireLogin = () => {
      prepAttempt.current++;
      setShowTitles(false);
      setShowSettings(false);
      savePlayerId(null);
      setPlayer(null);
      setRoute({ name: 'identity' });
    };
    window.addEventListener('pet-match:login-required', requireLogin);
    return () => window.removeEventListener('pet-match:login-required', requireLogin);
  }, []);

  useEffect(() => {
    // 登录前（身份页的信息说明）也需要知道改版是否已全员开放；读取失败按未开放处理。
    void socialApi.config().then((config) => setCommunityAll(!!config.communityAll), () => undefined);
  }, []);
  useEffect(() => {
    // 只在首次进入时校验记住的身份
    if (route.name === 'boot') void restore();
  }, []);
  useEffect(() => {
    if(route.name!=='home')return;
    let cancelled=false;
    void socialApi.config().then(config=>{if(!cancelled){setSocialEnabled(config.enabled);setCommunity(!!config.community);setCommunityAll(!!config.communityAll);}}).catch(()=>{});
    return()=>{cancelled=true;};
  },[route.name]);

  // 开局准备：先向服务端登记本局（种子与阵容），成功后才可开始计时
  const toPrep = useCallback(
    async (mode: GameMode = 'normal') => {
      if (!player) return;
      const attempt = ++prepAttempt.current;
      setRoute({ name: 'prep', mode, session: null, ready: false, failed: false });
      try {
        const registered = await api.registerGame(player.userId, mode);
        if (attempt !== prepAttempt.current) return;
        // 服务端规则版本已变：这局打完也会被结算拒绝，回门店提示刷新，不进准备页
        if (registered.rulesVersion !== RULES_VERSION) {
          setUpdateAvailable(true);
          setRoute({ name: 'home' });
          return;
        }
        const game = createGame({
          seed: demoSeed ?? registered.seed,
          lineup: registered.lineup.map((p) => p.petId),
          board: preset?.board,
          refill: preset?.refill,
        });
        const session = { registered, game };
        // 阵容先展示，缓存命中的宠物立即出现；小图就绪或等满几秒后允许开始计时。
        setRoute({ name: 'prep', mode, session, ready: false, failed: false });
        await waitForLineup(registered.lineup.map((p) => petFromLineup(p, mode)));
        if (attempt !== prepAttempt.current) return;
        setRoute(current => current.name === 'prep' && current.session === session ? { ...current, ready: true } : current);
      } catch {
        if (attempt !== prepAttempt.current) return;
        setRoute(current => current.name === 'prep' ? { ...current, ready: false, failed: true } : current);
      }
    },
    [player],
  );

  const refreshPlayer = useCallback(async () => {
    if (!player) return;
    try {
      const version = titleVersion.current;
      const data = await api.getPlayer(player.userId);
      setPlayer(p => p?.userId === data.userId ? { ...data, equippedTitle: version === titleVersion.current ? data.equippedTitle : p.equippedTitle } : p);
    } catch {
      // 门店展示用，读取失败时沿用旧数据
    }
  }, [player]);

  // 今日店长：回门店时读取（北京时间跨日后自然换人）；失败时门店照常可开局
  const refreshManager = useCallback(async () => {
    try {
      setManager(await api.getManager());
    } catch {
      // 保留已读到的店长
    }
  }, []);
  useEffect(() => {
    // 报告页也需要店长（零服务评语与「店长说」）：开发验收直接跳到报告时还没经过首页
    if (route.name === 'home' || route.name === 'social' || route.name === 'report' || route.name === 'devReport') void refreshManager();
  }, [route.name, refreshManager]);

  // 回门店时比对服务端版本：部署过新版本就提示刷新；读取失败当作没有更新
  useEffect(() => {
    if (route.name !== 'home') return;
    let cancelled = false;
    api
      .getVersion()
      .then((remote) => {
        if (!cancelled && needsRefresh({ version: GAME_VERSION, rulesVersion: RULES_VERSION }, remote)) setUpdateAvailable(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [route.name]);

  const boardGame = route.name === 'board' ? route.session.game : null;
  useEffect(() => {
    if (!import.meta.env.DEV || demoSeed === null || !boardGame) return;
    let stop = () => {};
    let cancelled = false;
    void import('../dev/demo').then(({ planDemo, runDemo }) => {
      if (!cancelled) stop = runDemo(planDemo(boardGame, { seed: demoSeed, play: demoPlay }));
    });
    return () => {
      cancelled = true;
      stop();
    };
  }, [boardGame]);

  const toHome = useCallback(() => {
    prepAttempt.current++;
    setRoute({ name: 'home' });
  }, []);
  const routeForTab = (tab: TabId): Route => (tab === 'community' ? { name: 'social' } : { name: TAB_ROUTES[tab] });
  const toPetdex = useCallback(() => setRoute({ name: 'petdex' }), []);
  /** 动态墙是页内页面：进入时压一条同网址的根记录，系统返回能逐级退回首页。 */
  const openSocial = (start?: SocialPage) => {
    history.pushState({ social: 0 }, '');
    setRoute({ name: 'social', start });
  };
  /** 回门店：一次退掉动态墙压入的全部记录，由下方监听切回首页。 */
  const leaveSocial = () => {
    const depth = history.state?.social;
    if (typeof depth === 'number') history.go(-(depth + 1));
    else {
      const target = pendingTab.current ?? 'play';
      pendingTab.current = null;
      setRoute(routeForTab(target));
    }
  };
  /** 切栏：离开社区时走动态墙原有的返回流程，未发布草稿仍会先确认。 */
  const selectTab = (tab: TabId) => {
    const current = tabOf(route.name);
    if (tab === current) return;
    if (current === 'community') {
      pendingTab.current = tab;
      leaveSocial();
    } else if (tab === 'community') openSocial();
    else setRoute(routeForTab(tab));
  };
  /** 全屏子页的返回：改版开启时回到进入前所在的栏，否则回门店。 */
  const backToTab = () => {
    if (!community) return toHome();
    if (lastTab.current === 'community') openSocial();
    else setRoute(routeForTab(lastTab.current));
  };
  useEffect(() => {
    if (route.name !== 'social') return;
    // 动态墙自己先处理弹层与草稿拦截（可能重新压回记录），下一拍再看是否已退出根页。
    const exit = () => setTimeout(() => {
      if (typeof history.state?.social !== 'number') {
        const target = pendingTab.current ?? 'play';
        pendingTab.current = null;
        setRoute((current) => (current.name === 'social' ? routeForTab(target) : current));
      }
    });
    window.addEventListener('popstate', exit);
    return () => window.removeEventListener('popstate', exit);
  }, [route.name]);
  const petsOf = (s: Session) =>
    s.game.lineup.map((id) => petFromLineup(s.registered.lineup.find((p) => p.petId === id)!, s.registered.mode));
  const ownNamesOf = (s: Session) =>
    s.registered.ownPetIds.map((id) => s.registered.lineup.find((p) => p.petId === id)?.name).filter((n): n is string => !!n);

  /** 首页与动态墙头像菜单共用的收工：成功返回 true。 */
  const clockOut = async () => {
    if (clockOutPending.current) return false;
    clockOutPending.current = true;
    setClockOutFailed(false);
    try {
      await api.logout();
      legacySocial = null;
      setShowTitles(false);
      setShowSettings(false);
      savePlayerId(null);
      setPlayer(null);
      setRoute({ name: 'identity' });
      return true;
    } catch {
      setClockOutFailed(true);
      return false;
    } finally {
      clockOutPending.current = false;
    }
  };
  const renderRoute = (): ReactNode => {
    switch (route.name) {
      case 'boot':
        return <main className={screen.screen} />;
      case 'bootFailed':
        return (
          <main className={`${screen.screen} ${screen.center}`}>
            <StatusMessage tone="error" text={t('identity.load_failed')} actionLabel={t('action.retry')} onAction={restore} />
          </main>
        );
      case 'identity':
        return (
          <IdentityScreen
            initialQuery={route.query}
            onConfirm={async (c) => {
              savePlayerId(c.userId);
              await restore();
            }}
            onInfo={(c, removal) => setRoute({ name: 'info', player: c ? { userId: c.userId, name: c.name } : null, removal, back: 'identity', query: c?.name })}
          />
        );
      case 'home':
        if (player && community) return (
          <PlayScreen
            player={player}
            updateAvailable={updateAvailable}
            onRefresh={() => window.location.reload()}
            onStart={(game) => { if (game.kind === 'pet-rescue') setRoute({ name: 'petRescue' }); else if (game.kind === 'salon') setRoute({ name: 'salon' }); else void toPrep(game.mode); }}
            onLeaderboard={(mode) => setRoute({ name: 'leaderboard', mode })}
          />
        );
        return player ? (
          <HomeScreen
            player={player}
            version={GAME_VERSION}
            repositoryUrl={GITHUB_REPOSITORY_URL}
            copyright={COPYRIGHT}
            manager={manager}
            updateAvailable={updateAvailable}
            onRefresh={() => window.location.reload()}
            onOpenShop={() => void toPrep('normal')}
            onCollection={toPetdex}
            onLeaderboard={() => setRoute({ name: 'leaderboard', mode: 'normal' })}
            onMyPets={() => setRoute({ name: 'myPets' })}
            onSocial={socialEnabled ? () => openSocial() : import.meta.env.DEV ? () => location.assign('/dev/social') : undefined}
            onMyPosts={socialEnabled ? () => openSocial({ name: 'mine' }) : undefined}
            onTitles={() => setShowTitles(true)}
            onInfo={(removal) => setRoute({ name: 'info', player: { userId: player.userId, name: player.name }, removal, back: 'home' })}
            onClockOut={() => void clockOut()}
            clockOutError={clockOutFailed ? t('auth.logout_failed') : undefined}
          />
        ) : null;
      case 'salon':
        return player ? <Suspense fallback={<main className={screen.screen} />}><Salon playerId={player.userId} onBack={backToTab} /></Suspense> : null;
      case 'petRescue':
        return player ? <Suspense fallback={<main className={screen.screen} />}><PetRescue playerId={player.userId} onBack={backToTab} /></Suspense> : null;
      case 'social':
        return player ? <Suspense fallback={<main className={screen.screen}/>}><LiveSocial onHome={leaveSocial}
          start={route.start}
          onTitles={() => setShowTitles(true)} equippedTitle={player.equippedTitle ?? null}
          onClockOut={() => void clockOut()}
          community={community ? { playerId: player.userId, manager, onPlay: () => selectTab('play') } : undefined}/></Suspense> : null;
      case 'leaderboard':
        return player ? <LeaderboardScreen key={route.mode} player={player} initialMode={route.mode} onBack={toHome} onChallenge={(mode) => void toPrep(mode)} /> : null;
      case 'petdex':
        return player ? (
          <PetdexScreen player={player} onBack={backToTab} onOpenShop={() => void toPrep('normal')} onUpload={() => setRoute({ name: 'upload' })} />
        ) : null;
      case 'myHome':
        return player ? (
          <MyHomeScreen
            player={player}
            socialEnabled={socialEnabled}
            version={GAME_VERSION}
            repositoryUrl={GITHUB_REPOSITORY_URL}
            copyright={COPYRIGHT}
            onUpload={() => setRoute({ name: 'upload' })}
            onAlbum={toPetdex}
            onMyPosts={() => openSocial({ name: 'mine' })}
            onOpenPost={(id) => openSocial({ name: 'post', id })}
            onOpenShop={() => void toPrep('normal')}
            onTitles={() => setShowTitles(true)}
            onClockOut={() => void clockOut()}
            clockOutError={clockOutFailed ? t('auth.logout_failed') : undefined}
            onInfo={(removal) => setRoute({ name: 'info', player: { userId: player.userId, name: player.name }, removal, back: 'home' })}
          />
        ) : null;
      case 'myPets':
        return player ? (
          <MyPetsScreen player={player} onBack={backToTab} onUpload={() => setRoute({ name: 'upload' })} onOpenShop={() => void toPrep('normal')} />
        ) : null;
      case 'info':
        return (
          <InfoScreen
            key={`${route.player?.userId}-${route.removal}`}
            player={route.player}
            openRemoval={route.removal}
            community={community || communityAll}
            onBack={() => (route.back === 'identity' ? setRoute({ name: 'identity', query: route.query }) : backToTab())}
          />
        );
      case 'upload':
        return player ? <UploadScreen player={player} onHome={backToTab} onPlay={() => void toPrep('normal')} /> : null;
      case 'prep':
        return (
          <PrepScreen
            mode={route.mode}
            onBack={toHome}
            pets={route.session ? petsOf(route.session) : null}
            loading={!!route.session && !route.ready && !route.failed}
            ownPetNames={route.session ? ownNamesOf(route.session) : []}
            failed={route.failed}
            verificationReady={!verification.required || !!verification.token}
            starting={verification.starting}
            verifying={verification.required && !verification.token && !verification.failed}
            verification={verification.required && route.session && <TurnstileGate
              key={`${route.session.registered.gameId}:${verification.attempt}`}
              siteKey={verification.siteKey} gameId={route.session.registered.gameId}
              onToken={verification.onToken} failed={verification.failed} rateLimited={verification.rateLimited}
              onRetry={() => { if (verification.newGameNeeded) void toPrep(route.mode); else verification.retry(); }}
            />}
            onRetry={() => void toPrep(route.mode)}
            onStart={() => { if (route.ready) void verification.start(); }}
          />
        );
      case 'board':
        return (
          <BoardScreen
            mode={route.session.registered.mode}
            game={route.session.game}
            pets={petsOf(route.session)}
            speed={speed}
            startAt={startAt}
            uncollected={new Set(route.session.registered.uncollectedPetIds)}
            families={route.session.registered.families}
            live={route.session.registered.live && player ? liveSubmitter(route.session.registered.gameId, player.userId) : undefined}
            onFinished={(summary) => setRoute({ name: 'report', session: route.session, summary })}
            onExit={toHome}
          />
        );
      case 'report':
        return (
          <LiveReport
            key={route.session.registered.gameId}
            summary={route.summary}
            registered={route.session.registered}
            pets={petsOf(route.session)}
            playerId={player!.userId}
            playerName={player!.name}
            manager={manager}
            onSaved={() => void refreshPlayer()}
            onPlayAgain={() => void toPrep(route.session.registered.mode)}
            onHome={toHome}
            onLeaderboard={() => setRoute({ name: 'leaderboard', mode: route.session.registered.mode })}
            onCollection={toPetdex}
            onOpenShop={() => void toPrep('normal')}
            onFishInvite={() => void toPrep('fish')}
            equippedTitle={player?.equippedTitle}
            onEquipTitle={equipTitle}
            onTitles={() => setShowTitles(true)}
          />
        );
      case 'devReport':
        return ReportShowcase ? (
          <Suspense fallback={null}>
            <ReportShowcase
              summary={route.summary}
              registered={route.session.registered}
              pets={petsOf(route.session)}
              manager={manager}
              invite={devInvite}
              onPlayAgain={() => void toPrep(route.session.registered.mode)}
              onHome={toHome}
              onLeaderboard={() => setRoute({ name: 'leaderboard', mode: route.session.registered.mode })}
              onFishInvite={() => void toPrep('fish')}
              onOpenPet={() => {}}
              onShare={() => {}}
              onTitles={() => setShowTitles(true)}
            />
          </Suspense>
        ) : null;
    }
  };

  const activeTab = community && player ? tabOf(route.name) : null;
  if (activeTab) lastTab.current = activeTab;
  return <RescueProgressProvider playerId={player?.userId}><BrandBackContext.Provider value={community ? { label: t('action.back'), icon: 'back' } : null}>
    <BrandIdentityContext.Provider value={activeTab && player ? <PlayerMenu
      name={player.name} userId={player.userId} avatarSrc={avatarUrl(player.userId)} equippedTitle={player.equippedTitle}
      onTitles={() => setShowTitles(true)} onSettings={() => setShowSettings(true)} onClockOut={() => void clockOut()}
      actions={socialEnabled ? [{ icon: 'paw-print', label: t('social.my_posts'), onClick: () => openSocial({ name: 'mine' }) }] : []}
    /> : null}>
      <ScreenTransition routeName={route.name}>{renderRoute()}</ScreenTransition>
    </BrandIdentityContext.Provider></BrandBackContext.Provider>
    {activeTab && <SettingsDialog open={showSettings} onClose={() => setShowSettings(false)} />}
    {activeTab && <TabBar docked active={activeTab} onSelect={selectTab} unreadLabel={(count) => t('tabs.unread', { count })}
      items={[{ id: 'community', label: t('tabs.community') }, { id: 'play', label: t('tabs.play') }, { id: 'home', label: t('tabs.home'), unread: homeUnread }]} />}{showTitles && player && <AchievementOverlay key={player.userId} playerId={player.userId} onEquipped={onEquipped} onClose={closeTitles} />}</RescueProgressProvider>;
}

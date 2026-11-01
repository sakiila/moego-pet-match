import { useEffect, useState } from 'react';
import { api } from '../api/client';
import type { GameMode, LeaderboardEntry, LeaderboardView, PlayerView } from '../api/types';
import { BrandHeader } from '../components/BrandHeader/BrandHeader';
import { ComingSoonCard } from '../components/ComingSoonCard/ComingSoonCard';
import { FactionCard } from '../components/FactionCard/FactionCard';
import { FactionDetail } from '../components/FactionDetail/FactionDetail';
import { FactionJoinSheet } from '../components/FactionJoinSheet/FactionJoinSheet';
import { GameCard, type GameCardProps } from '../components/GameCard/GameCard';
import { StatusMessage } from '../components/StatusMessage/StatusMessage';
import { MINI_GAMES, MORE_GAMES_COMING, type MiniGame } from '../game/miniGames';
import { useFactionWeek, type FactionJoiner, type FactionLoader } from '../game/useFactionWeek';
import { useI18n } from '../i18n';
import { loadRescueProgress, RESCUE_LEVEL_COUNT } from '../game/petRescue/progress';
import { useRescueCloudProgress } from '../game/petRescue/RescueProgressProvider';
import type { SalonProgress } from '../api/salon';
import { PetGameCover } from '../components/PetGameCover/PetGameCover';
import { useGameCoverPets, type OwnPetsLoader } from '../game/useGameCoverPet';
import { stickerUrl } from '../game/pets';
import styles from './Screen.module.css';

type TodayLoader = (mode: GameMode, playerId: string) => Promise<LeaderboardView>;
const loadTodayBoard: TodayLoader = (mode, playerId) => api.getLeaderboard(mode, playerId, 'today');

/** 各小游戏的今日成绩（今日榜里的自己）；读取失败当作还没有成绩，不影响开局。 */
function useTodayEntries(playerId: string, games: readonly MiniGame[], load: TodayLoader) {
  const [entries, setEntries] = useState<Partial<Record<GameMode, LeaderboardEntry | null>>>({});
  useEffect(() => {
    let cancelled = false;
    for (const game of games) {
      if (game.kind !== 'match3' || !game.todayRank) continue;
      load(game.mode, playerId).then(
        (view) => { if (!cancelled) setEntries((current) => ({ ...current, [game.mode]: view.me })); },
        () => undefined,
      );
    }
    return () => { cancelled = true; };
  }, [playerId, games, load]);
  return entries;
}

/** 社交为主改版的「一起玩」：当期活动在前，下面按小游戏注册表逐张渲染游戏卡。 */
/** 美容台的进度（第几天、小费）；读取失败或开关外时不显示统计。 */
function useSalonProgress(playerId: string, load: (playerId: string) => Promise<SalonProgress>) {
  const [progress, setProgress] = useState<SalonProgress | null>(null);
  useEffect(() => {
    let cancelled = false;
    load(playerId).then((p) => { if (!cancelled) setProgress(p); }, () => undefined);
    return () => { cancelled = true; };
  }, [playerId, load]);
  return progress;
}

export function PlayScreen({ player, updateAvailable = false, onRefresh, onStart, onLeaderboard, loadFaction, joinFaction, loadToday = loadTodayBoard, loadProgress = loadRescueProgress, loadSalon = api.getSalon, loadOwnPets }: {
  player: PlayerView;
  updateAvailable?: boolean;
  onRefresh?: () => void;
  onStart: (game: MiniGame) => void;
  onLeaderboard: (mode: GameMode) => void;
  /** 陈列页传示例，不访问接口。 */
  loadFaction?: FactionLoader;
  joinFaction?: FactionJoiner;
  loadToday?: TodayLoader;
  loadProgress?: typeof loadRescueProgress;
  loadSalon?: (playerId: string) => Promise<SalonProgress>;
  loadOwnPets?: OwnPetsLoader;
}) {
  const { t, locale } = useI18n();
  const faction = useFactionWeek(player.userId, loadFaction, joinFaction);
  const [factionSheet, setFactionSheet] = useState<'join' | 'detail' | null>(null);
  const today = useTodayEntries(player.userId, MINI_GAMES, loadToday);
  const salon = useSalonProgress(player.userId, loadSalon);
  const coverPets = useGameCoverPets(player.userId, loadOwnPets);
  const rescue = useRescueCloudProgress(player.userId);
  const stats = (game: MiniGame) => {
    const list: NonNullable<GameCardProps['stats']> = [];
    if (game.kind === 'pet-rescue') {
      const count = (rescue?.snapshot.progress ?? loadProgress(player.userId)).completedLevels.length;
      list.push({ label: t('play.rescue_progress_label'), value: t('play.rescue_progress_value', { count, total: RESCUE_LEVEL_COUNT }), description: t('play.rescue_progress', { count, total: RESCUE_LEVEL_COUNT }) });
    }
    if (game.kind === 'salon' && salon) {
      list.push({ label: t('play.salon_day_label'), value: t('play.salon_day_value', { day: salon.day }), description: t('play.salon_progress', { day: salon.day, coins: salon.coins.toLocaleString(locale) }) });
      list.push({ label: t('play.salon_coins_label'), value: salon.coins.toLocaleString(locale), icon: 'salon-tip-jar' });
    }
    if (game.kind === 'match3' && game.todayRank) {
      const me = today[game.mode];
      list.push({ label: t('play.today_best_label'), value: me ? me.score.toLocaleString(locale) : '—', description: me ? t('play.today_best', { score: me.score.toLocaleString(locale), rank: me.rank }) : t('play.today_none') });
    }
    if (game.streak) list.push({ label: t('play.streak_label'), value: t('play.streak_days', { days: player.streak.days }), description: player.streak.days ? t('play.streak', { days: player.streak.days }) : t('play.streak_none') });
    return list;
  };
  return (
    <main className={styles.screen}>
      <BrandHeader heading={t('play.title')} />
      {updateAvailable && <StatusMessage text={t('home.update_available')} actionLabel={t('action.refresh')} actionIcon="retry" onAction={onRefresh} />}
      <FactionCard state={faction.state} overtake={faction.overtake} onJoin={() => setFactionSheet('join')} onOpen={() => setFactionSheet('detail')} />
      {MINI_GAMES.map((game) => {
        const variant = game.kind === 'salon' ? 'salon' : game.id === 'shop' ? 'shop' : null;
        const ownPet = variant ? coverPets[variant] : undefined;
        return <GameCard key={game.id} title={t(game.title)} subtitle={t(game.subtitle)} art={game.art} cover={game.cover} startLabel={t(game.start)}
          coverContent={variant ? <PetGameCover variant={variant} pet={ownPet ? { name: ownPet.name, stickerSrc: stickerUrl(ownPet.petId, 512) } : undefined} /> : undefined}
          onStart={() => onStart(game)} startTestId={game.kind === 'pet-rescue' ? 'open-pet-rescue' : game.kind === 'salon' ? 'open-salon' : 'open-shop'} stats={stats(game)} leaderboardLabel={game.kind === 'match3' ? t('play.leaderboard') : undefined}
          leaderboardShortLabel={t('play.leaderboard_short')} onLeaderboard={game.kind === 'match3' ? () => onLeaderboard(game.mode) : undefined} />;
      })}
      {MORE_GAMES_COMING && <ComingSoonCard text={t('play.coming_soon')} />}
      {factionSheet === 'join' && faction.state && faction.state.phase !== 'hidden' && (
        <FactionJoinSheet endsOn={faction.state.endsOn} onJoin={faction.join} onClose={() => setFactionSheet(null)} />
      )}
      {factionSheet === 'detail' && faction.state && faction.state.phase !== 'hidden' && (
        <FactionDetail state={faction.state} onJoin={() => setFactionSheet('join')} onClose={() => setFactionSheet(null)} />
      )}
    </main>
  );
}

import type { GalleryEntry } from '../../dev/gallery/types';
import { useI18n } from '../../i18n';
import { MINI_GAMES } from '../../game/miniGames';
import { RESCUE_LEVEL_COUNT } from '../../game/petRescue/progress';
import { GameCard } from './GameCard';

const noop = () => {};
const frame = { width: '100%', maxWidth: 358, margin: '0 auto' } as const;
function SalonSample({ empty = false, noStats = false }: { empty?: boolean; noStats?: boolean }) {
  const { t } = useI18n();
  const game = MINI_GAMES.find(game => game.kind === 'salon')!;
  return <div style={frame}><GameCard title={t(game.title)} subtitle={t(game.subtitle)} art={game.art} cover={game.cover}
    startLabel={t(game.start)} onStart={noop} stats={noStats ? [] : [
      { label: t('play.salon_day_label'), value: t('play.salon_day_value', { day: empty ? 1 : 3 }) },
      { label: t('play.salon_coins_label'), value: empty ? '0' : '1,260', icon: 'salon-tip-jar' },
    ]} /></div>;
}
function Sample({ rescue = false, empty = false, long = false }: { rescue?: boolean; empty?: boolean; long?: boolean }) {
  const { t } = useI18n();
  const game = MINI_GAMES[rescue ? 1 : 0];
  const stats = rescue
    ? [{ label: t('play.rescue_progress_label'), value: t('play.rescue_progress_value', { count: empty ? 0 : 3, total: RESCUE_LEVEL_COUNT }) }]
    : [{ label: t('play.today_best_label'), value: empty ? '—' : '2,480' }, { label: t('play.streak_label'), value: t('play.streak_days', { days: empty ? 0 : 4 }) }];
  return <div style={frame}><GameCard title={long ? 'Pet All-Stars Grand Championship' : t(game.title)}
    subtitle={long ? 'A little pet shop full of your coworkers’ wonderful pets' : t(game.subtitle)}
    art={game.art} cover={game.cover} startLabel={t(game.start)} onStart={noop} stats={stats}
    leaderboardLabel={rescue ? undefined : t('play.leaderboard')} leaderboardShortLabel={t('play.leaderboard_short')}
    onLeaderboard={rescue ? undefined : noop} /></div>;
}
const entry: GalleryEntry = {
  name: 'GameCard', group: 'components', states: {
    'shop poster': () => <Sample />,
    'rescue poster': () => <Sample rescue />,
    'salon poster': () => <SalonSample />,
    'salon first day': () => <SalonSample empty />,
    'salon unavailable progress': () => <SalonSample noStats />,
    'shop empty': () => <Sample empty />,
    'rescue zero progress': () => <Sample rescue empty />,
    'long English title': () => <Sample long />,
    'plain no stats': () => <div style={frame}><GameCard title="New Mini-game" subtitle="A future game card" art="plain" startLabel="Play" onStart={noop} /></div>,
  },
};
export default entry;

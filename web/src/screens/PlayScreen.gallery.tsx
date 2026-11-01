import type { GalleryEntry } from '../dev/gallery/types';
import { useState } from 'react';
import type { GameMode, PlayerView } from '../api/types';
import { FACTION_SAMPLES } from '../components/FactionCard/factionFixtures';
import { PlayScreen } from './PlayScreen';
import { PetRescueGame } from '../components/PetRescueGame/PetRescueGame';
import { TabBar } from '../components/TabBar/TabBar';
import { useI18n } from '../i18n';
import type { OwnPetsLoader } from '../game/useGameCoverPet';

const noop = () => {};
const player = (days: number): PlayerView => ({
  userId: 'U_TEST_BOB', name: 'Bob', best: { normal: 2480, fish: null },
  progress: { completedNormalGames: 3, fishUnlocked: false }, streak: { days, today: days > 0 },
});
// loader 放在模块级，保证引用稳定
const ranked = async (mode: GameMode) => ({ mode, scope: 'today' as const, date: '2026-10-30', entries: [], me: { rank: 5, userId: 'U_TEST_BOB', name: 'Bob', score: 2480 } });
const unranked = async (mode: GameMode) => ({ mode, scope: 'today' as const, date: '2026-10-30', entries: [], me: null });
const factionCat = async () => FACTION_SAMPLES.cat;
const factionHidden = async () => ({ ...FACTION_SAMPLES.cat, phase: 'hidden' as const });
const noOwnPets = async () => [];
const sampleOwnPets = async (id: string) => id === 'U_TEST_BOB' ? [
  { petId: 'pet_644053d683e0', name: 'Maodu', collected: true, request: null },
  { petId: 'pet_2f55c03f6968', name: 'Boluo', collected: true, request: null },
] : [];
const delayedOwnPets: OwnPetsLoader = async id => {
  await new Promise(resolve => setTimeout(resolve, id === 'U_TEST_BOB' ? 600 : 40));
  return sampleOwnPets(id);
};
const failedOwnPets: OwnPetsLoader = async () => { throw new Error('Sample pet lookup failed'); };
const sampleSalon = async () => ({ day: 3, coins: 1260, upgrades: { speed: 0, service: 0, waiting: 0 }, openDay: null });
const sampleProgress = () => ({ version: 1 as const, currentLevel: 4, completedLevels: [1, 2, 3] });

function PosterShowcase() {
  const { t } = useI18n();
  return <>
    <PlayScreen player={player(4)} onStart={noop} onLeaderboard={noop} loadOwnPets={noOwnPets} loadSalon={sampleSalon} loadToday={ranked} loadProgress={sampleProgress} loadFaction={factionHidden} />
    <TabBar docked active="play" onSelect={noop} unreadLabel={count => t('tabs.unread', { count })}
      items={[{ id: 'community', label: t('tabs.community') }, { id: 'play', label: t('tabs.play') }, { id: 'home', label: t('tabs.home') }]} />
  </>;
}

/** 完整接入预览：只有示例身份和本机记录，不调用游戏或社交 API。 */
function RescueIntegrationPreview() {
  const { t } = useI18n();
  const [playing, setPlaying] = useState(false);
  const sample = { ...player(0), userId: 'GALLERY_RESCUE_HUB' };
  if (playing) return <PetRescueGame playerId={sample.userId} petName="Deedee" onBack={() => setPlaying(false)} />;
  return <>
    <PlayScreen player={sample} onStart={game => { if (game.kind === 'pet-rescue') setPlaying(true); }} onLeaderboard={noop} loadOwnPets={noOwnPets} loadSalon={sampleSalon} loadToday={unranked} loadFaction={factionHidden} />
    <TabBar docked active="play" onSelect={noop} unreadLabel={count => t('tabs.unread', { count })}
      items={[{ id: 'community', label: t('tabs.community') }, { id: 'play', label: t('tabs.play') }, { id: 'home', label: t('tabs.home') }]} />
  </>;
}

function PersonalizedPreview({ load = sampleOwnPets }: { load?: OwnPetsLoader }) {
  const [bob, setBob] = useState(true);
  const sample = { ...player(4), userId: bob ? 'U_TEST_BOB' : 'GALLERY_NO_PETS', name: bob ? 'Bob' : 'Guest' };
  return <>
    <button type="button" onClick={() => setBob(value => !value)}>{bob ? 'Bob → Guest' : 'Guest → Bob'}</button>
    <PlayScreen player={sample} onStart={noop} onLeaderboard={noop} loadOwnPets={load}
      loadSalon={sampleSalon} loadToday={ranked} loadProgress={sampleProgress} loadFaction={factionHidden} />
  </>;
}

const entry: GalleryEntry = {
  name: 'PlayScreen',
  group: 'screens',
  states: {
    'personalized identity switch': () => <PersonalizedPreview />,
    'personalized delayed identity switch': () => <PersonalizedPreview load={delayedOwnPets} />,
    'personalized lookup failed': () => <PersonalizedPreview load={failedOwnPets} />,
    'poster showcase': () => <PosterShowcase />,
    'rescue integration': () => <RescueIntegrationPreview />,
    'with event': () => <PlayScreen player={player(4)} onStart={noop} onLeaderboard={noop} loadOwnPets={noOwnPets} loadSalon={sampleSalon} loadToday={ranked} loadFaction={factionCat} />,
    'no event, first day': () => <PlayScreen player={player(0)} onStart={noop} onLeaderboard={noop} loadOwnPets={noOwnPets} loadSalon={sampleSalon} loadToday={unranked} loadFaction={factionHidden} />,
    'update available': () => <PlayScreen player={player(4)} updateAvailable onRefresh={noop} onStart={noop} onLeaderboard={noop} loadOwnPets={noOwnPets} loadSalon={sampleSalon} loadToday={ranked} loadFaction={factionHidden} />,
  },
};
export default entry;

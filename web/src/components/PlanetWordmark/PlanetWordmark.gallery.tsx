import screen from '../../screens/Screen.module.css';
import { useState } from 'react';
import type { GalleryEntry } from '../../dev/gallery/types';
import { useI18n } from '../../i18n';
import { BrandHeader } from '../BrandHeader/BrandHeader';
import { PlayerMenu } from '../PlayerMenu/PlayerMenu';
import { TabBar, type TabId } from '../TabBar/TabBar';
import { SettingsDialog } from '../SettingsDialog/SettingsDialog';
import { PlanetWordmark } from './PlanetWordmark';

function TabsPreview() {
  const { t } = useI18n();
  const [tab, setTab] = useState<TabId>('community');
  const [settings, setSettings] = useState(false);
  return <main className={screen.screen}>
    <BrandHeader productBrand heading={t(tab === 'community' ? 'tabs.community' : tab === 'play' ? 'tabs.play' : 'tabs.home')}
      trailing={<PlayerMenu name="Bob" userId="U_TEST_BOB" onTitles={() => {}} onSettings={() => setSettings(true)} />} />
    <SettingsDialog open={settings} onClose={() => setSettings(false)} />
    <TabBar docked active={tab} onSelect={setTab} unreadLabel={count => t('tabs.unread', { count })}
      items={[{ id: 'community', label: t('tabs.community') }, { id: 'play', label: t('tabs.play') }, { id: 'home', label: t('tabs.home') }]} />
  </main>;
}
const entry: GalleryEntry = { name: 'PlanetWordmark', group: 'components', states: {
  hero: () => <PlanetWordmark />,
  compact: () => <PlanetWordmark compact />,
  'three tab headers': () => <TabsPreview />,
}};
export default entry;

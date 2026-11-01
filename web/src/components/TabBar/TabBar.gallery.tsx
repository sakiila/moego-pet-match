import type { GalleryEntry } from '../../dev/gallery/types';
import { TabBar, type TabBarItem } from './TabBar';

const noop = () => {};
const zh: TabBarItem[] = [{ id: 'community', label: '社区' }, { id: 'play', label: '一起玩' }, { id: 'home', label: '我家', unread: 3 }];
const en: TabBarItem[] = [{ id: 'community', label: 'Community' }, { id: 'play', label: 'Play' }, { id: 'home', label: 'My Home', unread: 3 }];
const frame = { width: 390, margin: '0 auto' } as const;
const zhUnread = (count: number) => `${count} 条新互动`;
const enUnread = (count: number) => `${count} new`;

const entry: GalleryEntry = {
  name: 'TabBar',
  group: 'components',
  states: {
    'community (zh)': () => <div style={frame}><TabBar items={zh} active="community" onSelect={noop} unreadLabel={zhUnread} /></div>,
    'play (zh)': () => <div style={frame}><TabBar items={zh} active="play" onSelect={noop} unreadLabel={zhUnread} /></div>,
    'home active with unread (zh)': () => <div style={frame}><TabBar items={zh} active="home" onSelect={noop} unreadLabel={zhUnread} /></div>,
    'no unread': () => <div style={frame}><TabBar items={zh.map((item) => ({ ...item, unread: 0 }))} active="community" onSelect={noop} unreadLabel={zhUnread} /></div>,
    'unread over 99': () => <div style={frame}><TabBar items={zh.map((item) => item.id === 'home' ? { ...item, unread: 128 } : item)} active="play" onSelect={noop} unreadLabel={zhUnread} /></div>,
    'community (en)': () => <div style={frame}><TabBar items={en} active="community" onSelect={noop} unreadLabel={enUnread} /></div>,
    'long labels, narrow (en)': () => (
      <div style={{ width: 320, margin: '0 auto' }}>
        <TabBar items={[{ id: 'community', label: 'Community Moments' }, { id: 'play', label: 'Play Together' }, { id: 'home', label: 'My Home & Pets', unread: 12 }]}
          active="home" onSelect={noop} unreadLabel={enUnread} />
      </div>
    ),
  },
};
export default entry;

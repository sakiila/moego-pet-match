import type { GalleryEntry } from '../../dev/gallery/types';
import { DEVELOPER_PETS } from '../../game/easterEggs';
import { stickerUrl } from '../../game/pets';
import { MeetPetCard } from './MeetPetCard';
import { createSocialFixtures, previewViewer } from '../../dev/social/fixtures';
import { SocialPostCard } from '../social/SocialPostCard';
import socialStyles from '../social/Social.module.css';

const noop = () => {};
const frame = { width: '100%', maxWidth: 358, margin: '0 auto' } as const;
const sticker = stickerUrl(DEVELOPER_PETS[1], 128);

const entry: GalleryEntry = {
  name: 'MeetPetCard',
  group: 'components',
  states: {
    'before next post': () => (
      <div className={socialStyles.root}>
        <div className={socialStyles.communityInsert}>
          <MeetPetCard name="Momo" ownerName="Yoo Xie" species="cat" stickerSrc={sticker} onOpen={noop} onGreet={noop} />
        </div>
        <SocialPostCard post={createSocialFixtures().posts[1]} viewerId={previewViewer.id} onOpen={noop} onPhoto={noop} onMenu={noop} onReaction={noop} onComments={noop} />
      </div>
    ),
    'cat (zh)': () => <div style={frame}><MeetPetCard name="Boluo 菠萝" ownerName="Bob" species="cat" stickerSrc={sticker} onOpen={noop} onGreet={noop} /></div>,
    'other species': () => <div style={frame}><MeetPetCard name="Kiwi" ownerName="Erika" species="pet" stickerSrc={sticker} onOpen={noop} onGreet={noop} /></div>,
    'no owner': () => <div style={frame}><MeetPetCard name="Boluo 菠萝" species="dog" stickerSrc={sticker} onOpen={noop} onGreet={noop} /></div>,
    'long names (en)': () => (
      <div style={frame}>
        <MeetPetCard name="Sir Fluffington the Third" ownerName="Alexandria Montgomery-Whitfield" species="dog" stickerSrc={sticker} onOpen={noop} onGreet={noop} />
      </div>
    ),
  },
};
export default entry;

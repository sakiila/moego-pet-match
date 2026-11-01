import type { GalleryEntry } from '../../dev/gallery/types';
import { DEVELOPER_PETS } from '../../game/easterEggs';
import { stickerUrl } from '../../game/pets';
import { StarPetCard } from './StarPetCard';
import { createSocialFixtures, previewViewer } from '../../dev/social/fixtures';
import { SocialPostCard } from '../social/SocialPostCard';
import { PetStrip } from '../PetStrip/PetStrip';
import socialStyles from '../social/Social.module.css';

const noop = () => {};
const frame = { width: '100%', maxWidth: 358, margin: '0 auto' } as const;
const sticker = stickerUrl(DEVELOPER_PETS[0], 512);

const entry: GalleryEntry = {
  name: 'StarPetCard',
  group: 'components',
  states: {
    'before feed': () => (
      <div className={socialStyles.root}>
        <StarPetCard name="Maodu 毛肚" stickerSrc={sticker} owner={{ userId: 'U_BOB', name: 'Bob' }} onOpen={noop} onGreet={noop} />
        <PetStrip total={2} pets={DEVELOPER_PETS.map((petId, i) => ({ petId, name: ['Maodu 毛肚', 'Boluo 菠萝'][i], stickerSrc: stickerUrl(petId, 128) }))} onAll={noop} onOpen={noop} />
        <SocialPostCard post={createSocialFixtures().posts[1]} viewerId={previewViewer.id} onOpen={noop} onPhoto={noop} onMenu={noop} onReaction={noop} onComments={noop} />
      </div>
    ),
    'default (zh)': () => <div style={frame}><StarPetCard name="Maodu 毛肚" stickerSrc={sticker} owner={{ userId: 'U_BOB', name: 'Bob' }} onOpen={noop} onGreet={noop} /></div>,
    'no owner': () => <div style={frame}><StarPetCard name="Maodu 毛肚" stickerSrc={sticker} owner={null} onOpen={noop} onGreet={noop} /></div>,
    'long name (zh)': () => <div style={frame}><StarPetCard name="今天也想多睡一会儿的毛孩子" stickerSrc={sticker} owner={{ userId: 'U_LONG_ZH', name: '这是一个很长很长的主人名字' }} onOpen={noop} onGreet={noop} /></div>,
    'long names (en)': () => (
      <div style={frame}>
        <StarPetCard name="Sir Fluffington the Third" stickerSrc={sticker} owner={{ userId: 'U_LONG', name: 'Alexandria Montgomery-Whitfield' }}
          onOpen={noop} onGreet={noop} />
      </div>
    ),
  },
};
export default entry;

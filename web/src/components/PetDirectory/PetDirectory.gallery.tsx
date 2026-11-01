import { useState } from 'react';
import type { GalleryEntry } from '../../dev/gallery/types';
import { DEVELOPER_PETS } from '../../game/easterEggs';
import { stickerUrl } from '../../game/pets';
import { PetDirectory, type PetDirectoryItem } from './PetDirectory';

const noop = () => {};
const frame = { width: 358, margin: '0 auto' } as const;
const pets: PetDirectoryItem[] = ['Maodu 毛肚', 'Boluo 菠萝', 'Tuantuan', 'Feizai', 'Sir Fluffington the Third', 'Kiwi'].map((name, i) => ({
  petId: `p${i}`, name, ownerName: i === 5 ? null : i === 4 ? 'Alexandria Montgomery-Whitfield' : 'Bob', stickerSrc: stickerUrl(DEVELOPER_PETS[i % 2], 128),
}));
function Searchable() {
  const [query, setQuery] = useState('');
  const shown = pets.filter((p) => `${p.name} ${p.ownerName ?? ''}`.toLowerCase().includes(query.toLowerCase()));
  return <PetDirectory pets={shown} query={query} onQuery={setQuery} onOpen={noop} />;
}

const entry: GalleryEntry = {
  name: 'PetDirectory',
  group: 'components',
  states: {
    'default (searchable)': () => <div style={frame}><Searchable /></div>,
    'no results': () => <div style={frame}><PetDirectory pets={[]} query="xyz" onQuery={noop} onOpen={noop} /></div>,
    loading: () => <div style={frame}><PetDirectory pets={[]} query="" onQuery={noop} onOpen={noop} loading /></div>,
  },
};
export default entry;

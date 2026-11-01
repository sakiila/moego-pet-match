import { useState } from 'react';
import type { CommunityPet } from '../api/types';
import { PetDirectory } from '../components/PetDirectory/PetDirectory';
import { stickerUrl } from '../game/pets';

/** 全部毛孩子：社区名录全部公开，宠物名与主人名都能搜。 */
export function CommunityPetsPage({ pets, onOpen }: { pets: CommunityPet[] | null; onOpen: (petId: string) => void }) {
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  const shown = (pets ?? []).filter((p) => !needle || p.name.toLowerCase().includes(needle) || !!p.owner?.name.toLowerCase().includes(needle));
  return (
    <PetDirectory loading={!pets} query={query} onQuery={setQuery} onOpen={onOpen}
      pets={shown.map((p) => ({ petId: p.petId, name: p.name, ownerName: p.owner?.name ?? null, stickerSrc: stickerUrl(p.petId, 128) }))} />
  );
}

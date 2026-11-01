import { useEffect, useState } from 'react';
import { api } from '../api/client';
import type { MyPet } from '../api/types';

export type OwnPetsLoader = (playerId: string) => Promise<MyPet[]>;

/** 每次进入页面时等概率选一只；选择结果留在 hook 状态中，普通重渲染不重新抽取。 */
export function selectGameCoverPet(pets: readonly MyPet[], random: () => number = Math.random): MyPet | undefined {
  if (pets.length <= 1) return pets[0];
  return pets[Math.floor(random() * pets.length)];
}

export function selectGameCoverPets(pets: readonly MyPet[], random: () => number = Math.random) {
  const shop = selectGameCoverPet(pets, random);
  const remaining = pets.filter(pet => pet.petId !== shop?.petId);
  return { shop, salon: selectGameCoverPet(remaining, random) ?? shop };
}

const EMPTY_COVERS = { shop: undefined, salon: undefined };

export function useGameCoverPets(playerId: string, load: OwnPetsLoader = api.getMyPets) {
  const [result, setResult] = useState<{ playerId: string; pets: ReturnType<typeof selectGameCoverPets> } | null>(null);
  useEffect(() => {
    let cancelled = false;
    load(playerId).then(
      pets => { if (!cancelled) setResult({ playerId, pets: selectGameCoverPets(pets) }); },
      () => { if (!cancelled) setResult({ playerId, pets: EMPTY_COVERS }); },
    );
    return () => { cancelled = true; };
  }, [playerId, load]);
  // 身份切换当帧就回到默认主角，不能短暂展示上一位同事的宠物。
  return result?.playerId === playerId ? result.pets : EMPTY_COVERS;
}

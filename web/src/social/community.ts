import type { CommunityPet } from '../api/types';

/** 每隔几条动态穿插一张「认识一下」，每页最多几张。 */
export const MEET_EVERY = 3;
export const MEET_MAX = 2;

function hash(text: string) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619) >>> 0;
  return h;
}

/**
 * 挑选「认识一下」的宠物：排除自家与今日主角，优先还没有动态、爪印较少的；
 * 同一档内按日期与玩家打散，同一天同一人看到的是同一批，次日轮换。
 */
export function pickMeetPets(pets: CommunityPet[], viewerId: string, dateKey: string, exclude: string[] = [], count = MEET_MAX): CommunityPet[] {
  return pets
    .filter((pet) => pet.owner?.userId !== viewerId && !exclude.includes(pet.petId))
    .map((pet) => ({ pet, rank: [Number(pet.postCount > 0), Math.min(pet.pawCount, 3), hash(`${dateKey}:${viewerId}:${pet.petId}`)] }))
    .sort((a, b) => a.rank[0] - b.rank[0] || a.rank[1] - b.rank[1] || a.rank[2] - b.rank[2])
    .slice(0, count)
    .map(({ pet }) => pet);
}

/** 第 index 条动态（从 0 起）后面是否插入，返回要插入的第几张；不插入为 null。 */
export function meetSlot(index: number, available: number): number | null {
  if ((index + 1) % MEET_EVERY !== 0) return null;
  const slot = (index + 1) / MEET_EVERY - 1;
  return slot < Math.min(available, MEET_MAX) ? slot : null;
}

/** 「全部毛孩子」横排：今日主角在前，其余按日期打散，展示一屏多一点。 */
export function stripPets(pets: CommunityPet[], dateKey: string, starId: string | null, count = 8): CommunityPet[] {
  const star = pets.find((pet) => pet.petId === starId);
  const rest = pets
    .filter((pet) => pet.petId !== starId)
    .sort((a, b) => hash(`${dateKey}:${a.petId}`) - hash(`${dateKey}:${b.petId}`));
  return [...(star ? [star] : []), ...rest].slice(0, count);
}

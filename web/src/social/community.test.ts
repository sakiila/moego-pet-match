import { describe, expect, it } from 'vitest';
import type { CommunityPet } from '../api/types';
import { meetSlot, pickMeetPets, stripPets } from './community';

const pet = (petId: string, extra: Partial<CommunityPet> = {}): CommunityPet => ({
  petId, name: petId, species: 'cat', owner: { userId: `owner-${petId}`, name: 'Owner' }, pawCount: 0, postCount: 0, ...extra,
});

describe('社区首屏的宠物挑选', () => {
  it('来串门只选其他人家的宠物，并与时间线推荐去重', () => {
    const pets = [pet('mine', { owner: { userId: 'me', name: 'Me' } }), pet('a'), pet('b'), pet('c')];
    const [visitor] = pickMeetPets(pets, 'me', '2026-11-01', [], 1);
    expect(visitor.owner?.userId).not.toBe('me');
    const recommendations = pickMeetPets(pets, 'me', '2026-11-01', [visitor.petId]);
    expect(new Set([visitor, ...recommendations].map((p) => p.petId)).size).toBe(3);
    expect(pickMeetPets([pets[0]], 'me', '2026-11-01', [], 1)).toEqual([]);
    expect(pickMeetPets([], 'me', '2026-11-01', [], 1)).toEqual([]);
  });
  it('排除自家与今日主角，优先没有动态、爪印少的宠物', () => {
    const pets = [
      pet('posted', { postCount: 2 }),
      pet('popular', { pawCount: 9 }),
      pet('quiet'),
      pet('mine', { owner: { userId: 'me', name: 'Me' } }),
      pet('star'),
    ];
    expect(pickMeetPets(pets, 'me', '2026-10-30', ['star']).map((p) => p.petId)).toEqual(['quiet', 'popular']);
  });
  it('同一天同一人结果稳定，换一天会轮换', () => {
    const pets = Array.from({ length: 30 }, (_, i) => pet(`p${i}`));
    const today = pickMeetPets(pets, 'me', '2026-10-30').map((p) => p.petId);
    expect(pickMeetPets(pets, 'me', '2026-10-30').map((p) => p.petId)).toEqual(today);
    const days = ['2026-10-31', '2026-11-01', '2026-11-02'].map((d) => pickMeetPets(pets, 'me', d).map((p) => p.petId).join());
    expect(days.some((d) => d !== today.join())).toBe(true);
  });
  it('每 3 条动态后插入一张，最多两张，不超过可用数量', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => meetSlot(i, 2))).toEqual([null, null, 0, null, null, 1, null, null, null]);
    expect([2, 5].map((i) => meetSlot(i, 1))).toEqual([0, null]);
    expect(meetSlot(2, 0)).toBeNull();
  });
  it('横排把今日主角放在第一个，数量受限', () => {
    const pets = Array.from({ length: 20 }, (_, i) => pet(`p${i}`));
    const strip = stripPets(pets, '2026-10-30', 'p7', 8);
    expect(strip).toHaveLength(8);
    expect(strip[0].petId).toBe('p7');
    expect(new Set(strip.map((p) => p.petId)).size).toBe(8);
  });
});

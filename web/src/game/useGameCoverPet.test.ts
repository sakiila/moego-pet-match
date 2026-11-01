import { describe, expect, it, vi } from 'vitest';
import type { MyPet } from '../api/types';
import { selectGameCoverPet, selectGameCoverPets } from './useGameCoverPet';

const pet = (petId: string): MyPet => ({ petId, name: petId, collected: false, request: null });

describe('游戏展示卡的自家宠物主角', () => {
  it('没有自家宠物时保留默认海报', () => {
    const random = vi.fn();
    expect(selectGameCoverPet([], random)).toBeUndefined();
    expect(random).not.toHaveBeenCalled();
  });
  it('只有一只时直接使用这只宠物', () => {
    const own = pet('only');
    expect(selectGameCoverPet([own])).toBe(own);
  });
  it('随机区间覆盖每只宠物，不排序或改变原数组', () => {
    const pets = [pet('b'), pet('a'), pet('c')];
    expect(selectGameCoverPet(pets, () => 0)).toBe(pets[0]);
    expect(selectGameCoverPet(pets, () => 0.34)).toBe(pets[1]);
    expect(selectGameCoverPet(pets, () => 0.67)).toBe(pets[2]);
    expect(selectGameCoverPet(pets, () => 0.999999)).toBe(pets[2]);
    expect(pets.map(p => p.petId)).toEqual(['b', 'a', 'c']);
  });
  it('重新进入可重新抽取，不缓存固定宠物', () => {
    const pets = [pet('a'), pet('b')];
    const random = vi.fn().mockReturnValueOnce(0.1).mockReturnValueOnce(0.9);
    expect(selectGameCoverPet(pets, random)).toBe(pets[0]);
    expect(selectGameCoverPet(pets, random)).toBe(pets[1]);
    expect(random).toHaveBeenCalledTimes(2);
  });
  it('两张卡分别抽取，多宠家庭不重复且不改变原数组', () => {
    const pets = [pet('a'), pet('b'), pet('c')];
    const random = vi.fn().mockReturnValueOnce(0.1).mockReturnValueOnce(0.9);
    expect(selectGameCoverPets(pets, random)).toEqual({ shop: pets[0], salon: pets[2] });
    expect(random).toHaveBeenCalledTimes(2);
    expect(pets.map(p => p.petId)).toEqual(['a', 'b', 'c']);
    expect(selectGameCoverPets(pets, () => 0)).toEqual({ shop: pets[0], salon: pets[1] });
  });
  it('两只宠物时随机分配，一只时共用，没有时各自兜底', () => {
    const pets = [pet('a'), pet('b')];
    expect(selectGameCoverPets(pets, () => 0.9)).toEqual({ shop: pets[1], salon: pets[0] });
    expect(selectGameCoverPets([pets[0]])).toEqual({ shop: pets[0], salon: pets[0] });
    expect(selectGameCoverPets([])).toEqual({ shop: undefined, salon: undefined });
  });
});

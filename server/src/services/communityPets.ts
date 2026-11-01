import type { CommunityPet } from '../../../web/src/api/types.ts';
import type { Pool } from '../db/pool.ts';

/** 名录物种是自由文本（如「猫（布偶）」「狗（柯基）」），社区只区分猫、狗与其他。 */
export function speciesKind(raw: string | null): CommunityPet['species'] {
  const head = (raw ?? '').replace(/[（(].*$/, '').trim().toLowerCase();
  if (head === '猫' || head === 'cat' || head === 'cats') return 'cat';
  if (head === '狗' || head === 'dog' || head === 'dogs') return 'dog';
  return 'pet';
}

/**
 * 社区宠物名录：全部上架普通宠物、主人与互动人数，不分是否收集。
 * 只对改版开关内的玩家开放；爪印人数沿用爪印簿的名册与非自家过滤，但不再要求留言者已收集。
 */
export async function listCommunityPets(pool: Pool): Promise<CommunityPet[]> {
  const { rows } = await pool.query(
    `SELECT p.pet_id, p.name, p.species, p.owner_user_id, owner.name AS owner_name,
       (SELECT count(*) FROM pet_match.pet_paws w JOIN pet_match.colleagues sender ON sender.user_id = w.player_id
         WHERE w.pet_id = p.pet_id AND w.message IS NOT NULL AND w.player_id IS DISTINCT FROM p.owner_user_id)::int AS paw_count,
       (SELECT count(*) FROM pet_match.social_posts sp JOIN pet_match.colleagues author ON author.user_id = sp.author_id
         WHERE sp.pet_id = p.pet_id AND sp.deleted_at IS NULL AND sp.hidden_at IS NULL AND sp.excluded_at IS NULL)::int AS post_count
     FROM pet_match.pets p
     LEFT JOIN pet_match.colleagues owner ON owner.user_id = p.owner_user_id
     WHERE p.status = 'published'
     ORDER BY p.name, p.pet_id`,
  );
  return rows.map((r) => ({
    petId: r.pet_id,
    name: r.name,
    species: speciesKind(r.species),
    owner: r.owner_user_id && r.owner_name ? { userId: r.owner_user_id, name: r.owner_name } : null,
    pawCount: r.paw_count,
    postCount: r.post_count,
  }));
}

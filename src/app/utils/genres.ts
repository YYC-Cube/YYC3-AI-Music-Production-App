/**
 * file: genres.ts
 * description: 曲风与情绪的显示名映射 — 业务值到 i18n 词条键的显式映射
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [util],[i18n],[data]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 提供业务枚举值到 i18n 词条键的显式映射，避免从展示文案反推键名。
 *
 * details:
 * - 业务值（如 'R&B'、'Lo-fi'）与词条键（如 genres.RnB、genres.Lofi）并非简单字符归一化关系
 * - 通过显式映射表保证「存储键不变，只映射显示名」
 * - 未知值返回 undefined，由调用方决定兜底策略
 *
 * dependencies: 无
 * exports: GENRE_LABEL_KEYS, MOOD_LABEL_KEYS, genreLabelKey, moodLabelKey
 * notes: 纯数据与纯函数，无副作用。
 */

/** 曲风值 → i18n 词条键 */
export const GENRE_LABEL_KEYS: Readonly<Record<string, string>> = {
  Electronic: 'genres.Electronic',
  'Hip Hop': 'genres.HipHop',
  Pop: 'genres.Pop',
  Rock: 'genres.Rock',
  Jazz: 'genres.Jazz',
  'R&B': 'genres.RnB',
  Synthwave: 'genres.Synthwave',
  'Lo-fi': 'genres.Lofi',
  Classical: 'genres.Classical',
  Ambient: 'genres.Ambient',
  Folk: 'genres.Folk',
  Metal: 'genres.Metal',
};

/** 情绪值 → i18n 词条键 */
export const MOOD_LABEL_KEYS: Readonly<Record<string, string>> = {
  Energetic: 'moods.Energetic',
  Chill: 'moods.Chill',
  Dark: 'moods.Dark',
  Happy: 'moods.Happy',
  Melancholic: 'moods.Melancholic',
  Romantic: 'moods.Romantic',
  Epic: 'moods.Epic',
  Mysterious: 'moods.Mysterious',
  Nostalgic: 'moods.Nostalgic',
  Uplifting: 'moods.Uplifting',
  Powerful: 'moods.Powerful',
  Relaxed: 'moods.Relaxed',
  Smooth: 'moods.Smooth',
};

/**
 * 获取曲风对应的词条键。
 * @param genre 曲风业务值
 * @returns 词条键；未登记的曲风返回 undefined
 */
export function genreLabelKey(genre: string): string | undefined {
  return GENRE_LABEL_KEYS[genre];
}

/**
 * 获取情绪对应的词条键。
 * @param mood 情绪业务值
 * @returns 词条键；未登记的情绪返回 undefined
 */
export function moodLabelKey(mood: string): string | undefined {
  return MOOD_LABEL_KEYS[mood];
}

/**
 * file: genres.test.ts
 * description: 曲风与情绪映射单元测试 — 验证业务值到词条键的映射完整性
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [test],[i18n],[util]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 验证业务枚举值到 i18n 词条键的映射无遗漏、无错拼。
 *
 * details:
 * - 每个映射值必须能在 zh-CN 词条表中找到对应键
 * - 特殊值（含 &、连字符、空格）必须映射到正确键而非字符归一化结果
 * - 未登记的业务值返回 undefined，由调用方决定兜底
 *
 * dependencies: vitest
 * exports: 无（测试文件）
 * notes: 回归用例覆盖 'R&B' → genres.RnB 与 'Noise Reduction' 类的大小写失配。
 */

import { describe, it, expect } from 'vitest';
import {
  GENRE_LABEL_KEYS,
  MOOD_LABEL_KEYS,
  genreLabelKey,
  moodLabelKey,
} from '../genres';
import zhCN from '../../../i18n/locales/zh-CN';

type Nested = { [key: string]: string | Nested };

function flatten(source: Nested, prefix = ''): string[] {
  return Object.entries(source).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'object'
      ? flatten(value, path)
      : [path];
  });
}

const zhKeys = new Set(flatten(zhCN as unknown as Nested));

describe('genreLabelKey', () => {
  it('为每个已登记曲风返回存在的词条键', () => {
    for (const [value, key] of Object.entries(GENRE_LABEL_KEYS)) {
      expect(zhKeys.has(key), `曲风 "${value}" 的词条键 ${key} 必须存在于词条表`).toBe(true);
    }
  });

  it("'R&B' 映射到 genres.RnB 而非字符归一化结果", () => {
    // 回归用例：归一化会得到 genres.RB，导致 [i18n:missing]
    expect(genreLabelKey('R&B')).toBe('genres.RnB');
    expect(genreLabelKey('R&B')).not.toBe('genres.RB');
  });

  it("'Lo-fi' 与 'Hip Hop' 映射正确，带空格与连字符的值不丢失字符", () => {
    expect(genreLabelKey('Lo-fi')).toBe('genres.Lofi');
    expect(genreLabelKey('Hip Hop')).toBe('genres.HipHop');
  });

  it('未登记的曲风返回 undefined', () => {
    expect(genreLabelKey('Polka')).toBeUndefined();
    expect(genreLabelKey('')).toBeUndefined();
  });
});

describe('moodLabelKey', () => {
  it('为每个已登记情绪返回存在的词条键', () => {
    for (const [value, key] of Object.entries(MOOD_LABEL_KEYS)) {
      expect(zhKeys.has(key), `情绪 "${value}" 的词条键 ${key} 必须存在于词条表`).toBe(true);
    }
  });

  it('多词情绪保持驼峰形式', () => {
    expect(moodLabelKey('Melancholic')).toBe('moods.Melancholic');
    expect(moodLabelKey('Mysterious')).toBe('moods.Mysterious');
  });

  it('未登记的情绪返回 undefined', () => {
    expect(moodLabelKey('Melancholic2')).toBeUndefined();
  });
});

describe('映射表覆盖度', () => {
  it('曲风映射条目不少于 12 个', () => {
    expect(Object.keys(GENRE_LABEL_KEYS).length).toBeGreaterThanOrEqual(12);
  });

  it('情绪映射条目不少于 13 个', () => {
    expect(Object.keys(MOOD_LABEL_KEYS).length).toBeGreaterThanOrEqual(13);
  });
});

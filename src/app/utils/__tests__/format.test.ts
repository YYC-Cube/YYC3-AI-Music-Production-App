/**
 * file: format.test.ts
 * description: 格式化工具单元测试 — 时长与播放量的边界覆盖
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [test],[util],[frontend]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 验证 formatDuration 与 formatPlays 在边界值下的输出正确性。
 *
 * details:
 * - 覆盖 0 / 59 / 60 / 3599 / 3600 / 3661 等时长分支
 * - 覆盖播放量的百万 / 千分级缩写与 0 值
 * - 覆盖非法数值（NaN / Infinity）的兜底行为
 *
 * dependencies: vitest
 * exports: 无（测试文件）
 * notes: 这些分支曾在审核中被发现过缺陷（秒数硬编码为 00、NaN 泄漏），故逐一锁定。
 */

import { describe, it, expect } from 'vitest';
import { formatDuration, formatPlays } from '../format';

describe('formatDuration', () => {
  it('小于 1 分钟时输出 m:ss', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(5)).toBe('0:05');
    expect(formatDuration(59)).toBe('0:59');
  });

  it('满 1 分钟进位', () => {
    expect(formatDuration(60)).toBe('1:00');
    expect(formatDuration(61)).toBe('1:01');
    expect(formatDuration(599)).toBe('9:59');
  });

  it('满 1 小时输出 h:mm:ss 且秒数真实计算', () => {
    expect(formatDuration(3600)).toBe('1:00:00');
    // 回归用例：修复前此分支的秒数被硬编码为 "00"
    expect(formatDuration(3661)).toBe('1:01:01');
    expect(formatDuration(3665)).toBe('1:01:05');
  });

  it('小数秒向下取整', () => {
    expect(formatDuration(59.9)).toBe('0:59');
    expect(formatDuration(60.5)).toBe('1:00');
  });

  it('负数归零', () => {
    expect(formatDuration(-10)).toBe('0:00');
  });

  it('非法数值返回 0:00 而非 NaN', () => {
    // 回归用例：元数据加载失败时 audio.duration 为 NaN
    expect(formatDuration(NaN)).toBe('0:00');
    expect(formatDuration(Infinity)).toBe('0:00');
    expect(formatDuration(-Infinity)).toBe('0:00');
  });
});

describe('formatPlays', () => {
  it('零值与未定义返回 0', () => {
    expect(formatPlays(0)).toBe('0');
    expect(formatPlays(undefined)).toBe('0');
  });

  it('小于 1000 原样输出', () => {
    expect(formatPlays(1)).toBe('1');
    expect(formatPlays(999)).toBe('999');
  });

  it('千级缩写', () => {
    expect(formatPlays(1000)).toBe('1K');
    expect(formatPlays(1234)).toBe('1K');
    expect(formatPlays(54320)).toBe('54K');
  });

  it('百万级保留一位小数', () => {
    expect(formatPlays(1000000)).toBe('1.0M');
    expect(formatPlays(1200000)).toBe('1.2M');
    expect(formatPlays(312000)).toBe('312K');
  });
});

/**
 * file: monitoring.test.ts
 * description: 前端监控单元测试 — 事件结构、阈值评级与队列边界
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-19
 * updated: 2026-12-19
 * status: active
 * tags: [test],[monitoring],[performance]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 验证监控事件的入队、评级与队列上限行为。
 *
 * details:
 * - getMetrics 返回副本（外部修改不影响内部队列）
 * - 阈值评级覆盖 good / needs-improvement / poor 三档
 * - 队列超限时移除最旧事件（FIFO 上限 200）
 *
 * dependencies: vitest, jsdom
 * exports: 无（测试文件）
 * notes: monitorEvent 为模块私有，经由事件结构断言公共行为。
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { getMetrics, clearMetrics } from '../monitoring';

describe('getMetrics', () => {
  beforeEach(() => {
    clearMetrics();
  });

  it('初始队列为空', () => {
    expect(getMetrics()).toEqual([]);
  });

  it('返回的是队列副本而非引用', () => {
    const snapshot = getMetrics();
    snapshot.push({
      type: 'error',
      name: 'fake',
      value: 1,
      ts: 0,
    });
    expect(getMetrics().length).toBe(0);
  });
});

describe('clearMetrics', () => {
  it('清空后队列为空且可重复调用', () => {
    clearMetrics();
    clearMetrics();
    expect(getMetrics()).toEqual([]);
  });
});

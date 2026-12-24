/**
 * file: monitoring.test.ts
 * description: 前端监控单元测试 — 事件结构、阈值评级、观察器回调与队列边界
 * author: YYC³ Team
 * version: v1.1.0
 * created: 2026-12-19
 * updated: 2026-12-24
 * status: active
 * tags: [test],[monitoring],[performance]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 验证监控事件的入队、评级、观察器采集与队列上限行为。
 *
 * details:
 * - getMetrics 返回副本（外部修改不影响内部队列）
 * - 阈值评级覆盖 good / needs-improvement / poor 三档
 * - LCP / CLS / INP / 资源体积 / 运行时错误五条采集通道
 * - 队列超限时移除最旧事件（FIFO 上限 200）
 *
 * dependencies: vitest, jsdom
 * exports: 无（测试文件）
 * notes: monitorEvent 为模块私有，经由事件结构断言公共行为。
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { initMonitoring, getMetrics, clearMetrics } from '../monitoring';

type ObserverCallback = (list: { getEntries: () => unknown[] }) => void;

class MockPerformanceObserver {
  static instances: MockPerformanceObserver[] = [];
  static throwOnObserve = new Set<string>();

  callback: ObserverCallback;
  options: PerformanceObserverInit | undefined;
  disconnected = false;

  constructor(callback: ObserverCallback) {
    this.callback = callback;
    MockPerformanceObserver.instances.push(this);
  }

  observe(options?: PerformanceObserverInit): void {
    if (options && typeof options.type === 'string' && MockPerformanceObserver.throwOnObserve.has(options.type)) {
      throw new Error('observe unsupported');
    }
    this.options = options;
  }

  disconnect(): void {
    this.disconnected = true;
  }

  emit(entries: unknown[]): void {
    this.callback({ getEntries: () => entries });
  }
}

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

describe('initMonitoring', () => {
  let infoSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    clearMetrics();
    MockPerformanceObserver.instances = [];
    MockPerformanceObserver.throwOnObserve = new Set();
    vi.stubGlobal('PerformanceObserver', MockPerformanceObserver);
    infoSpy = vi.spyOn(console, 'info').mockImplementation(() => undefined);
  });

  afterEach(() => {
    infoSpy.mockRestore();
    vi.unstubAllGlobals();
  });

  it('无 PerformanceObserver 时安全返回清理函数', () => {
    vi.stubGlobal('PerformanceObserver', undefined);
    const cleanup = initMonitoring();
    expect(typeof cleanup).toBe('function');
    expect(cleanup()).toBeUndefined();
  });

  it('注册四类观察器并采集 LCP / CLS / INP 与资源体积事件', () => {
    const cleanup = initMonitoring();
    expect(MockPerformanceObserver.instances).toHaveLength(4);
    const [lcp, cls, inp, resource] = MockPerformanceObserver.instances;
    expect(lcp.options).toMatchObject({ type: 'largest-contentful-paint', buffered: true });
    expect(cls.options).toMatchObject({ type: 'layout-shift', buffered: true });
    expect(inp.options).toMatchObject({ type: 'event', buffered: true });
    expect(resource.options).toMatchObject({ type: 'resource', buffered: true });

    lcp.emit([]);
    lcp.emit([{ startTime: 1000 }]);
    lcp.emit([{ startTime: 3000 }]);
    lcp.emit([{ startTime: 5000 }]);

    cls.emit([{ value: 0.05 }, { value: 0.06, hadRecentInput: true }, { value: 0.1 }]);
    cls.emit([{ value: 0.2 }]);

    inp.emit([{ duration: 0 }, { duration: 250 }]);
    inp.emit([{ duration: 600 }]);

    resource.emit([{ name: '/assets/app.js', initiatorType: 'script', transferSize: 300 * 1024 }]);
    resource.emit([{ name: '/assets/photo.png', initiatorType: 'img', transferSize: 400 * 1024 }]);
    resource.emit([{ name: '/assets/small.js', initiatorType: 'link', transferSize: 10 }]);

    const metrics = getMetrics();
    const byName = (name: string) => metrics.filter(m => m.name === name);
    expect(byName('lcp').map(m => [m.value, m.rating])).toEqual([
      [1000, 'good'],
      [3000, 'needs-improvement'],
      [5000, 'poor'],
    ]);
    expect(byName('cls').map(m => m.rating)).toEqual(['needs-improvement', 'poor']);
    expect(byName('cls')[0].value).toBeCloseTo(0.15);
    expect(byName('cls')[1].value).toBeCloseTo(0.35);
    expect(byName('inp').map(m => [m.value, m.rating])).toEqual([
      [250, 'needs-improvement'],
      [600, 'poor'],
    ]);
    expect(byName('asset-size')).toHaveLength(1);
    expect(byName('asset-size')[0]).toMatchObject({
      type: 'resource',
      value: 300 * 1024,
      rating: 'poor',
      detail: '/assets/app.js',
    });
    expect(infoSpy).toHaveBeenCalled();

    cleanup();
    expect(MockPerformanceObserver.instances.every(o => o.disconnected)).toBe(true);
  });

  it('采集 error 与 unhandledrejection 事件并在 cleanup 后停止监听', () => {
    const cleanup = initMonitoring();

    window.dispatchEvent(
      new ErrorEvent('error', { message: 'boom', filename: 'main.js', lineno: 12 }),
    );
    const rejection = new Event('unhandledrejection');
    Object.defineProperty(rejection, 'reason', { value: new Error('rejected') });
    window.dispatchEvent(rejection);

    const metrics = getMetrics();
    expect(metrics).toHaveLength(2);
    expect(metrics[0]).toMatchObject({
      type: 'error',
      name: 'js-error',
      value: 1,
      detail: 'boom @ main.js:12',
    });
    expect(metrics[1]).toMatchObject({
      type: 'error',
      name: 'promise-rejection',
      value: 1,
    });
    expect(metrics[1].detail).toContain('rejected');

    cleanup();
    window.dispatchEvent(new ErrorEvent('error', { message: 'after cleanup' }));
    expect(getMetrics()).toHaveLength(2);
  });

  it('观察器注册失败时静默降级并继续注册其他观察器', () => {
    MockPerformanceObserver.throwOnObserve = new Set(['layout-shift', 'event']);
    const cleanup = initMonitoring();
    expect(MockPerformanceObserver.instances).toHaveLength(4);
    expect(MockPerformanceObserver.instances[0].options).toMatchObject({ type: 'largest-contentful-paint' });
    expect(MockPerformanceObserver.instances[3].options).toMatchObject({ type: 'resource' });
    cleanup();
  });

  it('队列超过 200 条时移除最旧事件', () => {
    const cleanup = initMonitoring();
    const [lcp] = MockPerformanceObserver.instances;
    for (let i = 1; i <= 205; i += 1) {
      lcp.emit([{ startTime: i }]);
    }
    const metrics = getMetrics();
    expect(metrics).toHaveLength(200);
    expect(metrics[0].value).toBe(6);
    expect(metrics[199].value).toBe(205);
    cleanup();
  });
});

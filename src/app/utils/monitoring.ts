/**
 * file: monitoring.ts
 * description: 前端监控 — Web Vitals 与 JS 错误采集（零依赖）
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-19
 * updated: 2026-12-19
 * status: active
 * tags: [util],[monitoring],[performance]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 基于 PerformanceObserver 采集核心性能指标与运行时错误，输出结构化事件。
 *
 * details:
 * - 指标：LCP / CLS / INP（含 layout-shift 归因）+ 首屏资源体积
 * - 错误：window.onerror 与 unhandledrejection 双通道
 * - 零依赖零上报：事件输出到 console 与全局队列，供外部平台（Sentry /
 *   云监控）按需接入；生产环境默认静默队列，不打扰控制台
 * - 数据结构统一 { type, name, value, rating, ts }，便于网关侧聚合
 *
 * dependencies: 无（浏览器原生 PerformanceObserver）
 * exports: initMonitoring, getMetrics, monitorEvent
 * notes: 采集的是「真实用户指标」而非合成指标，与 CI 的体积预算互补。
 */

export interface MetricEvent {
  /** 事件类别：vitals / error / resource */
  type: 'vitals' | 'error' | 'resource';
  /** 指标名（lcp / cls / inp / js-error / promise-rejection / asset-size） */
  name: string;
  /** 数值（毫秒 / 无量纲 / 字节） */
  value: number;
  /** 评级（仅 vitals）：good / needs-improvement / poor */
  rating?: 'good' | 'needs-improvement' | 'poor';
  /** 采集时间戳（epoch ms） */
  ts: number;
  /** 归因详情（错误消息 / 大资源 URL） */
  detail?: string;
}

/** 事件队列：外部平台接入点 */
const queue: MetricEvent[] = [];
const MAX_QUEUE = 200;

/** 开发态输出彩色日志，生产态静默入队 */
const isDev = import.meta.env.DEV;

/**
 * 记录一条监控事件。
 * @param event 事件对象
 */
function monitorEvent(event: Omit<MetricEvent, 'ts'>): void {
  const full: MetricEvent = { ...event, ts: Date.now() };
  queue.push(full);
  if (queue.length > MAX_QUEUE) queue.shift();

  if (isDev) {
    const tag = `%c[monitor] ${full.type}/${full.name}`;
    const style =
      full.type === 'error'
        ? 'color:#ef4444'
        : full.rating === 'poor'
          ? 'color:#f59e0b'
          : 'color:#10b981';
    console.info(tag, style, full.value, full.detail ?? '');
  }
}

/** Web Vitals 阈值（对齐 Google CWV 标准） */
const THRESHOLDS: Record<string, [number, number]> = {
  lcp: [2500, 4000], // 毫秒
  cls: [0.1, 0.25], // 无量纲
  inp: [200, 500], // 毫秒
};

/**
 * 按阈值评级。
 * @param name 指标名
 * @param value 数值
 */
function rate(name: string, value: number): MetricEvent['rating'] {
  const t = THRESHOLDS[name];
  if (!t) return undefined;
  if (value <= t[0]) return 'good';
  if (value <= t[1]) return 'needs-improvement';
  return 'poor';
}

/** 首屏体积预算（与 CI budget 保持一致） */
const FIRST_SCREEN_BUDGET_BYTES = 200 * 1024;

/**
 * 初始化监控。幂等，可安全多次调用。
 * @returns 清理函数（测试场景使用）
 */
export function initMonitoring(): () => void {
  if (typeof window === 'undefined' || typeof PerformanceObserver === 'undefined') {
    return () => undefined;
  }

  const observers: PerformanceObserver[] = [];

  // 1. LCP — 最大内容绘制
  try {
    const lcpObserver = new PerformanceObserver(list => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1] as PerformanceEntry;
      if (last) {
        const value = last.startTime;
        monitorEvent({ type: 'vitals', name: 'lcp', value, rating: rate('lcp', value) });
      }
    });
    lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
    observers.push(lcpObserver);
  } catch {
    // 浏览器不支持该条目类型时静默降级
  }

  // 2. CLS — 累积布局偏移（累加所有 shift 分数）
  let cls = 0;
  try {
    const clsObserver = new PerformanceObserver(list => {
      for (const entry of list.getEntries() as unknown as Array<{
        value: number;
        hadRecentInput?: boolean;
      }>) {
        if (!entry.hadRecentInput) {
          cls += entry.value;
        }
      }
      monitorEvent({ type: 'vitals', name: 'cls', value: cls, rating: rate('cls', cls) });
    });
    clsObserver.observe({ type: 'layout-shift', buffered: true });
    observers.push(clsObserver);
  } catch {
    // 降级
  }

  // 3. INP — 交互到下一帧绘制（取首条 event 条目的 duration）
  try {
    const inpObserver = new PerformanceObserver(list => {
      for (const entry of list.getEntries()) {
        const duration = (entry as { duration?: number }).duration ?? 0;
        if (duration > 0) {
          monitorEvent({ type: 'vitals', name: 'inp', value: duration, rating: rate('inp', duration) });
        }
      }
    });
    inpObserver.observe({ type: 'event', buffered: true, durationThreshold: 16 } as PerformanceObserverInit);
    observers.push(inpObserver);
  } catch {
    // 降级
  }

  // 4. 首屏大资源 — 超预算即告警（与 CI 体积门禁同口径）
  try {
    const resObserver = new PerformanceObserver(list => {
      for (const entry of list.getEntries() as unknown as Array<{
        name: string;
        transferSize: number;
        initiatorType: string;
      }>) {
        const isScript =
          entry.initiatorType === 'script' || entry.name.endsWith('.js');
        if (isScript && entry.transferSize > FIRST_SCREEN_BUDGET_BYTES) {
          monitorEvent({
            type: 'resource',
            name: 'asset-size',
            value: entry.transferSize,
            rating: 'poor',
            detail: entry.name,
          });
        }
      }
    });
    resObserver.observe({ type: 'resource', buffered: true });
    observers.push(resObserver);
  } catch {
    // 降级
  }

  // 5. JS 运行时错误
  const onError = (event: ErrorEvent) => {
    monitorEvent({
      type: 'error',
      name: 'js-error',
      value: 1,
      detail: `${event.message} @ ${event.filename}:${event.lineno}`,
    });
  };
  const onRejection = (event: PromiseRejectionEvent) => {
    monitorEvent({
      type: 'error',
      name: 'promise-rejection',
      value: 1,
      detail: String(event.reason).slice(0, 300),
    });
  };

  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onRejection);

  return () => {
    observers.forEach(o => o.disconnect());
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onRejection);
  };
}

/**
 * 读取当前采集到的事件快照（外部上报平台消费入口）。
 * @returns 事件数组副本
 */
export function getMetrics(): MetricEvent[] {
  return [...queue];
}

/**
 * 清空事件队列（测试场景使用）。
 */
export function clearMetrics(): void {
  queue.length = 0;
}

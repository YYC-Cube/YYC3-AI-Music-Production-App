/**
 * file: format.ts
 * description: 共享格式化工具 — 时长与播放量展示
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [util],[frontend],[i18n]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 集中实现时长、播放量等展示格式化，避免多页面重复且实现不一致。
 *
 * details:
 * - formatDuration 统一使用 Math.floor 处理秒，避免出现小数秒
 * - formatPlays 按百万 / 千分级缩写
 *
 * dependencies: 无
 * exports: formatDuration, formatPlays
 * notes: 纯函数，无副作用，可在渲染期安全调用。
 */

/**
 * 将秒数格式化为 mm:ss 或 h:mm:ss。
 * @param seconds 秒数
 * @returns 格式化后的时长字符串
 */
export function formatDuration(seconds: number): string {
  // 防御非法数值：元数据加载失败时 audio.duration 可能为 NaN
  if (!Number.isFinite(seconds)) return '0:00';

  const total = Math.max(0, Math.floor(seconds));

  if (total >= 3600) {
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * 将播放量格式化为缩写形式（1.2M / 3.4K）。
 * @param count 播放量
 * @returns 缩写后的播放量字符串
 */
export function formatPlays(count?: number): string {
  if (!count) return '0';
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
  if (count >= 1000) return `${(count / 1000).toFixed(0)}K`;
  return String(count);
}

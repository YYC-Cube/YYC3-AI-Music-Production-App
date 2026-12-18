/**
 * file: WaveformVisualizer.tsx
 * description: 波形可视化 — Canvas 绘制的进度条波形与迷你波形条
 * author: YYC³ Team
 * version: v1.1.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [component],[react],[canvas],[audio]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 基于 Canvas 绘制音频波形，支持 bars / wave / dots 三种样式与播放进度着色。
 *
 * details:
 * - progress 通过 ref 同步，避免每秒重置 Canvas 尺寸与动画循环
 * - 高度种子由确定性公式生成，渲染期不使用 Math.random
 * - 支持 devicePixelRatio，保证高分屏清晰
 *
 * dependencies: react
 * exports: WaveformVisualizer, MiniWaveform
 * notes: Canvas 尺寸变化时需要重建绘图上下文，依赖数组中不含 progress。
 */

import { useEffect, useRef } from 'react';
import { useI18n } from '../context/I18nContext';

interface WaveformVisualizerProps {
  isPlaying: boolean;
  progress?: number; // 0-100
  color?: string;
  height?: number;
  bars?: number;
  style?: 'bars' | 'wave' | 'dots';
}

export function WaveformVisualizer({
  isPlaying,
  progress = 0,
  color = '#8b5cf6',
  height = 48,
  bars = 60,
  style = 'bars',
}: WaveformVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const timeRef = useRef(0);
  const { t } = useI18n();
  /** 进度通过 ref 传递，避免每秒重建 Canvas 与动画循环 */
  const progressRef = useRef(progress);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    if (w <= 0 || h <= 0) return;

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    const barWidth = Math.max(1, (w - bars * 2) / bars);

    // 确定性高度种子，避免每次渲染跳变
    const seed = Array.from({ length: bars }, (_, i) => {
      const base =
        Math.sin(i * 0.5) * 0.4 +
        Math.sin(i * 0.13) * 0.3 +
        Math.sin(i * 1.1) * 0.3;
      return Math.abs(base) * 0.7 + 0.15;
    });

    function draw(t: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);

      const currentProgress = progressRef.current;
      const progressX = (currentProgress / 100) * w;

      for (let i = 0; i < bars; i++) {
        const x = i * (barWidth + 2);
        const anim = isPlaying ? Math.sin(t * 0.003 + i * 0.4) * 0.25 : 0;
        const bh = Math.max(3, (seed[i] + anim) * h);
        const y = (h - bh) / 2;

        const isPast = x < progressX;
        const alpha = isPast ? 1 : 0.35;

        if (style === 'bars') {
          ctx.fillStyle = isPast ? color : `${color}59`;
          const radius = Math.min(barWidth / 2, 3);
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, bh, radius);
          ctx.fill();
        } else if (style === 'wave') {
          ctx.strokeStyle = isPast ? color : `${color}59`;
          ctx.lineWidth = 2;
          if (i === 0) ctx.beginPath();
          const cy = h / 2 + (seed[i] + anim) * (h / 2 - 4) * (i % 2 === 0 ? 1 : -1);
          if (i === 0) ctx.moveTo(x, cy);
          else ctx.lineTo(x + barWidth / 2, cy);
        } else {
          ctx.fillStyle = isPast ? color : `${color}59`;
          const r = Math.max(2, seed[i] * (barWidth * 0.8));
          ctx.beginPath();
          ctx.arc(x + barWidth / 2, h / 2, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (style === 'wave') ctx.stroke();

      // Progress line
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(progressX, 0);
      ctx.lineTo(progressX, h);
      ctx.stroke();
    }

    function animate(t: number) {
      timeRef.current = t;
      draw(t);
      if (isPlaying) {
        animRef.current = requestAnimationFrame(animate);
      }
    }

    if (isPlaying) {
      animRef.current = requestAnimationFrame(animate);
    } else {
      draw(timeRef.current);
    }

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isPlaying, color, height, bars, style]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: `${height}px` }}
      className="cursor-pointer"
      role="img"
      aria-label={t('player.waveform')}
    />
  );
}

/**
 * 迷你波形条（用于卡片内嵌）。
 * 高度由确定性公式生成，播放时交由 CSS 动画处理，避免渲染期随机抖动。
 */
export function MiniWaveform({ isPlaying }: { isPlaying: boolean }) {
  return (
    <div className="flex items-center gap-[2px] h-5" aria-hidden="true">
      {Array.from({ length: 12 }).map((_, i) => {
        const base = 4 + Math.abs(Math.sin(i * 0.7)) * 12;
        return (
          <div
            key={i}
            className="rounded-full"
            style={{
              width: '2px',
              backgroundColor: '#a78bfa',
              height: `${base}px`,
              animation: isPlaying
                ? `waveBar 0.6s ease-in-out ${i * 0.05}s infinite alternate`
                : 'none',
            }}
          />
        );
      })}
    </div>
  );
}

import { useEffect, useRef } from 'react';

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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    const barWidth = (w - bars * 2) / bars;
    const progressX = (progress / 100) * w;

    // Pre-generate heights
    const seed = Array.from({ length: bars }, (_, i) => {
      const base = Math.sin(i * 0.5) * 0.4 + Math.sin(i * 0.13) * 0.3 + Math.sin(i * 1.1) * 0.3;
      return Math.abs(base) * 0.7 + 0.15;
    });

    function draw(t: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);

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
  }, [isPlaying, progress, color, height, bars, style]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: `${height}px` }}
      className="cursor-pointer"
    />
  );
}

// Mini waveform for cards
export function MiniWaveform({ isPlaying }: { isPlaying: boolean }) {
  return (
    <div className="flex items-center gap-[2px] h-5">
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          className="rounded-full"
          style={{
            width: '2px',
            backgroundColor: '#a78bfa',
            height: isPlaying ? `${Math.random() * 14 + 4}px` : '4px',
            animation: isPlaying ? `waveBar 0.6s ease-in-out ${i * 0.05}s infinite alternate` : 'none',
          }}
        />
      ))}
    </div>
  );
}

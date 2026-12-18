/**
 * file: VoiceStudio.tsx
 * description: 人声工作室 — 录音、音频上传与 AI 人声增强
 * author: YYC³ Team
 * version: v1.1.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [page],[react],[i18n],[audio]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 提供浏览器端录音、音频文件上传与 AI 人声增强选项配置。
 *
 * details:
 * - 录音时长通过 ref 读取最新值，修复闭包捕获导致时长恒为 0 的问题
 * - ObjectURL 在删除与卸载时释放，避免内存泄漏
 * - MediaStream 在卸载时停止轨道，确保麦克风指示灯熄灭
 * - 暂停/恢复前先清理旧定时器，避免计时速率翻倍
 *
 * dependencies: react, lucide-react, motion/react, react-router, ../context/I18nContext, ../utils/format
 * exports: default VoiceStudio
 * notes: 录音使用 MediaRecorder API，需 HTTPS 或 localhost 环境。
 */

import { useEffect, useRef, useState } from 'react';
import {
  Mic, Square, Play, Pause, Upload, Trash2, Download,
  ArrowRight, Check, AlertCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router';
import { useI18n } from '../context/I18nContext';
import { formatDuration } from '../utils/format';

interface Recording {
  id: string;
  name: string;
  duration: number;
  blob?: Blob;
  url: string;
  createdAt: string;
  type: 'recorded' | 'uploaded';
}

/**
 * AI 人声增强选项。
 * label 仅作为状态键（与 enhancements state 对应），
 * nameKey / descKey 显式指向词条表 —— 不从展示文案反推词条键，
 * 否则大小写与符号归一化差异会导致 [i18n:missing]。
 */
const ENHANCEMENTS = [
  { label: 'Noise Reduction', nameKey: 'voice.noiseReduction', descKey: 'voice.noiseReductionDesc' },
  { label: 'Voice Clarity', nameKey: 'voice.voiceClarity', descKey: 'voice.voiceClarityDesc' },
  { label: 'Pitch Correction', nameKey: 'voice.pitchCorrection', descKey: 'voice.pitchCorrectionDesc' },
  { label: 'Voice Cloning', nameKey: 'voice.voiceCloning', descKey: 'voice.voiceCloningDesc' },
] as const;

export default function VoiceStudio() {
  const { t } = useI18n();
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [micError, setMicError] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [enhancements, setEnhancements] = useState<Record<string, boolean>>({
    'Noise Reduction': true,
    'Voice Clarity': false,
    'Pitch Correction': false,
    'Voice Cloning': false,
  });

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  /** 录音时长的最新值，供 onstop 回调读取，避免闭包捕获过期值 */
  const recordingTimeRef = useRef(0);
  /** 录音序号自增计数器 */
  const recordingIndexRef = useRef(1);
  /** 已创建的对象 URL 集合，卸载时统一回收 */
  const objectUrlsRef = useRef<Set<string>>(new Set());
  /** 卸载标志：阻止卸载后的异步回调继续创建资源或更新状态 */
  const isUnmountedRef = useRef(false);
  const navigate = useNavigate();

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startTimer = () => {
    clearTimer();
    timerRef.current = setInterval(() => {
      recordingTimeRef.current += 1;
      setRecordingTime(recordingTimeRef.current);
    }, 1000);
  };

  // 卸载时释放麦克风、音频、对象 URL 与定时器
  useEffect(() => {
    // 捕获 Set 引用：ref.current 的 Set 实例本身不会被重赋值，仅做增删
    const objectUrls = objectUrlsRef.current;

    return () => {
      // 先置卸载标志，阻止 stop() 触发的 onstop 继续创建资源
      isUnmountedRef.current = true;

      clearTimer();
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
      // 直接回收已登记的对象 URL，不依赖 state updater 在卸载后仍被调用
      objectUrls.forEach(url => URL.revokeObjectURL(url));
      objectUrls.clear();
    };
  }, []);

  // 波形动画
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const cssW = canvas.offsetWidth;
    const cssH = canvas.offsetHeight;
    if (cssW <= 0 || cssH <= 0) return;

    canvas.width = cssW * dpr;
    canvas.height = cssH * dpr;
    ctx.scale(dpr, dpr);

    const w = cssW;
    const h = cssH;

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);

      const bars = 60;
      const bw = Math.max(1, (w - bars * 2) / bars);

      for (let i = 0; i < bars; i++) {
        const bh = isRecording && !isPaused
          ? Math.abs(
              Math.sin(Date.now() * 0.003 + i * 0.4) * 0.5 +
              Math.sin(Date.now() * 0.007 + i * 0.8) * 0.3,
            ) * (h * 0.8)
          : Math.abs(Math.sin(i * 0.5) * 0.4 + Math.sin(i * 0.13) * 0.3) * h * 0.5;

        const x = i * (bw + 2);
        const y = (h - Math.max(isRecording ? 3 : 2, bh)) / 2;
        ctx.fillStyle = isRecording && !isPaused
          ? `rgba(139, 92, 246, ${0.5 + ((i * 37) % 50) / 100})`
          : 'rgba(139, 92, 246, 0.15)';
        ctx.beginPath();
        ctx.roundRect(x, y, bw, Math.max(isRecording ? 3 : 2, bh), 2);
        ctx.fill();
      }

      animFrameRef.current = requestAnimationFrame(draw);
    }

    animFrameRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [isRecording, isPaused]);

  const startRecording = async () => {
    setMicError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      chunksRef.current = [];

      mr.ondataavailable = e => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mr.onstop = () => {
        // 组件已卸载时不再创建对象 URL 与更新状态（否则会泄漏无法回收的 Blob URL）
        if (isUnmountedRef.current) {
          chunksRef.current = [];
          return;
        }

        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        chunksRef.current = [];
        const url = URL.createObjectURL(blob);
        objectUrlsRef.current.add(url);

        const rec: Recording = {
          id: `rec-${crypto.randomUUID()}`,
          name: t('voice.recordingName', { index: recordingIndexRef.current++ }),
          // 读取 ref 中的最新时长，避免闭包捕获旧值
          duration: recordingTimeRef.current,
          blob,
          url,
          createdAt: new Date().toISOString(),
          type: 'recorded',
        };
        setRecordings(prev => [rec, ...prev]);
        stream.getTracks().forEach(track => track.stop());
        streamRef.current = null;
        recordingTimeRef.current = 0;
      };

      mr.start(100);
      setIsRecording(true);
      setIsPaused(false);
      recordingTimeRef.current = 0;
      setRecordingTime(0);
      startTimer();
    } catch {
      setMicError(t('voice.micDenied'));
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      // 先停止计时，避免 onstop 读取时长时又走了一拍
      clearTimer();
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
    }
  };

  const pauseRecording = () => {
    if (!mediaRecorderRef.current) return;
    if (isPaused) {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      startTimer();
    } else {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      clearTimer();
    }
  };

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('audio/')) return;

      const url = URL.createObjectURL(file);
      objectUrlsRef.current.add(url);

      const audio = new Audio(url);

      // 元数据加载失败时同样需要回收对象 URL，否则会泄漏
      const cleanupAudio = () => {
        audio.onloadedmetadata = null;
        audio.onerror = null;
        audio.removeAttribute('src');
        audio.load();
      };

      audio.onloadedmetadata = () => {
        const duration = Number.isFinite(audio.duration)
          ? Math.floor(audio.duration)
          : 0;

        if (!isUnmountedRef.current) {
          const rec: Recording = {
            id: `up-${crypto.randomUUID()}`,
            name: file.name.replace(/\.[^.]+$/, ''),
            duration,
            url,
            createdAt: new Date().toISOString(),
            type: 'uploaded',
          };
          setRecordings(prev => [rec, ...prev]);
        }

        cleanupAudio();
      };

      audio.onerror = () => {
        // 无法解码的文件：回收对象 URL，不加入列表
        URL.revokeObjectURL(url);
        objectUrlsRef.current.delete(url);
        cleanupAudio();
      };
    });
  };

  const playRecording = (rec: Recording) => {
    if (playingId === rec.id) {
      audioRef.current?.pause();
      audioRef.current = null;
      setPlayingId(null);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }

    const a = new Audio(rec.url);
    audioRef.current = a;
    void a.play();
    setPlayingId(rec.id);
    a.onended = () => setPlayingId(null);
  };

  const deleteRecording = (id: string) => {
    if (playingId === id && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    setRecordings(prev => {
      const target = prev.find(r => r.id === id);
      if (target) {
        URL.revokeObjectURL(target.url);
        objectUrlsRef.current.delete(target.url);
      }
      return prev.filter(r => r.id !== id);
    });
    if (selectedId === id) setSelectedId(null);
    if (playingId === id) setPlayingId(null);
  };

  return (
    <div className="min-h-full px-8 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-600 to-rose-600 flex items-center justify-center">
            <Mic className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <h1 className="text-2xl text-white" style={{ fontWeight: 700 }}>{t('voice.title')}</h1>
        </div>
        <p className="text-gray-500 text-sm ml-12">{t('voice.subtitle')}</p>
      </motion.div>

      <div className="grid grid-cols-5 gap-6">
        {/* Recorder */}
        <div className="col-span-3 space-y-5">
          {/* Main recorder */}
          <motion.div
            className="bg-[#111120] rounded-3xl border border-white/5 p-8 text-center"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            {/* Waveform canvas */}
            <div className="mb-6 h-24 relative">
              <canvas ref={canvasRef} className="w-full h-full" aria-hidden="true" />
              {isRecording && (
                <div className="absolute top-2 right-2 flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-xs text-red-400">{t('voice.rec')}</span>
                </div>
              )}
            </div>

            {/* Timer */}
            <motion.div
              className="text-5xl text-white mb-2 tabular-nums"
              style={{ fontWeight: 200, fontFamily: 'monospace' }}
              animate={{ opacity: isPaused ? 0.4 : 1 }}
            >
              {formatDuration(recordingTime)}
            </motion.div>
            <p className="text-xs text-gray-600 mb-8">
              {isRecording ? (isPaused ? t('voice.paused') : t('voice.recording')) : t('voice.ready')}
            </p>

            {/* Mic error */}
            {micError && (
              <div
                role="alert"
                className="flex items-center gap-2 text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-xl p-3 mb-4 text-left"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                <span>{micError}</span>
              </div>
            )}

            {/* Controls */}
            <div className="flex items-center justify-center gap-4">
              {!isRecording ? (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={startRecording}
                  aria-label={t('voice.ready')}
                  className="w-20 h-20 rounded-full bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center shadow-2xl shadow-red-500/30 hover:shadow-red-500/50 transition-shadow"
                >
                  <Mic className="w-8 h-8 text-white" aria-hidden="true" />
                </motion.button>
              ) : (
                <>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={pauseRecording}
                    aria-label={isPaused ? t('player.play') : t('voice.paused')}
                    className="w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center hover:bg-white/15 transition-colors"
                  >
                    {isPaused
                      ? <Play className="w-6 h-6 text-white ml-0.5" aria-hidden="true" />
                      : <Pause className="w-6 h-6 text-white" aria-hidden="true" />}
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={stopRecording}
                    aria-label={t('voice.rec')}
                    className="w-20 h-20 rounded-full bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center shadow-2xl shadow-red-500/30 animate-pulse"
                  >
                    <Square className="w-8 h-8 text-white fill-white" aria-hidden="true" />
                  </motion.button>
                </>
              )}
            </div>
          </motion.div>

          {/* Upload zone */}
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className={`bg-[#111120] rounded-2xl border-2 border-dashed transition-all p-8 text-center ${
              dragOver ? 'border-violet-500 bg-violet-500/5' : 'border-white/10 hover:border-white/20'
            }`}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); handleFileUpload(e.dataTransfer.files); }}
          >
            <Upload className={`w-8 h-8 mx-auto mb-3 ${dragOver ? 'text-violet-400' : 'text-gray-600'}`} aria-hidden="true" />
            <p className="text-gray-400 text-sm mb-1">{t('voice.dropHere')}</p>
            <p className="text-gray-700 text-xs mb-4">{t('voice.supports')}</p>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 text-violet-400 text-sm border border-violet-500/20 cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              {t('voice.browseFiles')}
              <input
                type="file"
                accept="audio/*"
                multiple
                className="hidden"
                onChange={e => handleFileUpload(e.target.files)}
              />
            </label>
          </motion.div>
        </div>

        {/* Recordings list */}
        <div className="col-span-2">
          <motion.div
            className="bg-[#111120] rounded-2xl border border-white/5 overflow-hidden"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center justify-between p-4 border-b border-white/5">
              <h3 className="text-sm text-white">{t('voice.recordings')}</h3>
              <span className="text-xs text-gray-600 bg-white/5 px-2 py-0.5 rounded-full">{recordings.length}</span>
            </div>

            {recordings.length === 0 ? (
              <div className="p-8 text-center">
                <Mic className="w-8 h-8 text-gray-700 mx-auto mb-2" aria-hidden="true" />
                <p className="text-gray-600 text-sm">{t('voice.noRecordings')}</p>
                <p className="text-gray-700 text-xs">{t('voice.noRecordingsHint')}</p>
              </div>
            ) : (
              <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto">
                <AnimatePresence>
                  {recordings.map(rec => (
                    <motion.div
                      key={rec.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className={`group flex items-center gap-3 p-3 hover:bg-white/5 transition-colors cursor-pointer ${selectedId === rec.id ? 'bg-violet-600/10' : ''}`}
                      onClick={() => setSelectedId(rec.id === selectedId ? null : rec.id)}
                    >
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); playRecording(rec); }}
                        aria-label={`${playingId === rec.id ? t('player.pause') : t('player.play')}: ${rec.name}`}
                        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                          playingId === rec.id ? 'bg-violet-600' : 'bg-white/10 hover:bg-white/15'
                        }`}
                      >
                        {playingId === rec.id
                          ? <Pause className="w-3.5 h-3.5 text-white" aria-hidden="true" />
                          : <Play className="w-3.5 h-3.5 text-white ml-0.5" aria-hidden="true" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-200 truncate">{rec.name}</p>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-600 tabular-nums">{formatDuration(rec.duration)}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/5 text-gray-600">
                            {rec.type === 'recorded' ? t('voice.recorded') : t('voice.uploaded')}
                          </span>
                        </div>
                      </div>
                      {selectedId === rec.id && (
                        <Check className="w-3.5 h-3.5 text-violet-400 flex-shrink-0" aria-hidden="true" />
                      )}
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); deleteRecording(rec.id); }}
                        aria-label={`${t('common.delete')}: ${rec.name}`}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-gray-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 flex-shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}

            {recordings.length > 0 && (
              <div className="p-3 border-t border-white/5 space-y-2">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => navigate('/production')}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-sm transition-all"
                >
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  {t('voice.sendToProduction')}
                </motion.button>
                <button
                  type="button"
                  aria-label={t('voice.exportAll')}
                  className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 text-sm border border-white/5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  {t('voice.exportAll')}
                </button>
              </div>
            )}
          </motion.div>

          {/* AI Enhancement options */}
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="mt-4 bg-[#111120] rounded-2xl border border-white/5 p-4"
          >
            <h3 className="text-sm text-gray-400 mb-3">{t('voice.enhancements')}</h3>
            <div className="space-y-2">
              {ENHANCEMENTS.map(({ label, nameKey, descKey }) => {
                const on = enhancements[label];
                return (
                  <div key={label} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 transition-colors">
                    <div>
                      <p className="text-xs text-gray-300">{t(nameKey)}</p>
                      <p className="text-[10px] text-gray-600">{t(descKey)}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      aria-label={t(nameKey)}
                      onClick={() => setEnhancements(prev => ({ ...prev, [label]: !prev[label] }))}
                      className={`w-8 h-4 rounded-full transition-colors relative flex-shrink-0 ${on ? 'bg-violet-600' : 'bg-white/10'}`}
                    >
                      <motion.div
                        className="absolute top-0.5 w-3 h-3 rounded-full bg-white shadow"
                        animate={{ x: on ? 17 : 2 }}
                        transition={{ type: 'spring', damping: 20 }}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

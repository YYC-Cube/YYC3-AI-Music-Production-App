/**
 * file: ProductionStudio.tsx
 * description: 制作中心 — AI 制作链与手动多轨混音台
 * author: YYC³ Team
 * version: v1.1.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [page],[react],[i18n],[mixer]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 提供 AI 预设处理链与手动多轨混音台两种制作模式。
 *
 * details:
 * - AI 预设的 emoji 图标替换为 lucide 矢量图标，符合无 emoji 作为 UI 图标的规范
 * - 处理流程定时器提升为 ref 并在卸载时清理，避免内存泄漏
 * - 频谱条高度改用确定性公式，消除渲染期随机跳变
 * - 移除未被使用的 Knob 组件及其事件监听器泄漏
 *
 * dependencies: react, lucide-react, motion/react, ../context/I18nContext, ../context/PlayerContext
 * exports: default ProductionStudio
 * notes: 预设与效果参数目前为前端模拟，音效处理为占位实现。
 */

import { useEffect, useRef, useState } from 'react';
import {
  Sliders, Sparkles, Music2, Zap, CheckCircle2, RefreshCw,
  Volume2, Play, Pause, ChevronRight, RotateCcw,
  Layers, Radio, Wind, Disc3, Guitar, Mic2, Headphones,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { usePlayer } from '../context/PlayerContext';
import { useI18n } from '../context/I18nContext';

interface Track {
  id: string;
  nameKey: string;
  color: string;
  volume: number;
  pan: number;
  muted: boolean;
  soloed: boolean;
  eq: { low: number; mid: number; high: number };
}

interface AIPreset {
  id: string;
  nameKey: string;
  descKey: string;
  icon: typeof Disc3;
  tags: string[];
}

const AI_PRESETS: AIPreset[] = [
  { id: 'master', nameKey: 'production.presetMaster', descKey: 'production.presetMasterDesc', icon: Sliders, tags: ['EQ', 'Compress', 'Limit', 'Widen'] },
  { id: 'radio', nameKey: 'production.presetRadio', descKey: 'production.presetRadioDesc', icon: Radio, tags: ['Loudness', 'LUFS -14', 'Bright'] },
  { id: 'cinematic', nameKey: 'production.presetCinematic', descKey: 'production.presetCinematicDesc', icon: Wind, tags: ['Reverb', 'Stereo', 'Dynamics'] },
  { id: 'club', nameKey: 'production.presetClub', descKey: 'production.presetClubDesc', icon: Disc3, tags: ['Bass Boost', 'Punch', 'High Energy'] },
  { id: 'lofi', nameKey: 'production.presetLofi', descKey: 'production.presetLofiDesc', icon: Music2, tags: ['Warm', 'Tape', 'Vinyl'] },
  { id: 'hiphop', nameKey: 'production.presetHiphop', descKey: 'production.presetHiphopDesc', icon: Mic2, tags: ['808', 'Crisp', 'Balanced'] },
  { id: 'acoustic', nameKey: 'production.presetAcoustic', descKey: 'production.presetAcousticDesc', icon: Guitar, tags: ['Natural', 'Room', 'Transparent'] },
  { id: 'podcast', nameKey: 'production.presetPodcast', descKey: 'production.presetPodcastDesc', icon: Headphones, tags: ['Voice', 'Clear', 'Noise Gate'] },
];

const EFFECTS = [
  { id: 'reverb', nameKey: 'production.effectReverb', icon: Wind, defaultValue: 30 },
  { id: 'delay', nameKey: 'production.effectDelay', icon: Radio, defaultValue: 20 },
  { id: 'chorus', nameKey: 'production.effectChorus', icon: Layers, defaultValue: 0 },
  { id: 'distortion', nameKey: 'production.effectDistortion', icon: Zap, defaultValue: 0 },
  { id: 'compress', nameKey: 'production.effectCompress', icon: Sliders, defaultValue: 50 },
  { id: 'stereo', nameKey: 'production.effectStereo', icon: Volume2, defaultValue: 60 },
] as const;

type EffectId = (typeof EFFECTS)[number]['id'];

const INITIAL_TRACKS: Track[] = [
  { id: 't1', nameKey: 'production.trackDrums', color: '#f59e0b', volume: 85, pan: 0, muted: false, soloed: false, eq: { low: 2, mid: 0, high: -1 } },
  { id: 't2', nameKey: 'production.trackBass', color: '#8b5cf6', volume: 75, pan: -5, muted: false, soloed: false, eq: { low: 4, mid: -2, high: 0 } },
  { id: 't3', nameKey: 'production.trackSynthLead', color: '#06b6d4', volume: 70, pan: 10, muted: false, soloed: false, eq: { low: -3, mid: 2, high: 3 } },
  { id: 't4', nameKey: 'production.trackPads', color: '#ec4899', volume: 55, pan: -8, muted: false, soloed: false, eq: { low: 0, mid: -1, high: 2 } },
  { id: 't5', nameKey: 'production.trackVocals', color: '#10b981', volume: 80, pan: 2, muted: false, soloed: false, eq: { low: -4, mid: 3, high: 1 } },
  { id: 't6', nameKey: 'production.trackFx', color: '#f43f5e', volume: 40, pan: 15, muted: false, soloed: false, eq: { low: 0, mid: 0, high: 4 } },
];

export default function ProductionStudio() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<'ai' | 'manual'>('ai');
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processed, setProcessed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [processingStep, setProcessingStep] = useState('');
  const [tracks, setTracks] = useState<Track[]>(INITIAL_TRACKS);
  const [effects, setEffects] = useState<Record<EffectId, number>>(
    Object.fromEntries(EFFECTS.map(e => [e.id, e.defaultValue])) as Record<EffectId, number>,
  );
  const [masterVolume, setMasterVolume] = useState(85);
  const [isPreview, setIsPreview] = useState(false);
  const { currentSong, isPlaying, togglePlay } = usePlayer();

  const processTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const finishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 卸载时清理处理流程定时器
  useEffect(() => {
    return () => {
      if (processTimer.current) {
        clearInterval(processTimer.current);
        processTimer.current = null;
      }
      if (finishTimer.current) {
        clearTimeout(finishTimer.current);
        finishTimer.current = null;
      }
    };
  }, []);

  const updateTrack = (id: string, updates: Partial<Track>) => {
    setTracks(prev => prev.map(t => (t.id === id ? { ...t, ...updates } : t)));
  };

  const updateEQ = (id: string, band: 'low' | 'mid' | 'high', val: number) => {
    setTracks(prev => prev.map(t => (t.id === id ? { ...t, eq: { ...t.eq, [band]: val } } : t)));
  };

  const resetTrack = (id: string) => {
    const orig = INITIAL_TRACKS.find(t => t.id === id);
    if (orig) setTracks(prev => prev.map(t => (t.id === id ? { ...orig } : t)));
  };

  const runAIProcess = () => {
    if (!selectedPreset) return;

    if (processTimer.current) {
      clearInterval(processTimer.current);
      processTimer.current = null;
    }
    if (finishTimer.current) {
      clearTimeout(finishTimer.current);
      finishTimer.current = null;
    }

    setProcessing(true);
    setProcessed(false);
    setProgress(0);

    const steps = [
      t('production.analyzing'),
      t('production.applyingEq'),
      t('production.compressing'),
      t('production.enhancingStereo'),
      t('production.applyingPreset'),
      t('production.rendering'),
      t('production.finalizingMaster'),
    ];

    let s = 0;

    processTimer.current = setInterval(() => {
      s++;
      setProcessingStep(steps[Math.min(s, steps.length - 1)]);

      setProgress(p => {
        const next = p + (100 / steps.length) * 0.9;
        if (next < 100) return next;

        if (processTimer.current) {
          clearInterval(processTimer.current);
          processTimer.current = null;
        }

        finishTimer.current = setTimeout(() => {
          finishTimer.current = null;
          setProcessing(false);
          setProcessed(true);
          setProgress(100);
        }, 200);

        return 100;
      });
    }, 600);
  };

  return (
    <div className="min-h-full px-8 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-600 to-blue-600 flex items-center justify-center">
            <Sliders className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <h1 className="text-2xl text-white" style={{ fontWeight: 700 }}>{t('production.title')}</h1>
        </div>
        <p className="text-gray-500 text-sm ml-12">{t('production.subtitle')}</p>
      </motion.div>

      {/* Now playing indicator */}
      {currentSong && (
        <div className="flex items-center gap-3 mb-6 p-3 bg-white/5 rounded-xl border border-white/5">
          <img src={currentSong.coverUrl} alt={currentSong.title} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm text-white truncate">{currentSong.title}</p>
            <p className="text-xs text-gray-500">{currentSong.genre}</p>
          </div>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? t('player.pause') : t('player.play')}
            className="p-2 rounded-lg bg-violet-600/20 hover:bg-violet-600/30 text-violet-400 transition-colors"
          >
            {isPlaying
              ? <Pause className="w-4 h-4" aria-hidden="true" />
              : <Play className="w-4 h-4" aria-hidden="true" />}
          </button>
          <div className="text-xs text-gray-600">{t('production.loadedInStudio')}</div>
        </div>
      )}

      {/* Tabs */}
      <div
        className="flex items-center gap-1 mb-6 bg-white/5 rounded-xl p-1 w-fit border border-white/5"
        role="tablist"
        aria-label={t('production.title')}
      >
        {[
          { id: 'ai', label: t('production.tabAi'), icon: Sparkles },
          { id: 'manual', label: t('production.tabManual'), icon: Sliders },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            onClick={() => setActiveTab(id as 'ai' | 'manual')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm transition-all ${
              activeTab === id ? 'bg-violet-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Icon className="w-3.5 h-3.5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'ai' ? (
          <motion.div key="ai" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            {/* AI Presets grid */}
            <div className="grid grid-cols-4 gap-3 mb-6">
              {AI_PRESETS.map(preset => {
                const Icon = preset.icon;
                return (
                  <motion.button
                    key={preset.id}
                    type="button"
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    aria-pressed={selectedPreset === preset.id}
                    onClick={() => { setSelectedPreset(preset.id); setProcessed(false); }}
                    className={`p-4 rounded-2xl text-left transition-all border ${
                      selectedPreset === preset.id
                        ? 'bg-violet-600/20 border-violet-500/50'
                        : 'bg-[#111120] border-white/5 hover:border-white/15'
                    }`}
                  >
                    <Icon
                      className={`w-6 h-6 mb-2 ${selectedPreset === preset.id ? 'text-violet-300' : 'text-gray-500'}`}
                      aria-hidden="true"
                    />
                    <p className={`text-sm mb-1 ${selectedPreset === preset.id ? 'text-violet-300' : 'text-white'}`}>
                      {t(preset.nameKey)}
                    </p>
                    <p className="text-xs text-gray-600 mb-3 leading-relaxed">{t(preset.descKey)}</p>
                    <div className="flex flex-wrap gap-1">
                      {preset.tags.map(tag => (
                        <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/5 text-gray-500 border border-white/5">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Process button */}
            <div className="flex gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={runAIProcess}
                disabled={!selectedPreset || processing}
                className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {processing
                  ? <RefreshCw className="w-5 h-5 animate-spin" aria-hidden="true" />
                  : <Sparkles className="w-5 h-5" aria-hidden="true" />}
                <span style={{ fontWeight: 600 }}>
                  {processing ? t('production.processing') : t('production.applyAi')}
                </span>
              </motion.button>
              {processed && (
                <motion.div
                  initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-2 px-4 py-4 rounded-2xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm"
                  role="status"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  {t('production.productionComplete')}
                </motion.div>
              )}
            </div>

            {/* Progress */}
            <AnimatePresence>
              {processing && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                  className="mt-5 bg-[#111120] rounded-2xl border border-white/5 p-5"
                  role="status"
                  aria-live="polite"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full bg-violet-600/20 flex items-center justify-center">
                      <Sliders className="w-4 h-4 text-violet-400 animate-spin" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm text-white">{t('production.aiProcessing')}</p>
                      <p className="text-xs text-gray-500">{processingStep}</p>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-violet-600 to-cyan-500 rounded-full"
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <p className="text-right text-xs text-gray-600 mt-1">{Math.round(progress)}%</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div key="manual" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="grid grid-cols-3 gap-5">
              {/* Mixer */}
              <div className="col-span-2">
                <div className="bg-[#0d0d1a] rounded-2xl border border-white/5 p-5">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-sm text-white flex items-center gap-2">
                      <Music2 className="w-4 h-4 text-violet-400" aria-hidden="true" />
                      {t('production.multiTrackMixer')}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setTracks(INITIAL_TRACKS)}
                      className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-300 transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      {t('production.resetAll')}
                    </button>
                  </div>

                  {/* Tracks */}
                  <div className="space-y-0 border border-white/5 rounded-xl overflow-hidden">
                    <div className="grid grid-cols-[140px_1fr_80px_80px_120px_80px_30px] gap-2 px-3 py-2 bg-white/3 text-[10px] text-gray-600 uppercase tracking-wider border-b border-white/5">
                      <span>{t('production.track')}</span>
                      <span>{t('production.volume')}</span>
                      <span>{t('production.pan')}</span>
                      <span>{t('production.eqLow')}</span>
                      <span>{t('production.eqMidHigh')}</span>
                      <span>{t('production.muteSolo')}</span>
                      <span></span>
                    </div>
                    {tracks.map(track => (
                      <div
                        key={track.id}
                        className={`grid grid-cols-[140px_1fr_80px_80px_120px_80px_30px] gap-2 items-center px-3 py-2.5 border-b border-white/5 last:border-0 ${
                          track.muted ? 'opacity-40' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-8 rounded-full flex-shrink-0" style={{ backgroundColor: track.color }} />
                          <span className="text-xs text-gray-300 truncate">{t(track.nameKey)}</span>
                        </div>

                        {/* Volume fader */}
                        <div className="flex items-center gap-2">
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={track.volume}
                            onChange={e => updateTrack(track.id, { volume: Number(e.target.value) })}
                            aria-label={`${t('production.volume')} · ${t(track.nameKey)}`}
                            className="flex-1 h-1 appearance-none bg-white/10 rounded-full cursor-pointer"
                            style={{ accentColor: track.color }}
                          />
                          <span className="text-xs text-gray-600 w-6 text-right">{track.volume}</span>
                        </div>

                        {/* Pan */}
                        <div className="flex items-center gap-1">
                          <input
                            type="range"
                            min={-50}
                            max={50}
                            value={track.pan}
                            onChange={e => updateTrack(track.id, { pan: Number(e.target.value) })}
                            aria-label={`${t('production.pan')} · ${t(track.nameKey)}`}
                            className="w-full h-1 appearance-none bg-white/10 rounded-full cursor-pointer"
                            style={{ accentColor: track.color }}
                          />
                          <span className="text-[10px] text-gray-600 w-6 text-right">
                            {track.pan > 0 ? `R${track.pan}` : track.pan < 0 ? `L${Math.abs(track.pan)}` : 'C'}
                          </span>
                        </div>

                        {/* EQ Low */}
                        <div className="flex items-center gap-1">
                          <input
                            type="range"
                            min={-12}
                            max={12}
                            value={track.eq.low}
                            onChange={e => updateEQ(track.id, 'low', Number(e.target.value))}
                            aria-label={`${t('production.eqLow')} · ${t(track.nameKey)}`}
                            className="w-full h-1 appearance-none bg-white/10 rounded-full cursor-pointer"
                            style={{ accentColor: '#f59e0b' }}
                          />
                          <span className="text-[10px] text-gray-600 w-6 text-right">
                            {track.eq.low > 0 ? `+${track.eq.low}` : track.eq.low}
                          </span>
                        </div>

                        {/* EQ Mid/High */}
                        <div className="flex gap-1">
                          <div className="flex-1 flex items-center gap-0.5">
                            <input
                              type="range"
                              min={-12}
                              max={12}
                              value={track.eq.mid}
                              onChange={e => updateEQ(track.id, 'mid', Number(e.target.value))}
                              aria-label={`${t('production.eqMidHigh')} · ${t(track.nameKey)}`}
                              className="w-full h-1 appearance-none bg-white/10 rounded-full cursor-pointer"
                              style={{ accentColor: '#06b6d4' }}
                            />
                          </div>
                          <div className="flex-1 flex items-center gap-0.5">
                            <input
                              type="range"
                              min={-12}
                              max={12}
                              value={track.eq.high}
                              onChange={e => updateEQ(track.id, 'high', Number(e.target.value))}
                              aria-label={`${t('production.eqMidHigh')} · ${t(track.nameKey)}`}
                              className="w-full h-1 appearance-none bg-white/10 rounded-full cursor-pointer"
                              style={{ accentColor: '#ec4899' }}
                            />
                          </div>
                        </div>

                        {/* Mute/Solo */}
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => updateTrack(track.id, { muted: !track.muted })}
                            aria-label={`${t('production.muteSolo')} · ${t(track.nameKey)}`}
                            aria-pressed={track.muted}
                            className={`px-2 py-1 rounded text-[10px] transition-colors ${track.muted ? 'bg-red-500/30 text-red-400 border border-red-500/30' : 'bg-white/5 text-gray-500 hover:bg-white/10 border border-white/5'}`}
                          >
                            M
                          </button>
                          <button
                            type="button"
                            onClick={() => updateTrack(track.id, { soloed: !track.soloed })}
                            aria-label={`${t('production.muteSolo')} · ${t(track.nameKey)}`}
                            aria-pressed={track.soloed}
                            className={`px-2 py-1 rounded text-[10px] transition-colors ${track.soloed ? 'bg-yellow-500/30 text-yellow-400 border border-yellow-500/30' : 'bg-white/5 text-gray-500 hover:bg-white/10 border border-white/5'}`}
                          >
                            S
                          </button>
                        </div>

                        {/* Reset */}
                        <button
                          type="button"
                          onClick={() => resetTrack(track.id)}
                          aria-label={`${t('production.resetAll')} · ${t(track.nameKey)}`}
                          className="p-1 rounded hover:bg-white/5 text-gray-700 hover:text-gray-400 transition-colors"
                        >
                          <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Master */}
                  <div className="mt-4 p-3 bg-white/3 rounded-xl border border-white/5 flex items-center gap-4">
                    <span className="text-xs text-gray-400 uppercase tracking-wider w-20">{t('production.master')}</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={masterVolume}
                      onChange={e => setMasterVolume(Number(e.target.value))}
                      aria-label={t('production.master')}
                      className="flex-1 h-1.5 appearance-none bg-white/10 rounded-full cursor-pointer"
                      style={{ accentColor: '#8b5cf6' }}
                    />
                    <span className="text-xs text-gray-400 w-8 text-right">{masterVolume}</span>
                  </div>
                </div>
              </div>

              {/* Effects panel */}
              <div className="space-y-4">
                <div className="bg-[#0d0d1a] rounded-2xl border border-white/5 p-4">
                  <h3 className="text-sm text-white mb-4 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                    {t('production.fxChain')}
                  </h3>
                  <div className="space-y-4">
                    {EFFECTS.map(({ id, nameKey, icon: Icon, defaultValue }) => {
                      const val = effects[id] ?? defaultValue;
                      return (
                        <div key={id} className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-xs text-gray-400">
                              <Icon className="w-3 h-3 text-cyan-500" aria-hidden="true" />
                              {t(nameKey)}
                            </div>
                            <span className="text-[10px] text-gray-600">{val}%</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={val}
                            onChange={e => setEffects(prev => ({ ...prev, [id]: Number(e.target.value) }))}
                            aria-label={t(nameKey)}
                            className="w-full h-1 appearance-none bg-white/10 rounded-full cursor-pointer"
                            style={{ accentColor: '#06b6d4' }}
                          />
                          <div className="w-full h-0.5 bg-white/5 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-cyan-700 to-cyan-500 rounded-full transition-all"
                              style={{ width: `${val}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Visualizer */}
                <div className="bg-[#0d0d1a] rounded-2xl border border-white/5 p-4">
                  <h3 className="text-sm text-gray-400 mb-3">{t('production.spectrum')}</h3>
                  <div className="flex items-end gap-0.5 h-16" aria-hidden="true">
                    {Array.from({ length: 32 }).map((_, i) => {
                      const h = Math.abs(Math.sin(i * 0.4) * 45 + Math.sin(i * 0.8) * 20) + 5;
                      const colors = ['#7c3aed', '#8b5cf6', '#a78bfa', '#06b6d4', '#ec4899'];
                      const col = colors[i % colors.length];
                      return (
                        <div
                          key={i}
                          className="flex-1 rounded-sm opacity-70"
                          style={{
                            height: `${h}px`,
                            backgroundColor: col,
                            animation: isPreview ? `waveBar 0.4s ease-in-out ${i * 0.02}s infinite alternate` : 'none',
                          }}
                        />
                      );
                    })}
                  </div>
                  <div className="flex justify-between text-[9px] text-gray-700 mt-1">
                    <span>20Hz</span><span>200Hz</span><span>2kHz</span><span>20kHz</span>
                  </div>
                </div>

                {/* Export */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsPreview(!isPreview)}
                  aria-pressed={isPreview}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white text-sm"
                >
                  {isPreview
                    ? <Pause className="w-4 h-4" aria-hidden="true" />
                    : <Play className="w-4 h-4" aria-hidden="true" />}
                  {isPreview ? t('production.stopPreview') : t('production.previewMix')}
                </motion.button>
                <button
                  type="button"
                  aria-label={t('production.exportMix')}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 text-sm border border-white/5 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  {t('production.exportMix')}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * file: Create.tsx
 * description: 创作页 — AI 生成与自定义歌词两种创作模式
 * author: YYC³ Team
 * version: v1.1.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [page],[react],[i18n],[ai]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 提供提示词驱动的 AI 作曲与歌词创作入口，含参数配置面板与生成结果列表。
 *
 * details:
 * - 统一复用 Song 类型，移除 as any 断言，保证类型系统有效
 * - 生成流程的定时器在组件卸载时清理，避免内存泄漏
 * - 自增 id 改用 crypto.randomUUID，杜绝 StrictMode 双调用导致的 id 冲突
 * - 所有文案走 useI18n，标签与表单控件补齐无障碍关联
 *
 * dependencies: react, lucide-react, motion/react, ../context/I18nContext, ../context/PlayerContext, ../components/SongCard
 * exports: default Create
 * notes: 当前为前端模拟生成，后续接入真实 AI 服务时替换 handleGenerate 内部实现。
 */

import { useEffect, useRef, useState } from 'react';
import {
  Wand2, Music, ChevronDown, Sparkles, Play, Pause,
  RefreshCw, Download, Plus, X, Zap, Clock, Key,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { usePlayer, type Song } from '../context/PlayerContext';
import { useI18n } from '../context/I18nContext';
import { SongCard } from '../components/SongCard';

/** 曲风选项：value 为业务数据值，labelKey 显式指向词条（不从 value 反推，避免 'R&B' 等符号归一化失配） */
const GENRE_ITEMS = [
  { value: 'Electronic', labelKey: 'genres.Electronic' },
  { value: 'Hip Hop', labelKey: 'genres.HipHop' },
  { value: 'Pop', labelKey: 'genres.Pop' },
  { value: 'Rock', labelKey: 'genres.Rock' },
  { value: 'Jazz', labelKey: 'genres.Jazz' },
  { value: 'R&B', labelKey: 'genres.RnB' },
  { value: 'Synthwave', labelKey: 'genres.Synthwave' },
  { value: 'Lo-fi', labelKey: 'genres.Lofi' },
  { value: 'Classical', labelKey: 'genres.Classical' },
  { value: 'Ambient', labelKey: 'genres.Ambient' },
  { value: 'Folk', labelKey: 'genres.Folk' },
  { value: 'Metal', labelKey: 'genres.Metal' },
] as const;

/** 情绪选项：value 为业务数据值，labelKey 显式指向词条 */
const MOOD_ITEMS = [
  { value: 'Energetic', labelKey: 'moods.Energetic' },
  { value: 'Chill', labelKey: 'moods.Chill' },
  { value: 'Dark', labelKey: 'moods.Dark' },
  { value: 'Happy', labelKey: 'moods.Happy' },
  { value: 'Melancholic', labelKey: 'moods.Melancholic' },
  { value: 'Romantic', labelKey: 'moods.Romantic' },
  { value: 'Epic', labelKey: 'moods.Epic' },
  { value: 'Mysterious', labelKey: 'moods.Mysterious' },
  { value: 'Nostalgic', labelKey: 'moods.Nostalgic' },
  { value: 'Uplifting', labelKey: 'moods.Uplifting' },
] as const;
const TEMPOS = ['Very Slow (40-60)', 'Slow (60-80)', 'Medium (80-110)', 'Fast (110-140)', 'Very Fast (140+)'];
const KEYS = ['C Major', 'G Major', 'D Major', 'A Minor', 'E Minor', 'F Major', 'Bb Major', 'C Minor'];
const DURATIONS = ['30s', '1 min', '2 min', '3 min', '4 min', 'Full (unlimited)'];
const STYLES = ['Cinematic', 'Lo-fi', 'Club', 'Acoustic', 'Orchestral', 'Trap', 'Drill', 'Indie', 'EDM', 'Soul'];

/** 时长选项到秒数的映射，避免三元链的隐式回退 */
const DURATION_MAP: Record<string, number> = {
  '30s': 30,
  '1 min': 60,
  '2 min': 120,
  '3 min': 180,
  '4 min': 240,
  'Full (unlimited)': 600,
};

const COVER_URLS = [
  'https://images.unsplash.com/photo-1770320606607-3a8d90ef7651?w=400',
  'https://images.unsplash.com/photo-1678925111392-4e65545cba9b?w=400',
  'https://images.unsplash.com/photo-1769120062844-090ec8b5b200?w=400',
  'https://images.unsplash.com/photo-1524005694952-a9221a423d31?w=400',
  'https://images.unsplash.com/photo-1747003869273-9fc7ad373137?w=400',
  'https://images.unsplash.com/photo-1688243570061-247dbd65b95a?w=400',
];

const MAX_PROMPT_LENGTH = 500;

/**
 * 由提示词生成作品标题。
 * @param prompt 用户提示词
 * @param genre 曲风
 * @param index 版本序号
 */
function generateSongTitle(prompt: string, genre: string, index: number): string {
  const words = prompt.trim().split(' ').filter(Boolean);
  if (words.length === 0) return `${genre} Track #${index + 1}`;
  const titleWords = words
    .slice(0, 3)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
  return titleWords.join(' ');
}

export default function Create() {
  const { addToLibrary, playSong, currentSong, isPlaying, togglePlay } = usePlayer();
  const { t } = useI18n();

  const [prompt, setPrompt] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('Electronic');
  const [selectedMood, setSelectedMood] = useState('Energetic');
  const [selectedTempo, setSelectedTempo] = useState('Medium (80-110)');
  const [selectedKey, setSelectedKey] = useState('C Major');
  const [selectedDuration, setSelectedDuration] = useState('2 min');
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [isInstrumental, setIsInstrumental] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genProgress, setGenProgress] = useState(0);
  const [genStep, setGenStep] = useState('');
  const [generatedSongs, setGeneratedSongs] = useState<Song[]>([]);
  const [activeTab, setActiveTab] = useState<'ai' | 'custom'>('ai');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [versions, setVersions] = useState(2);

  const progressTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const finishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 卸载时清理生成流程的定时器
  useEffect(() => {
    return () => {
      if (progressTimer.current) {
        clearInterval(progressTimer.current);
        progressTimer.current = null;
      }
      if (finishTimer.current) {
        clearTimeout(finishTimer.current);
        finishTimer.current = null;
      }
    };
  }, []);

  const toggleStyle = (style: string) => {
    setSelectedStyles(prev =>
      prev.includes(style)
        ? prev.filter(s => s !== style)
        : prev.length < 3
          ? [...prev, style]
          : prev,
    );
  };

  const handleGenerate = () => {
    if (!prompt && activeTab === 'ai') return;

    // 清理上一次可能残留的定时器
    if (progressTimer.current) {
      clearInterval(progressTimer.current);
      progressTimer.current = null;
    }
    if (finishTimer.current) {
      clearTimeout(finishTimer.current);
      finishTimer.current = null;
    }

    setIsGenerating(true);
    setGenProgress(0);
    setGeneratedSongs([]);

    const steps = [
      t('create.analyzing'),
      t('create.composing'),
      t('create.harmonics'),
      t('create.layering'),
      t('create.aiMixing'),
      t('create.mastering'),
      t('create.finalizing'),
    ];

    let step = 0;
    const versionCount = versions;

    progressTimer.current = setInterval(() => {
      step++;
      setGenStep(steps[Math.min(step, steps.length - 1)]);

      setGenProgress(prev => {
        const next = prev + (100 / steps.length) * 0.9;
        if (next < 100) return next;

        if (progressTimer.current) {
          clearInterval(progressTimer.current);
          progressTimer.current = null;
        }

        finishTimer.current = setTimeout(() => {
          finishTimer.current = null;
          const songs: Song[] = Array.from({ length: versionCount }, (_, i) => ({
            id: `gen-${crypto.randomUUID()}`,
            title:
              generateSongTitle(prompt || `${selectedGenre} Composition`, selectedGenre, i) +
              (versionCount > 1 ? ` v${i + 1}` : ''),
            artist: 'AI Studio',
            genre: selectedGenre,
            mood: selectedMood,
            duration: DURATION_MAP[selectedDuration] ?? 120,
            coverUrl: COVER_URLS[i % COVER_URLS.length],
            plays: 0,
            likes: 0,
            isLiked: false,
            isAIGenerated: true,
            createdAt: new Date().toISOString(),
          }));
          setGeneratedSongs(songs);
          setIsGenerating(false);
          setGenProgress(100);
        }, 300);

        return 100;
      });
    }, 600);
  };

  const activeText = activeTab === 'ai' ? prompt : lyrics;

  return (
    <div className="min-h-full px-8 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center">
            <Wand2 className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <h1 className="text-2xl text-white" style={{ fontWeight: 700 }}>{t('create.title')}</h1>
        </div>
        <p className="text-gray-500 text-sm ml-12">{t('create.subtitle')}</p>
      </motion.div>

      {/* Tabs */}
      <div
        className="flex items-center gap-1 mb-6 bg-white/5 rounded-xl p-1 w-fit border border-white/5"
        role="tablist"
        aria-label={t('create.title')}
      >
        {(['ai', 'custom'] as const).map(tab => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
              activeTab === tab ? 'bg-violet-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab === 'ai'
              ? <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              : <Music className="w-3.5 h-3.5" aria-hidden="true" />}
            {tab === 'ai' ? t('create.tabAi') : t('create.tabCustom')}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-6">
        {/* Left - Controls */}
        <div className="col-span-3 space-y-5">
          {/* Prompt */}
          <motion.div
            className="bg-[#111120] rounded-2xl border border-white/5 p-5"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          >
            <label htmlFor="create-prompt" className="text-sm text-gray-400 mb-3 block">
              {activeTab === 'ai' ? t('create.describeTrack') : t('create.addLyrics')}
            </label>
            <textarea
              id="create-prompt"
              value={activeText}
              maxLength={MAX_PROMPT_LENGTH}
              onChange={e => activeTab === 'ai' ? setPrompt(e.target.value) : setLyrics(e.target.value)}
              placeholder={activeTab === 'ai' ? t('create.promptPlaceholder') : t('create.lyricsPlaceholder')}
              className="w-full bg-[#0a0a14] border border-white/10 rounded-xl px-4 py-3 text-gray-200 text-sm placeholder-gray-600 focus:outline-none focus:border-violet-500/50 resize-none transition-colors"
              rows={activeTab === 'ai' ? 4 : 8}
            />
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-gray-700">
                {t('create.charCount', { current: activeText.length })}
              </span>
              {activeTab === 'ai' && (
                <div className="flex gap-2">
                  {[
                    { key: 'create.exampleEpic', suffix: ' theme' },
                    { key: 'create.exampleChill', suffix: ' theme' },
                    { key: 'create.exampleDark', suffix: ' theme' },
                    { key: 'create.exampleLove', suffix: ' theme' },
                  ].map(ex => (
                    <button
                      key={ex.key}
                      type="button"
                      onClick={() => setPrompt(t(ex.key) + ex.suffix)}
                      className="text-xs px-2 py-1 rounded-lg bg-violet-600/20 text-violet-400 hover:bg-violet-600/30 transition-colors border border-violet-500/20"
                    >
                      {t(ex.key)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* Genre & Mood */}
          <motion.div
            className="bg-[#111120] rounded-2xl border border-white/5 p-5"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          >
            <div className="grid grid-cols-2 gap-5">
              <div>
                <p className="text-sm text-gray-400 mb-3">{t('create.configGenre')}</p>
                <div className="flex flex-wrap gap-2">
                  {GENRE_ITEMS.map(g => (
                    <button
                      key={g.value}
                      type="button"
                      aria-pressed={selectedGenre === g.value}
                      onClick={() => setSelectedGenre(g.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs transition-all ${selectedGenre === g.value ? 'bg-violet-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5'}`}
                    >
                      {t(g.labelKey)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-3">{t('create.configMood')}</p>
                <div className="flex flex-wrap gap-2">
                  {MOOD_ITEMS.map(m => (
                    <button
                      key={m.value}
                      type="button"
                      aria-pressed={selectedMood === m.value}
                      onClick={() => setSelectedMood(m.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs transition-all ${selectedMood === m.value ? 'bg-pink-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5'}`}
                    >
                      {t(m.labelKey)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Style tags */}
          <motion.div
            className="bg-[#111120] rounded-2xl border border-white/5 p-5"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-400">{t('create.styleTags')}</p>
              <span className="text-xs text-gray-700">
                {t('create.styleCount', { current: selectedStyles.length })}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {STYLES.map(s => {
                const selected = selectedStyles.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleStyle(s)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1 ${
                      selected
                        ? 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/30'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/5'
                    }`}
                  >
                    {selected && <X className="w-2.5 h-2.5" aria-hidden="true" />}
                    {s}
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Advanced settings */}
          <motion.div
            className="bg-[#111120] rounded-2xl border border-white/5 overflow-hidden"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          >
            <button
              type="button"
              aria-expanded={showAdvanced}
              aria-controls="create-advanced-panel"
              className="w-full flex items-center justify-between p-5 text-sm text-gray-400 hover:text-white transition-colors"
              onClick={() => setShowAdvanced(!showAdvanced)}
            >
              <span>{t('create.advancedSettings')}</span>
              <motion.div animate={{ rotate: showAdvanced ? 180 : 0 }}>
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              </motion.div>
            </button>
            <AnimatePresence>
              {showAdvanced && (
                <motion.div
                  id="create-advanced-panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-5 pb-5 grid grid-cols-2 gap-4"
                >
                  <div>
                    <label htmlFor="create-tempo" className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                      <Zap className="w-3 h-3" aria-hidden="true" /> {t('create.tempo')}
                    </label>
                    <select
                      id="create-tempo"
                      value={selectedTempo}
                      onChange={e => setSelectedTempo(e.target.value)}
                      className="w-full bg-[#0a0a14] border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-violet-500/50"
                    >
                      {TEMPOS.map(tm => <option key={tm} value={tm}>{tm}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="create-key" className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                      <Key className="w-3 h-3" aria-hidden="true" /> {t('create.key')}
                    </label>
                    <select
                      id="create-key"
                      value={selectedKey}
                      onChange={e => setSelectedKey(e.target.value)}
                      className="w-full bg-[#0a0a14] border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-violet-500/50"
                    >
                      {KEYS.map(k => <option key={k} value={k}>{k}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="create-duration" className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                      <Clock className="w-3 h-3" aria-hidden="true" /> {t('create.durationLabel')}
                    </label>
                    <select
                      id="create-duration"
                      value={selectedDuration}
                      onChange={e => setSelectedDuration(e.target.value)}
                      className="w-full bg-[#0a0a14] border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-violet-500/50"
                    >
                      {DURATIONS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                      <Music className="w-3 h-3" aria-hidden="true" /> {t('create.versions')}
                    </p>
                    <div className="flex items-center gap-2">
                      {[1, 2, 4].map(v => (
                        <button
                          key={v}
                          type="button"
                          aria-pressed={versions === v}
                          onClick={() => setVersions(v)}
                          className={`flex-1 py-2 rounded-lg text-sm transition-all ${versions === v ? 'bg-violet-600 text-white' : 'bg-white/5 text-gray-400 border border-white/5 hover:bg-white/10'}`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="col-span-2 flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                    <div>
                      <p className="text-sm text-gray-300">{t('create.instrumentalOnly')}</p>
                      <p className="text-xs text-gray-600">{t('create.instrumentalOnlySub')}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isInstrumental}
                      aria-label={t('create.instrumentalOnly')}
                      onClick={() => setIsInstrumental(!isInstrumental)}
                      className={`w-10 rounded-full transition-colors relative ${isInstrumental ? 'bg-violet-600' : 'bg-white/10'}`}
                      style={{ height: '22px', width: '40px' }}
                    >
                      <motion.div
                        className="absolute top-0.5 w-[18px] h-[18px] rounded-full bg-white shadow-md"
                        animate={{ x: isInstrumental ? 20 : 2 }}
                        transition={{ type: 'spring', damping: 20 }}
                      />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Generate Button */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGenerate}
            disabled={isGenerating || (!prompt && activeTab === 'ai')}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white flex items-center justify-center gap-3 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <RefreshCw className="w-5 h-5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            )}
            <span style={{ fontWeight: 600 }}>
              {isGenerating
                ? t('create.generating')
                : versions > 1
                  ? t('create.generateVersions', { count: versions })
                  : t('create.generateTrack')}
            </span>
          </motion.button>
        </div>

        {/* Right - Output */}
        <div className="col-span-2 space-y-4">
          {/* Status */}
          <AnimatePresence>
            {isGenerating && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-[#111120] rounded-2xl border border-violet-500/20 p-5"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-violet-600/20 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-violet-400 animate-pulse" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm text-white">{t('create.aiComposing')}</p>
                    <p className="text-xs text-gray-500">{genStep}</p>
                  </div>
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-violet-600 to-pink-600 rounded-full"
                    animate={{ width: `${genProgress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
                <p className="text-right text-xs text-gray-600 mt-1">{Math.round(genProgress)}%</p>

                {/* Visualizer bars — 高度由确定性公式生成，避免渲染期随机跳变 */}
                <div className="flex items-end gap-1 h-10 mt-4" aria-hidden="true">
                  {Array.from({ length: 32 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-sm bg-violet-600/40"
                      style={{
                        height: `${20 + Math.sin(i * 0.7) * 15}px`,
                        animation: `waveBar 0.6s ease-in-out ${i * 0.03}s infinite alternate`,
                      }}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Generated songs */}
          <AnimatePresence>
            {generatedSongs.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-violet-400" aria-hidden="true" />
                  <h3 className="text-white text-sm">{t('create.generatedTracks')}</h3>
                </div>
                {generatedSongs.map(song => (
                  <motion.div
                    key={song.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-[#111120] rounded-2xl border border-violet-500/10 p-4"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <img src={song.coverUrl} alt={song.title} className="w-12 h-12 rounded-xl object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white truncate">{song.title}</p>
                        <p className="text-xs text-gray-500">
                          {song.genre} • {song.mood} • {Math.floor(song.duration / 60)}:{String(song.duration % 60).padStart(2, '0')}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (currentSong?.id === song.id) togglePlay();
                          else playSong(song);
                        }}
                        aria-label={`${currentSong?.id === song.id && isPlaying ? t('create.pause') : t('create.play')}: ${song.title}`}
                        className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 text-sm border border-violet-500/20 transition-colors"
                      >
                        {currentSong?.id === song.id && isPlaying
                          ? <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                          : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
                        {currentSong?.id === song.id && isPlaying ? t('create.pause') : t('create.play')}
                      </button>
                      <button
                        type="button"
                        onClick={() => addToLibrary(song)}
                        aria-label={`${t('common.save')}: ${song.title}`}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 text-sm border border-white/5 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        {t('common.save')}
                      </button>
                      <button
                        type="button"
                        aria-label={`${t('common.download')}: ${song.title}`}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 border border-white/5 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                ))}

                <button
                  type="button"
                  onClick={handleGenerate}
                  className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 text-sm border border-white/5 transition-colors flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  {t('create.regenerate')}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tips */}
          {generatedSongs.length === 0 && !isGenerating && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-[#111120] rounded-2xl border border-white/5 p-5"
            >
              <h3 className="text-sm text-gray-400 mb-4">{t('create.promptTips')}</h3>
              <div className="space-y-3">
                {[
                  { tip: t('create.tipSpecific'), desc: t('create.tipSpecificDesc') },
                  { tip: t('create.tipMood'), desc: t('create.tipMoodDesc') },
                  { tip: t('create.tipStructure'), desc: t('create.tipStructureDesc') },
                  { tip: t('create.tipStyle'), desc: t('create.tipStyleDesc') },
                ].map(({ tip, desc }) => (
                  <div key={tip} className="flex gap-3">
                    <div className="w-1 rounded-full bg-violet-600/50 flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-xs text-gray-300">{tip}</p>
                      <p className="text-xs text-gray-600">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Current settings summary */}
          <div className="bg-[#111120] rounded-2xl border border-white/5 p-4">
            <p className="text-xs text-gray-500 mb-3 uppercase tracking-wider">{t('create.currentConfig')}</p>
            <div className="space-y-2">
              {[
                [t('create.configGenre'), selectedGenre],
                [t('create.configMood'), selectedMood],
                [t('create.configKey'), selectedKey],
                [t('create.configTempo'), selectedTempo.split('(')[0].trim()],
                [t('create.configDuration'), selectedDuration],
                [t('create.configVersions'), String(versions)],
                [t('create.configType'), isInstrumental ? t('common.instrumental') : t('common.withVocals')],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-xs text-gray-600">{label}</span>
                  <span className="text-xs text-gray-300">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

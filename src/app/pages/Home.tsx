/**
 * file: Home.tsx
 * description: 首页 — 精选推荐、快捷入口、曲风筛选与热门作品网格
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [component],[page],[i18n],[home]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 应用落地页，展示精选作品、AI 快捷入口与按曲风筛选的热门列表。
 *
 * details:
 * - 所有展示文案走 useI18n，支持中英双语
 * - 曲风筛选项为业务数据，保留英文原名并通过 i18n 映射显示名
 * - 播放/暂停状态与 PlayerContext 联动
 *
 * dependencies: react-router, lucide-react, motion/react, ../context/I18nContext, ../context/PlayerContext, ../components/SongCard
 * exports: default Home
 * notes: FEATURED 指向 INITIAL_SONGS 中的固定曲目，用于 Hero 区展示。
 */

import { useState } from 'react';
import { Play, Pause, TrendingUp, Sparkles, Mic } from 'lucide-react';
import { motion } from 'motion/react';
import { usePlayer, INITIAL_SONGS } from '../context/PlayerContext';
import { useI18n } from '../context/I18nContext';
import { SongCard } from '../components/SongCard';
import { genreLabelKey, moodLabelKey } from '../utils/genres';
import { useNavigate } from 'react-router';

/** 曲风筛选项：value 为数据值，labelKey 指向 i18n 词条 */
const GENRE_ITEMS = [
  { value: 'All', labelKey: 'common.all' },
  { value: 'Electronic', labelKey: 'genres.Electronic' },
  { value: 'Hip Hop', labelKey: 'genres.HipHop' },
  { value: 'Synthwave', labelKey: 'genres.Synthwave' },
  { value: 'Jazz', labelKey: 'genres.Jazz' },
  { value: 'Rock', labelKey: 'genres.Rock' },
  { value: 'Pop', labelKey: 'genres.Pop' },
  { value: 'Lo-fi', labelKey: 'genres.Lofi' },
  { value: 'R&B', labelKey: 'genres.RnB' },
] as const;

const FEATURED = INITIAL_SONGS[2]; // Retro Drive

export default function Home() {
  const [activeGenre, setActiveGenre] = useState('All');
  const { currentSong, isPlaying, playSong, togglePlay } = usePlayer();
  const { t } = useI18n();
  const navigate = useNavigate();

  const filtered = activeGenre === 'All'
    ? INITIAL_SONGS
    : INITIAL_SONGS.filter(s => s.genre === activeGenre);

  const isFeaturedPlaying = currentSong?.id === FEATURED.id && isPlaying;

  return (
    <div className="min-h-full">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={FEATURED.coverUrl} alt="" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-b from-violet-900/40 via-[#0a0a12]/60 to-[#0a0a12]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a12] via-transparent to-[#0a0a12]" />
        </div>
        <div className="relative px-8 pt-10 pb-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-4 h-4 text-violet-400" aria-hidden="true" />
              <span className="text-violet-400 text-sm uppercase tracking-widest">
                {t('home.featuredToday')}
              </span>
            </div>
            <h1 className="text-5xl text-white mb-3 tracking-tight" style={{ fontWeight: 700 }}>
              {FEATURED.title}
            </h1>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-sm text-violet-400 px-2 py-0.5 rounded-full bg-violet-500/20 border border-violet-500/30">
                {t(genreLabelKey(FEATURED.genre) ?? 'common.all')}
              </span>
              <span className="text-sm text-gray-500">
                {FEATURED.mood ? t(moodLabelKey(FEATURED.mood) ?? 'common.all') : ''}
              </span>
              <span className="text-sm text-gray-600" aria-hidden="true">•</span>
              <span className="text-sm text-gray-500">
                {Math.floor(FEATURED.duration / 60)}:{String(FEATURED.duration % 60).padStart(2, '0')}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="flex items-center gap-2 px-6 py-3 rounded-full bg-violet-600 hover:bg-violet-500 text-white transition-colors"
                onClick={() => isFeaturedPlaying ? togglePlay() : playSong(FEATURED)}
              >
                {isFeaturedPlaying
                  ? <Pause className="w-5 h-5" aria-hidden="true" />
                  : <Play className="w-5 h-5 ml-0.5" aria-hidden="true" />}
                {isFeaturedPlaying ? t('home.pause') : t('home.playNow')}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-white/15 text-white transition-colors border border-white/10"
                onClick={() => navigate('/create')}
              >
                <Sparkles className="w-4 h-4 text-violet-400" aria-hidden="true" />
                {t('home.createSimilar')}
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="px-8 mb-8">
        <div className="grid grid-cols-3 gap-3">
          {[
            {
              icon: Sparkles,
              label: t('home.aiGenerate'),
              sub: t('home.aiGenerateSub'),
              to: '/create',
              color: 'from-violet-600/30 to-violet-800/20',
              border: 'border-violet-500/20',
              iconColor: 'text-violet-400',
            },
            {
              icon: Mic,
              label: t('nav.voiceStudio'),
              sub: t('home.recordUpload'),
              to: '/voice',
              color: 'from-pink-600/30 to-pink-800/20',
              border: 'border-pink-500/20',
              iconColor: 'text-pink-400',
            },
            {
              icon: TrendingUp,
              label: t('nav.production'),
              sub: t('home.productionSub'),
              to: '/production',
              color: 'from-cyan-600/30 to-cyan-800/20',
              border: 'border-cyan-500/20',
              iconColor: 'text-cyan-400',
            },
          ].map(({ icon: Icon, label, sub, to, color, border, iconColor }) => (
            <motion.button
              key={to}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className={`flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-br ${color} border ${border} text-left transition-all`}
              onClick={() => navigate(to)}
            >
              <div className="w-10 h-10 rounded-xl bg-black/30 flex items-center justify-center flex-shrink-0">
                <Icon className={`w-5 h-5 ${iconColor}`} aria-hidden="true" />
              </div>
              <div>
                <p className="text-white text-sm">{label}</p>
                <p className="text-gray-500 text-xs">{sub}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Genre filter */}
      <div className="px-8 mb-6">
        <div
          className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none"
          role="group"
          aria-label={t('home.genres')}
        >
          {GENRE_ITEMS.map(genre => (
            <button
              key={genre.value}
              type="button"
              onClick={() => setActiveGenre(genre.value)}
              aria-pressed={activeGenre === genre.value}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm transition-all ${
                activeGenre === genre.value
                  ? 'bg-violet-600 text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/10'
              }`}
            >
              {t(genre.labelKey)}
            </button>
          ))}
        </div>
      </div>

      {/* Song grid */}
      <div className="px-8 mb-8">
        <div className="flex items-center gap-2 mb-5">
          <TrendingUp className="w-4 h-4 text-violet-400" aria-hidden="true" />
          <h2 className="text-white">{t('home.trendingNow')}</h2>
        </div>
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ staggerChildren: 0.05 }}
        >
          {filtered.map((song, i) => (
            <motion.div
              key={song.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.3 }}
            >
              <SongCard song={song} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

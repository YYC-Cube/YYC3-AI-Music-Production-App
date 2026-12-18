/**
 * file: Library.tsx
 * description: 我的曲库 — 全部歌曲、我的创作与喜欢的音乐管理
 * author: YYC³ Team
 * version: v1.1.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [page],[react],[i18n],[library]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 展示用户保存与创作的歌曲，支持按视图、搜索、曲风筛选与多维度排序。
 *
 * details:
 * - 喜欢的歌曲从「我的创作 + 预置曲目」全集筛选，修复用户生成歌曲点赞后不显示的问题
 * - 「我的创作」视图排除预置种子曲目，语义与标签一致
 * - 排序补全 Recent 与 Liked 分支，修复死选项
 * - 去重改用 Map，避免 O(n²) 查找
 *
 * dependencies: react, lucide-react, motion/react, ../context/I18nContext, ../context/PlayerContext, ../components/SongCard, ../utils/format
 * exports: default Library
 * notes: 预置曲目的 id 区间为 '1'~'8'，以此区分用户创作内容。
 */

import { useMemo, useState } from 'react';
import {
  Library as LibIcon, Search, Grid, List, Heart, Clock, Music2, Download, Play, Pause,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { usePlayer, INITIAL_SONGS } from '../context/PlayerContext';
import { useI18n } from '../context/I18nContext';
import { SongCard } from '../components/SongCard';
import { formatDuration, formatPlays } from '../utils/format';

const SORT_OPTIONS = [
  { value: 'Recent', labelKey: 'library.sortRecent' },
  { value: 'Title A-Z', labelKey: 'library.sortTitle' },
  { value: 'Most Played', labelKey: 'library.sortMostPlayed' },
  { value: 'Liked', labelKey: 'library.sortLiked' },
] as const;

const FILTER_GENRES = [
  { value: 'All', labelKey: 'common.all' },
  { value: 'Electronic', labelKey: 'genres.Electronic' },
  { value: 'Hip Hop', labelKey: 'genres.HipHop' },
  { value: 'Pop', labelKey: 'genres.Pop' },
  { value: 'Rock', labelKey: 'genres.Rock' },
  { value: 'Jazz', labelKey: 'genres.Jazz' },
  { value: 'Synthwave', labelKey: 'genres.Synthwave' },
  { value: 'Lo-fi', labelKey: 'genres.Lofi' },
  { value: 'R&B', labelKey: 'genres.RnB' },
] as const;

type ViewMode = 'all' | 'created' | 'liked';

export default function Library() {
  const { mySongs, likedSongs, toggleLike, playSong, currentSong, isPlaying, togglePlay } = usePlayer();
  const { t } = useI18n();
  const [activeView, setActiveView] = useState<ViewMode>('all');
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<(typeof SORT_OPTIONS)[number]['value']>('Recent');
  const [filterGenre, setFilterGenre] = useState('All');

  const allSongs = useMemo(() => {
    const map = new Map<string, (typeof mySongs)[number]>();
    for (const song of [...mySongs, ...INITIAL_SONGS]) {
      if (!map.has(song.id)) map.set(song.id, song);
    }
    return [...map.values()];
  }, [mySongs]);

  /** 用户创作：排除预置种子曲目 */
  const createdSongs = useMemo(() => {
    const presetIds = new Set(INITIAL_SONGS.map(s => s.id));
    return mySongs.filter(s => !presetIds.has(s.id));
  }, [mySongs]);

  const likedSongsList = useMemo(
    () => allSongs.filter(s => likedSongs.includes(s.id)),
    [allSongs, likedSongs],
  );

  const viewSongs = activeView === 'liked'
    ? likedSongsList
    : activeView === 'created'
      ? createdSongs
      : allSongs;

  const filtered = useMemo(
    () => viewSongs.filter(s => {
      const q = search.trim().toLowerCase();
      const matchSearch = !q
        || s.title.toLowerCase().includes(q)
        || s.genre.toLowerCase().includes(q);
      const matchGenre = filterGenre === 'All' || s.genre === filterGenre;
      return matchSearch && matchGenre;
    }),
    [viewSongs, search, filterGenre],
  );

  const sorted = useMemo(() => {
    const list = [...filtered];
    switch (sortBy) {
      case 'Title A-Z':
        return list.sort((a, b) => a.title.localeCompare(b.title));
      case 'Most Played':
        return list.sort((a, b) => (b.plays || 0) - (a.plays || 0));
      case 'Liked':
        return list.sort((a, b) => (b.likes || 0) - (a.likes || 0));
      case 'Recent':
      default:
        return list.sort((a, b) =>
          (b.createdAt || '').localeCompare(a.createdAt || ''),
        );
    }
  }, [filtered, sortBy]);

  return (
    <div className="min-h-full px-8 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-600 to-orange-600 flex items-center justify-center">
            <LibIcon className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <h1 className="text-2xl text-white" style={{ fontWeight: 700 }}>{t('library.title')}</h1>
        </div>
        <p className="text-gray-500 text-sm ml-12">{t('library.subtitle')}</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { icon: Music2, label: t('library.statCreated'), count: createdSongs.length, color: 'text-violet-400', bg: 'bg-violet-600/10', border: 'border-violet-500/20' },
          { icon: Heart, label: t('library.statLiked'), count: likedSongs.length, color: 'text-pink-400', bg: 'bg-pink-600/10', border: 'border-pink-500/20' },
          { icon: Clock, label: t('library.statTotal'), count: allSongs.length, color: 'text-cyan-400', bg: 'bg-cyan-600/10', border: 'border-cyan-500/20' },
        ].map(({ icon: Icon, label, count, color, bg, border }) => (
          <div key={label} className={`flex items-center gap-3 p-4 rounded-2xl ${bg} border ${border}`}>
            <Icon className={`w-5 h-5 ${color}`} aria-hidden="true" />
            <div>
              <p className="text-white text-lg" style={{ fontWeight: 700 }}>{count}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* View tabs */}
      <div
        className="flex items-center gap-1 mb-5 bg-white/5 rounded-xl p-1 w-fit border border-white/5"
        role="tablist"
        aria-label={t('library.title')}
      >
        {([
          { id: 'all', label: t('library.tabAll') },
          { id: 'created', label: t('library.tabCreated') },
          { id: 'liked', label: t('library.tabLiked') },
        ] as const).map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeView === id}
            onClick={() => setActiveView(id)}
            className={`px-4 py-2 rounded-lg text-sm transition-all ${activeView === id ? 'bg-violet-600 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('library.searchPlaceholder')}
            aria-label={t('library.searchPlaceholder')}
            className="w-full bg-[#111120] border border-white/5 rounded-xl pl-9 pr-4 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-violet-500/50 transition-colors"
          />
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as typeof sortBy)}
            aria-label={t('library.colActions')}
            className="bg-[#111120] border border-white/5 rounded-xl px-3 py-2.5 text-sm text-gray-400 focus:outline-none focus:border-violet-500/50 flex items-center gap-2"
          >
            {SORT_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{t(o.labelKey)}</option>
            ))}
          </select>
          <div className="flex bg-[#111120] border border-white/5 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setLayout('grid')}
              aria-label={t('library.layoutGrid')}
              aria-pressed={layout === 'grid'}
              className={`p-1.5 rounded-lg transition-colors ${layout === 'grid' ? 'bg-violet-600/20 text-violet-400' : 'text-gray-600 hover:text-gray-300'}`}
            >
              <Grid className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setLayout('list')}
              aria-label={t('library.layoutList')}
              aria-pressed={layout === 'list'}
              className={`p-1.5 rounded-lg transition-colors ${layout === 'list' ? 'bg-violet-600/20 text-violet-400' : 'text-gray-600 hover:text-gray-300'}`}
            >
              <List className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Genre filter */}
      <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-1" role="group" aria-label={t('home.genres')}>
        {FILTER_GENRES.map(g => (
          <button
            key={g.value}
            type="button"
            aria-pressed={filterGenre === g.value}
            onClick={() => setFilterGenre(g.value)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs transition-all ${filterGenre === g.value ? 'bg-violet-600 text-white' : 'bg-white/5 text-gray-500 hover:bg-white/10 border border-white/5'}`}
          >
            {t(g.labelKey)}
          </button>
        ))}
      </div>

      {/* Songs */}
      <AnimatePresence mode="wait">
        {sorted.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
            <Music2 className="w-12 h-12 text-gray-800 mx-auto mb-3" aria-hidden="true" />
            <p className="text-gray-600 text-sm">{t('library.noSongs')}</p>
            <p className="text-gray-700 text-xs mt-1">
              {activeView === 'liked' ? t('library.noSongsLiked') : t('library.noSongsCreate')}
            </p>
          </motion.div>
        ) : layout === 'grid' ? (
          <motion.div
            key="grid"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          >
            {sorted.map((song, i) => (
              <motion.div key={song.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <SongCard song={song} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div key="list" className="bg-[#111120] rounded-2xl border border-white/5 overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="grid grid-cols-[40px_1fr_120px_80px_80px_100px] gap-4 px-4 py-2 border-b border-white/5 text-[10px] text-gray-600 uppercase tracking-wider">
              <span>#</span>
              <span>{t('library.colTitle')}</span>
              <span>{t('library.colGenre')}</span>
              <span>{t('library.colPlays')}</span>
              <span>{t('library.colDuration')}</span>
              <span className="text-right">{t('library.colActions')}</span>
            </div>
            {sorted.map((song, i) => {
              const isActive = currentSong?.id === song.id;
              const isCurrentlyPlaying = isActive && isPlaying;
              const isLiked = likedSongs.includes(song.id);
              return (
                <motion.div
                  key={song.id}
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }}
                  className="grid grid-cols-[40px_1fr_120px_80px_80px_100px] gap-4 items-center px-4 py-3 border-b border-white/5 last:border-0 hover:bg-white/5 group transition-colors"
                >
                  <div className="flex items-center justify-center">
                    <span className={`text-sm group-hover:hidden ${isActive ? 'text-violet-400' : 'text-gray-600'}`}>{i + 1}</span>
                    <button
                      type="button"
                      className="hidden group-hover:flex items-center justify-center w-5 h-5"
                      onClick={() => isActive ? togglePlay() : playSong(song)}
                      aria-label={`${isCurrentlyPlaying ? t('player.pause') : t('player.play')}: ${song.title}`}
                    >
                      {isCurrentlyPlaying
                        ? <Pause className="w-4 h-4 text-white" aria-hidden="true" />
                        : <Play className="w-4 h-4 text-white ml-0.5" aria-hidden="true" />}
                    </button>
                  </div>
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={song.coverUrl} alt={song.title} className="w-9 h-9 rounded-lg object-cover flex-shrink-0" />
                    <div className="min-w-0">
                      <p className={`text-sm truncate ${isActive ? 'text-violet-400' : 'text-white'}`}>{song.title}</p>
                      <p className="text-xs text-gray-600 truncate">{song.mood}</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">{song.genre}</span>
                  <span className="text-xs text-gray-600">{formatPlays(song.plays)}</span>
                  <span className="text-xs text-gray-600 tabular-nums">{formatDuration(song.duration)}</span>
                  <div className="flex items-center gap-1.5 justify-end">
                    <button
                      type="button"
                      onClick={() => toggleLike(song.id)}
                      aria-label={`${t('player.like')}: ${song.title}`}
                      aria-pressed={isLiked}
                      className={`p-1.5 rounded-lg hover:bg-white/5 transition-colors ${isLiked ? 'text-pink-500' : 'text-gray-600 hover:text-pink-400'}`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-pink-500' : ''}`} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`${t('common.download')}: ${song.title}`}
                      className="p-1.5 rounded-lg hover:bg-white/5 text-gray-600 hover:text-gray-300 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

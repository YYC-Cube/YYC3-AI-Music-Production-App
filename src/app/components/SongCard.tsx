/**
 * file: SongCard.tsx
 * description: 歌曲卡片 — 网格卡片与侧边栏紧凑条目两种形态
 * author: YYC³ Team
 * version: v1.1.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [component],[react],[i18n],[card]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 渲染歌曲卡片，支持网格模式（封面、播放、收藏、更多菜单）与紧凑模式（列表条目）。
 *
 * details:
 * - 文案走 useI18n，支持中英双语
 * - 所有纯图标按钮补齐 aria-label，弹出菜单补 aria-haspopup / aria-expanded
 * - 时长与播放量格式化统一复用 utils/format
 *
 * dependencies: react, lucide-react, motion/react, ../context/I18nContext, ../context/PlayerContext, ../utils/format
 * exports: SongCard
 * notes: 紧凑模式用于侧边栏「最近播放」列表。
 */

import { useState } from 'react';
import { Play, Pause, Heart, MoreHorizontal, Plus, Share2, Download } from 'lucide-react';
import { motion } from 'motion/react';
import { usePlayer, type Song } from '../context/PlayerContext';
import { useI18n } from '../context/I18nContext';
import { formatDuration, formatPlays } from '../utils/format';

interface SongCardProps {
  song: Song;
  compact?: boolean;
}

export function SongCard({ song, compact }: SongCardProps) {
  const { currentSong, isPlaying, playSong, togglePlay, likedSongs, toggleLike, addToLibrary } = usePlayer();
  const { t } = useI18n();
  const [showMenu, setShowMenu] = useState(false);
  const [hovered, setHovered] = useState(false);

  const isActive = currentSong?.id === song.id;
  const isCurrentlyPlaying = isActive && isPlaying;
  const isLiked = likedSongs.includes(song.id);

  const handlePlay = () => {
    if (isActive) togglePlay();
    else playSong(song);
  };

  if (compact) {
    return (
      <motion.div
        className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 group transition-colors cursor-pointer"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={handlePlay}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handlePlay();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`${isCurrentlyPlaying ? t('player.pause') : t('player.play')}: ${song.title}`}
        whileHover={{ x: 2 }}
      >
        <div className="relative flex-shrink-0">
          <img src={song.coverUrl} alt="" className="w-10 h-10 rounded-lg object-cover" />
          {(hovered || isActive) && (
            <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
              {isCurrentlyPlaying ? (
                <Pause className="w-4 h-4 text-white" aria-hidden="true" />
              ) : (
                <Play className="w-4 h-4 text-white" aria-hidden="true" />
              )}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm truncate ${isActive ? 'text-violet-400' : 'text-white'}`}>{song.title}</p>
          <p className="text-xs text-gray-500 truncate">{song.genre}</p>
        </div>
        {isCurrentlyPlaying && (
          <div className="flex items-center gap-[2px]" aria-hidden="true">
            {[0, 1, 2].map(i => (
              <div key={i} className="w-[2px] rounded-full bg-violet-400" style={{
                height: '12px',
                animation: `waveBar 0.6s ease-in-out ${i * 0.1}s infinite alternate`,
              }} />
            ))}
          </div>
        )}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`relative group rounded-2xl overflow-hidden cursor-pointer ${isActive ? 'ring-2 ring-violet-500' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setShowMenu(false); }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      {/* Cover */}
      <div className="relative aspect-square">
        <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover" />
        <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-300 ${hovered ? 'opacity-100' : 'opacity-60'}`} />

        {/* AI Badge */}
        {song.isAIGenerated && (
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs bg-violet-600/80 text-white backdrop-blur-sm">
            {t('songCard.aiGenerated')}
          </div>
        )}

        {/* Play button */}
        <motion.button
          type="button"
          className={`absolute bottom-3 right-3 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${isActive ? 'bg-violet-500 opacity-100' : 'bg-white opacity-0 group-hover:opacity-100'}`}
          onClick={handlePlay}
          aria-label={`${isCurrentlyPlaying ? t('player.pause') : t('player.play')}: ${song.title}`}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          {isCurrentlyPlaying ? (
            <Pause className="w-5 h-5 text-black" aria-hidden="true" />
          ) : (
            <Play className="w-5 h-5 text-black ml-0.5" aria-hidden="true" />
          )}
        </motion.button>

        {/* Heart */}
        <motion.button
          type="button"
          className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all ${isLiked ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} bg-black/40 backdrop-blur-sm`}
          onClick={(e) => { e.stopPropagation(); toggleLike(song.id); }}
          aria-label={`${t('player.like')}: ${song.title}`}
          aria-pressed={isLiked}
          whileTap={{ scale: 0.8 }}
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-pink-500 text-pink-500' : 'text-white'}`} aria-hidden="true" />
        </motion.button>
      </div>

      {/* Info */}
      <div className="p-3 bg-[#1a1a2e]">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className={`truncate text-sm ${isActive ? 'text-violet-400' : 'text-white'}`}>{song.title}</p>
            <p className="text-xs text-gray-500 truncate mt-0.5">
              {song.genre} • {formatDuration(song.duration)}
            </p>
          </div>
          <div className="relative flex-shrink-0">
            <button
              type="button"
              className="p-1 rounded-lg hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
              aria-label={`${t('common.share')} · ${song.title}`}
              aria-haspopup="menu"
              aria-expanded={showMenu}
            >
              <MoreHorizontal className="w-4 h-4 text-gray-400" aria-hidden="true" />
            </button>
            {showMenu && (
              <div
                role="menu"
                className="absolute right-0 top-8 w-44 bg-[#252540] border border-white/10 rounded-xl shadow-2xl z-50 py-1"
              >
                {[
                  { icon: Plus, label: t('common.addToLibrary'), action: () => { addToLibrary(song); setShowMenu(false); } },
                  { icon: Share2, label: t('common.share'), action: () => setShowMenu(false) },
                  { icon: Download, label: t('common.download'), action: () => setShowMenu(false) },
                ].map(({ icon: Icon, label, action }) => (
                  <button
                    key={label}
                    type="button"
                    role="menuitem"
                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
                    onClick={action}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 mt-2">
          <span className="text-xs text-gray-600">
            {t('songCard.plays', { count: formatPlays(song.plays) })}
          </span>
          <span className="text-xs text-gray-600">{t('songCard.likes', { count: formatPlays(song.likes) })}</span>
        </div>
      </div>
    </motion.div>
  );
}

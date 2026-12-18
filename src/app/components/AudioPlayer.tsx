/**
 * file: AudioPlayer.tsx
 * description: 底部播放条 — 曲目信息、播放控制、进度与音量
 * author: YYC³ Team
 * version: v1.1.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [component],[react],[i18n],[audio]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 固定在底部的全局播放条，提供播放控制、进度拖拽、音量调节与波形展开。
 *
 * details:
 * - 进度与音量改用 input[type=range]，天然支持键盘操作与读屏
 * - 所有纯图标按钮补齐 aria-label 与 aria-pressed
 * - 文案走 useI18n，支持中英双语
 *
 * dependencies: react, lucide-react, motion/react, ../context/I18nContext, ../context/PlayerContext, ./WaveformVisualizer
 * exports: AudioPlayer
 * notes: 波形展开态与播放条共享 currentTime，展开不重置进度。
 */

import { useState } from 'react';
import {
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX,
  Shuffle, Repeat, Heart, ListMusic, Maximize2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { usePlayer } from '../context/PlayerContext';
import { useI18n } from '../context/I18nContext';
import { WaveformVisualizer } from './WaveformVisualizer';
import { formatDuration } from '../utils/format';

export function AudioPlayer() {
  const {
    currentSong, isPlaying, currentTime, volume,
    setCurrentTime, setVolume, togglePlay, nextSong, prevSong,
    likedSongs, toggleLike,
  } = usePlayer();
  const { t } = useI18n();

  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const duration = currentSong?.duration ?? 0;
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const isLiked = currentSong ? likedSongs.includes(currentSong.id) : false;

  if (!currentSong) return null;

  const effectiveVolume = isMuted ? 0 : volume;

  return (
    <motion.div
      className="fixed bottom-0 left-0 right-0 z-50"
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', damping: 20 }}
    >
      {/* Expanded view */}
      {expanded && (
        <motion.div
          className="bg-[#0d0d1a]/95 backdrop-blur-xl border-t border-white/5 px-8 py-6"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
        >
          <div className="max-w-3xl mx-auto">
            <WaveformVisualizer isPlaying={isPlaying} progress={progress} height={80} bars={80} color="#8b5cf6" />
          </div>
        </motion.div>
      )}

      {/* Main player bar */}
      <div className="bg-[#0a0a14]/95 backdrop-blur-xl border-t border-white/5 px-4 py-3 flex items-center gap-4">
        {/* Song info */}
        <div className="flex items-center gap-3 w-72 flex-shrink-0">
          <motion.div whileHover={{ scale: 1.05 }} className="relative flex-shrink-0">
            <img
              src={currentSong.coverUrl}
              alt={currentSong.title}
              className="w-12 h-12 rounded-lg object-cover"
            />
            {isPlaying && (
              <div className="absolute inset-0 rounded-lg border-2 border-violet-500 animate-pulse" />
            )}
          </motion.div>
          <div className="min-w-0">
            <p className="text-white text-sm truncate">{currentSong.title}</p>
            <p className="text-gray-500 text-xs truncate">{currentSong.genre}</p>
          </div>
          <button
            type="button"
            className="flex-shrink-0 ml-1"
            onClick={() => toggleLike(currentSong.id)}
            aria-label={`${t('player.like')}: ${currentSong.title}`}
            aria-pressed={isLiked}
          >
            <Heart
              className={`w-4 h-4 transition-colors ${isLiked ? 'fill-pink-500 text-pink-500' : 'text-gray-600 hover:text-pink-400'}`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Center controls */}
        <div className="flex-1 flex flex-col items-center gap-2">
          {/* Buttons */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsShuffle(!isShuffle)}
              aria-label={t('player.shuffle')}
              aria-pressed={isShuffle}
              className={`transition-colors ${isShuffle ? 'text-violet-400' : 'text-gray-600 hover:text-gray-300'}`}
            >
              <Shuffle className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={prevSong}
              aria-label={t('player.previous')}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <SkipBack className="w-5 h-5" aria-hidden="true" />
            </button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={togglePlay}
              aria-label={isPlaying ? t('player.pause') : t('player.play')}
              className="w-10 h-10 rounded-full bg-violet-600 hover:bg-violet-500 flex items-center justify-center transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 text-white" aria-hidden="true" />
              ) : (
                <Play className="w-5 h-5 text-white ml-0.5" aria-hidden="true" />
              )}
            </motion.button>
            <button
              type="button"
              onClick={nextSong}
              aria-label={t('player.next')}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <SkipForward className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setIsRepeat(!isRepeat)}
              aria-label={t('player.repeat')}
              aria-pressed={isRepeat}
              className={`transition-colors ${isRepeat ? 'text-violet-400' : 'text-gray-600 hover:text-gray-300'}`}
            >
              <Repeat className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Progress */}
          <div className="flex items-center gap-3 w-full max-w-xl">
            <span className="text-xs text-gray-600 w-8 text-right tabular-nums">
              {formatDuration(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration}
              step={1}
              value={Math.min(currentTime, duration)}
              onChange={(e) => setCurrentTime(Number(e.target.value))}
              aria-label={t('player.progress')}
              className="flex-1 h-1 bg-white/10 rounded-full cursor-pointer appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-violet-500/50"
              style={{
                background: `linear-gradient(to right, #8b5cf6 0%, #a78bfa ${progress}%, rgba(255,255,255,0.1) ${progress}%)`,
              }}
            />
            <span className="text-xs text-gray-600 w-8 tabular-nums">{formatDuration(duration)}</span>
          </div>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-3 w-52 justify-end flex-shrink-0">
          <button
            type="button"
            aria-label={t('player.playlist')}
            className="text-gray-600 hover:text-gray-300 transition-colors"
          >
            <ListMusic className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setIsMuted(!isMuted)}
            aria-label={isMuted ? t('player.unmute') : t('player.mute')}
            aria-pressed={isMuted}
            className="text-gray-600 hover:text-gray-300 transition-colors"
          >
            {effectiveVolume === 0
              ? <VolumeX className="w-4 h-4" aria-hidden="true" />
              : <Volume2 className="w-4 h-4" aria-hidden="true" />}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={effectiveVolume}
            onChange={(e) => {
              setVolume(Number(e.target.value));
              setIsMuted(false);
            }}
            aria-label={t('player.volume')}
            className="w-24 h-1 bg-white/10 rounded-full cursor-pointer appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
            style={{
              background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${effectiveVolume}%, rgba(255,255,255,0.1) ${effectiveVolume}%)`,
            }}
          />
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            aria-label={expanded ? t('player.collapse') : t('player.expand')}
            aria-expanded={expanded}
            className="text-gray-600 hover:text-gray-300 transition-colors"
          >
            <Maximize2 className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

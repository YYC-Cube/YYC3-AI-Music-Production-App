import { useState, useEffect } from 'react';
import {
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX,
  Shuffle, Repeat, Heart, ListMusic, Maximize2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { usePlayer } from '../context/PlayerContext';
import { WaveformVisualizer } from './WaveformVisualizer';

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export function AudioPlayer() {
  const {
    currentSong, isPlaying, currentTime, volume,
    setCurrentTime, setVolume, togglePlay, nextSong, prevSong,
    likedSongs, toggleLike,
  } = usePlayer();

  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const progress = currentSong ? (currentTime / currentSong.duration) * 100 : 0;
  const isLiked = currentSong ? likedSongs.includes(currentSong.id) : false;

  if (!currentSong) return null;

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
            className="flex-shrink-0 ml-1"
            onClick={() => currentSong && toggleLike(currentSong.id)}
          >
            <Heart className={`w-4 h-4 transition-colors ${isLiked ? 'fill-pink-500 text-pink-500' : 'text-gray-600 hover:text-pink-400'}`} />
          </button>
        </div>

        {/* Center controls */}
        <div className="flex-1 flex flex-col items-center gap-2">
          {/* Buttons */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsShuffle(!isShuffle)}
              className={`transition-colors ${isShuffle ? 'text-violet-400' : 'text-gray-600 hover:text-gray-300'}`}
            >
              <Shuffle className="w-4 h-4" />
            </button>
            <button onClick={prevSong} className="text-gray-400 hover:text-white transition-colors">
              <SkipBack className="w-5 h-5" />
            </button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={togglePlay}
              className="w-10 h-10 rounded-full bg-violet-600 hover:bg-violet-500 flex items-center justify-center transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 text-white" />
              ) : (
                <Play className="w-5 h-5 text-white ml-0.5" />
              )}
            </motion.button>
            <button onClick={nextSong} className="text-gray-400 hover:text-white transition-colors">
              <SkipForward className="w-5 h-5" />
            </button>
            <button
              onClick={() => setIsRepeat(!isRepeat)}
              className={`transition-colors ${isRepeat ? 'text-violet-400' : 'text-gray-600 hover:text-gray-300'}`}
            >
              <Repeat className="w-4 h-4" />
            </button>
          </div>

          {/* Progress */}
          <div className="flex items-center gap-3 w-full max-w-xl">
            <span className="text-xs text-gray-600 w-8 text-right">{formatTime(currentTime)}</span>
            <div
              className="flex-1 h-1 bg-white/10 rounded-full cursor-pointer relative group"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const pct = x / rect.width;
                setCurrentTime(Math.floor(pct * currentSong.duration));
              }}
            >
              <div
                className="h-full bg-gradient-to-r from-violet-600 to-violet-400 rounded-full relative"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white opacity-0 group-hover:opacity-100 transition-opacity -translate-x-0.5 shadow-lg shadow-violet-500/50" />
              </div>
            </div>
            <span className="text-xs text-gray-600 w-8">{formatTime(currentSong.duration)}</span>
          </div>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-3 w-52 justify-end flex-shrink-0">
          <button className="text-gray-600 hover:text-gray-300 transition-colors">
            <ListMusic className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="text-gray-600 hover:text-gray-300 transition-colors"
          >
            {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <div
            className="w-24 h-1 bg-white/10 rounded-full cursor-pointer relative group"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - rect.left;
              setVolume(Math.round((x / rect.width) * 100));
            }}
          >
            <div
              className="h-full bg-violet-500 rounded-full relative"
              style={{ width: `${isMuted ? 0 : volume}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white opacity-0 group-hover:opacity-100 transition-opacity -translate-x-0.5" />
            </div>
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-gray-600 hover:text-gray-300 transition-colors"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

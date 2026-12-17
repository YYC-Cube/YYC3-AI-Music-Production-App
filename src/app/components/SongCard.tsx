import { useState } from 'react';
import { Play, Pause, Heart, MoreHorizontal, Plus, Share2, Download } from 'lucide-react';
import { motion } from 'motion/react';
import { usePlayer, Song } from '../context/PlayerContext';

interface SongCardProps {
  song: Song;
  showIndex?: boolean;
  index?: number;
  compact?: boolean;
}

function formatDuration(seconds: number) {
  if (seconds >= 3600) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}:${String(m).padStart(2, '0')}:00`;
  }
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatPlays(n?: number) {
  if (!n) return '0';
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
  return String(n);
}

export function SongCard({ song, showIndex, index, compact }: SongCardProps) {
  const { currentSong, isPlaying, playSong, togglePlay, likedSongs, toggleLike, addToLibrary } = usePlayer();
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
        whileHover={{ x: 2 }}
      >
        <div className="relative flex-shrink-0">
          <img src={song.coverUrl} alt={song.title} className="w-10 h-10 rounded-lg object-cover" />
          {(hovered || isActive) && (
            <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
              {isCurrentlyPlaying ? (
                <Pause className="w-4 h-4 text-white" />
              ) : (
                <Play className="w-4 h-4 text-white" />
              )}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm truncate ${isActive ? 'text-violet-400' : 'text-white'}`}>{song.title}</p>
          <p className="text-xs text-gray-500 truncate">{song.genre}</p>
        </div>
        {isCurrentlyPlaying && (
          <div className="flex items-center gap-[2px]">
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
            AI
          </div>
        )}

        {/* Play button */}
        <motion.button
          className={`absolute bottom-3 right-3 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${isActive ? 'bg-violet-500 opacity-100' : 'bg-white opacity-0 group-hover:opacity-100'}`}
          onClick={handlePlay}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          {isCurrentlyPlaying ? (
            <Pause className="w-5 h-5 text-black" />
          ) : (
            <Play className="w-5 h-5 text-black ml-0.5" />
          )}
        </motion.button>

        {/* Heart */}
        <motion.button
          className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all ${isLiked ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} bg-black/40 backdrop-blur-sm`}
          onClick={(e) => { e.stopPropagation(); toggleLike(song.id); }}
          whileTap={{ scale: 0.8 }}
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-pink-500 text-pink-500' : 'text-white'}`} />
        </motion.button>
      </div>

      {/* Info */}
      <div className="p-3 bg-[#1a1a2e]">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className={`truncate text-sm ${isActive ? 'text-violet-400' : 'text-white'}`}>{song.title}</p>
            <p className="text-xs text-gray-500 truncate mt-0.5">{song.genre} • {formatDuration(song.duration)}</p>
          </div>
          <div className="relative flex-shrink-0">
            <button
              className="p-1 rounded-lg hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
            >
              <MoreHorizontal className="w-4 h-4 text-gray-400" />
            </button>
            {showMenu && (
              <div className="absolute right-0 top-8 w-44 bg-[#252540] border border-white/10 rounded-xl shadow-2xl z-50 py-1">
                {[
                  { icon: Plus, label: 'Add to Library', action: () => { addToLibrary(song); setShowMenu(false); } },
                  { icon: Share2, label: 'Share', action: () => setShowMenu(false) },
                  { icon: Download, label: 'Download', action: () => setShowMenu(false) },
                ].map(({ icon: Icon, label, action }) => (
                  <button key={label} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors" onClick={action}>
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 mt-2">
          <span className="text-xs text-gray-600">{formatPlays(song.plays)} plays</span>
          <span className="text-xs text-gray-600">♥ {formatPlays(song.likes)}</span>
        </div>
      </div>
    </motion.div>
  );
}

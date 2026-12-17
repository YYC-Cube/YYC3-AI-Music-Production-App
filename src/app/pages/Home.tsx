import { useState } from 'react';
import { Play, Pause, TrendingUp, Sparkles, Mic } from 'lucide-react';
import { motion } from 'motion/react';
import { usePlayer, INITIAL_SONGS } from '../context/PlayerContext';
import { SongCard } from '../components/SongCard';
import { useNavigate } from 'react-router';

const GENRES = ['All', 'Electronic', 'Hip Hop', 'Synthwave', 'Jazz', 'Rock', 'Pop', 'Lo-fi', 'R&B'];

const FEATURED = INITIAL_SONGS[2]; // Retro Drive

export default function Home() {
  const [activeGenre, setActiveGenre] = useState('All');
  const { currentSong, isPlaying, playSong, togglePlay } = usePlayer();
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
          <img src={FEATURED.coverUrl} alt="Featured" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-b from-violet-900/40 via-[#0a0a12]/60 to-[#0a0a12]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a12] via-transparent to-[#0a0a12]" />
        </div>
        <div className="relative px-8 pt-10 pb-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-4 h-4 text-violet-400" />
              <span className="text-violet-400 text-sm uppercase tracking-widest">Featured Today</span>
            </div>
            <h1 className="text-5xl text-white mb-3 tracking-tight" style={{ fontWeight: 700 }}>
              {FEATURED.title}
            </h1>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-sm text-violet-400 px-2 py-0.5 rounded-full bg-violet-500/20 border border-violet-500/30">{FEATURED.genre}</span>
              <span className="text-sm text-gray-500">{FEATURED.mood}</span>
              <span className="text-sm text-gray-600">•</span>
              <span className="text-sm text-gray-500">3:45</span>
            </div>
            <div className="flex items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="flex items-center gap-2 px-6 py-3 rounded-full bg-violet-600 hover:bg-violet-500 text-white transition-colors"
                onClick={() => isFeaturedPlaying ? togglePlay() : playSong(FEATURED)}
              >
                {isFeaturedPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                {isFeaturedPlaying ? 'Pause' : 'Play Now'}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-white/15 text-white transition-colors border border-white/10"
                onClick={() => navigate('/create')}
              >
                <Sparkles className="w-4 h-4 text-violet-400" />
                Create Similar
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="px-8 mb-8">
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: Sparkles, label: 'AI Generate', sub: 'Create from prompt', to: '/create', color: 'from-violet-600/30 to-violet-800/20', border: 'border-violet-500/20', iconColor: 'text-violet-400' },
            { icon: Mic, label: 'Voice Studio', sub: 'Record & upload', to: '/voice', color: 'from-pink-600/30 to-pink-800/20', border: 'border-pink-500/20', iconColor: 'text-pink-400' },
            { icon: TrendingUp, label: 'Production', sub: 'AI & Manual mixing', to: '/production', color: 'from-cyan-600/30 to-cyan-800/20', border: 'border-cyan-500/20', iconColor: 'text-cyan-400' },
          ].map(({ icon: Icon, label, sub, to, color, border, iconColor }) => (
            <motion.button
              key={label}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className={`flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-br ${color} border ${border} text-left transition-all`}
              onClick={() => navigate(to)}
            >
              <div className={`w-10 h-10 rounded-xl bg-black/30 flex items-center justify-center flex-shrink-0`}>
                <Icon className={`w-5 h-5 ${iconColor}`} />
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
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {GENRES.map(genre => (
            <button
              key={genre}
              onClick={() => setActiveGenre(genre)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm transition-all ${
                activeGenre === genre
                  ? 'bg-violet-600 text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/10'
              }`}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* Song grid */}
      <div className="px-8 mb-8">
        <div className="flex items-center gap-2 mb-5">
          <TrendingUp className="w-4 h-4 text-violet-400" />
          <h2 className="text-white">Trending Now</h2>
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
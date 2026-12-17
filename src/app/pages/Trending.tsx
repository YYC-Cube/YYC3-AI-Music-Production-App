import { useState } from 'react';
import { TrendingUp, Flame, Clock, Globe, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { INITIAL_SONGS } from '../context/PlayerContext';
import { SongCard } from '../components/SongCard';
import { usePlayer } from '../context/PlayerContext';

const PERIODS = ['Today', 'This Week', 'This Month', 'All Time'];
const REGIONS = ['Global', 'US', 'Europe', 'Asia', 'Latin'];

function formatPlays(n?: number) {
  if (!n) return '0';
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
  return String(n);
}

export default function Trending() {
  const [period, setPeriod] = useState('This Week');
  const [region, setRegion] = useState('Global');
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayer();

  const sorted = [...INITIAL_SONGS].sort((a, b) => (b.plays || 0) - (a.plays || 0));
  const top3 = sorted.slice(0, 3);
  const rest = sorted.slice(3);

  return (
    <div className="min-h-full px-8 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-600 to-red-600 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl text-white" style={{ fontWeight: 700 }}>Trending</h1>
        </div>
        <p className="text-gray-500 text-sm ml-12">Most played AI-generated tracks right now</p>
      </motion.div>

      {/* Filters */}
      <div className="flex items-center gap-4 mb-8">
        <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1 border border-white/5">
          {PERIODS.map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-all flex items-center gap-1.5 ${period === p ? 'bg-orange-600 text-white' : 'text-gray-400 hover:text-white'}`}>
              {p === 'Today' && <Flame className="w-3 h-3" />}
              {p}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1 border border-white/5">
          {REGIONS.map(r => (
            <button key={r} onClick={() => setRegion(r)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-all ${region === r ? 'bg-orange-600/20 text-orange-300 border border-orange-500/30' : 'text-gray-500 hover:text-white'}`}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 podium */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-2 mb-4">
          <Star className="w-4 h-4 text-orange-400" />
          <h2 className="text-white text-sm">Top Charts</h2>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {top3.map((song, i) => {
            const isActive = currentSong?.id === song.id;
            const medals = ['🥇', '🥈', '🥉'];
            const rankColors = ['from-yellow-600/30 to-yellow-800/20 border-yellow-500/30', 'from-gray-500/20 to-gray-700/20 border-gray-500/20', 'from-orange-700/20 to-orange-900/20 border-orange-600/20'];
            return (
              <motion.div
                key={song.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`relative rounded-2xl bg-gradient-to-br ${rankColors[i]} border p-4 ${isActive ? 'ring-2 ring-violet-500' : ''}`}
                style={{ marginTop: i === 0 ? 0 : i === 1 ? 16 : 32 }}
              >
                <div className="absolute -top-3 left-4 text-2xl">{medals[i]}</div>
                <div className="flex items-center gap-3 mt-2">
                  <img src={song.coverUrl} alt={song.title} className="w-14 h-14 rounded-xl object-cover" />
                  <div className="min-w-0">
                    <p className="text-sm text-white truncate">{song.title}</p>
                    <p className="text-xs text-gray-500">{song.genre}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div>
                    <p className="text-lg text-white" style={{ fontWeight: 700 }}>{formatPlays(song.plays)}</p>
                    <p className="text-[10px] text-gray-600">plays</p>
                  </div>
                  <button
                    onClick={() => isActive ? togglePlay() : playSong(song)}
                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                  >
                    {isActive && isPlaying ? (
                      <span className="flex gap-0.5 items-end h-4">
                        {[0,1,2].map(j => <div key={j} className="w-[3px] rounded-sm bg-violet-400" style={{ height: '8px', animation: `waveBar 0.5s ease-in-out ${j * 0.1}s infinite alternate` }} />)}
                      </span>
                    ) : (
                      <TrendingUp className="w-4 h-4 text-white" />
                    )}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Rest of list */}
      <div className="bg-[#111120] rounded-2xl border border-white/5 overflow-hidden">
        <div className="flex items-center gap-2 p-4 border-b border-white/5">
          <Globe className="w-4 h-4 text-gray-500" />
          <h3 className="text-sm text-gray-400">All Trending</h3>
        </div>
        {rest.map((song, i) => {
          const isActive = currentSong?.id === song.id;
          return (
            <motion.div
              key={song.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center gap-4 px-4 py-3 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors group cursor-pointer"
              onClick={() => isActive ? togglePlay() : playSong(song)}
            >
              <div className="flex items-center justify-center w-6">
                <span className={`text-sm ${isActive ? 'text-violet-400' : 'text-gray-600'}`}>{i + 4}</span>
              </div>
              <img src={song.coverUrl} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className={`text-sm truncate ${isActive ? 'text-violet-400' : 'text-white'}`}>{song.title}</p>
                <p className="text-xs text-gray-500">{song.genre} • {song.mood}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-white">{formatPlays(song.plays)}</p>
                <p className="text-[10px] text-gray-600">plays</p>
              </div>
              <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-orange-600 to-red-500 rounded-full"
                  style={{ width: `${((song.plays || 0) / 900000) * 100}%` }}
                />
              </div>
              <TrendingUp className={`w-4 h-4 flex-shrink-0 ${i < 2 ? 'text-green-500' : 'text-gray-700'}`} />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

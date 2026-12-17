import { useState } from 'react';
import { Library as LibIcon, Search, SortAsc, Grid, List, Heart, Clock, Music2, Download, Trash2, Play, Pause } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { usePlayer, INITIAL_SONGS, Song } from '../context/PlayerContext';
import { SongCard } from '../components/SongCard';

const SORT_OPTIONS = ['Recent', 'Title A-Z', 'Most Played', 'Liked'];
const FILTER_GENRES = ['All', 'Electronic', 'Hip Hop', 'Pop', 'Rock', 'Jazz', 'Synthwave', 'Lo-fi', 'R&B'];

function formatDur(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

function formatPlays(n?: number) {
  if (!n) return '0';
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
  return String(n);
}

export default function Library() {
  const { mySongs, likedSongs, toggleLike, playSong, currentSong, isPlaying, togglePlay } = usePlayer();
  const [activeView, setActiveView] = useState<'all' | 'created' | 'liked'>('all');
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('Recent');
  const [filterGenre, setFilterGenre] = useState('All');

  const likedSongsList = INITIAL_SONGS.filter(s => likedSongs.includes(s.id));

  const allSongs = activeView === 'liked'
    ? likedSongsList
    : activeView === 'created'
    ? mySongs
    : [...mySongs, ...INITIAL_SONGS].filter((s, i, arr) => arr.findIndex(x => x.id === s.id) === i);

  const filtered = allSongs.filter(s => {
    const matchSearch = !search || s.title.toLowerCase().includes(search.toLowerCase()) || s.genre.toLowerCase().includes(search.toLowerCase());
    const matchGenre = filterGenre === 'All' || s.genre === filterGenre;
    return matchSearch && matchGenre;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'Title A-Z') return a.title.localeCompare(b.title);
    if (sortBy === 'Most Played') return (b.plays || 0) - (a.plays || 0);
    return 0;
  });

  return (
    <div className="min-h-full px-8 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-600 to-orange-600 flex items-center justify-center">
            <LibIcon className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl text-white" style={{ fontWeight: 700 }}>My Library</h1>
        </div>
        <p className="text-gray-500 text-sm ml-12">Your saved songs, created tracks, and liked music</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { icon: Music2, label: 'Created', count: mySongs.length, color: 'text-violet-400', bg: 'bg-violet-600/10', border: 'border-violet-500/20' },
          { icon: Heart, label: 'Liked', count: likedSongs.length, color: 'text-pink-400', bg: 'bg-pink-600/10', border: 'border-pink-500/20' },
          { icon: Clock, label: 'Total Songs', count: allSongs.length, color: 'text-cyan-400', bg: 'bg-cyan-600/10', border: 'border-cyan-500/20' },
        ].map(({ icon: Icon, label, count, color, bg, border }) => (
          <div key={label} className={`flex items-center gap-3 p-4 rounded-2xl ${bg} border ${border}`}>
            <Icon className={`w-5 h-5 ${color}`} />
            <div>
              <p className="text-white text-lg" style={{ fontWeight: 700 }}>{count}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* View tabs */}
      <div className="flex items-center gap-1 mb-5 bg-white/5 rounded-xl p-1 w-fit border border-white/5">
        {[
          { id: 'all', label: 'All Songs' },
          { id: 'created', label: 'My Created' },
          { id: 'liked', label: 'Liked' },
        ].map(({ id, label }) => (
          <button key={id} onClick={() => setActiveView(id as any)}
            className={`px-4 py-2 rounded-lg text-sm transition-all ${activeView === id ? 'bg-violet-600 text-white' : 'text-gray-400 hover:text-white'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search songs..."
            className="w-full bg-[#111120] border border-white/5 rounded-xl pl-9 pr-4 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-violet-500/50 transition-colors"
          />
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <select
            value={sortBy} onChange={e => setSortBy(e.target.value)}
            className="bg-[#111120] border border-white/5 rounded-xl px-3 py-2.5 text-sm text-gray-400 focus:outline-none focus:border-violet-500/50 flex items-center gap-2"
          >
            {SORT_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
          <div className="flex bg-[#111120] border border-white/5 rounded-xl p-1">
            <button onClick={() => setLayout('grid')} className={`p-1.5 rounded-lg transition-colors ${layout === 'grid' ? 'bg-violet-600/20 text-violet-400' : 'text-gray-600 hover:text-gray-300'}`}>
              <Grid className="w-4 h-4" />
            </button>
            <button onClick={() => setLayout('list')} className={`p-1.5 rounded-lg transition-colors ${layout === 'list' ? 'bg-violet-600/20 text-violet-400' : 'text-gray-600 hover:text-gray-300'}`}>
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Genre filter */}
      <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-1">
        {FILTER_GENRES.map(g => (
          <button key={g} onClick={() => setFilterGenre(g)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs transition-all ${filterGenre === g ? 'bg-violet-600 text-white' : 'bg-white/5 text-gray-500 hover:bg-white/10 border border-white/5'}`}>
            {g}
          </button>
        ))}
      </div>

      {/* Songs */}
      <AnimatePresence mode="wait">
        {sorted.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
            <Music2 className="w-12 h-12 text-gray-800 mx-auto mb-3" />
            <p className="text-gray-600 text-sm">No songs found</p>
            <p className="text-gray-700 text-xs mt-1">
              {activeView === 'liked' ? 'Like songs to see them here' : 'Create or save songs to your library'}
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
            {/* List header */}
            <div className="grid grid-cols-[40px_1fr_120px_80px_80px_100px] gap-4 px-4 py-2 border-b border-white/5 text-[10px] text-gray-600 uppercase tracking-wider">
              <span>#</span>
              <span>Title</span>
              <span>Genre</span>
              <span>Plays</span>
              <span>Duration</span>
              <span className="text-right">Actions</span>
            </div>
            {sorted.map((song, i) => {
              const isActive = currentSong?.id === song.id;
              const isCurrentlyPlaying = isActive && isPlaying;
              const isLiked = likedSongs.includes(song.id);
              return (
                <motion.div
                  key={song.id}
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }}
                  className={`grid grid-cols-[40px_1fr_120px_80px_80px_100px] gap-4 items-center px-4 py-3 border-b border-white/5 last:border-0 hover:bg-white/5 group transition-colors`}
                >
                  <div className="flex items-center justify-center">
                    <span className={`text-sm group-hover:hidden ${isActive ? 'text-violet-400' : 'text-gray-600'}`}>{i + 1}</span>
                    <button
                      className="hidden group-hover:flex items-center justify-center w-5 h-5"
                      onClick={() => isActive ? togglePlay() : playSong(song)}
                    >
                      {isCurrentlyPlaying ? <Pause className="w-4 h-4 text-white" /> : <Play className="w-4 h-4 text-white ml-0.5" />}
                    </button>
                  </div>
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={song.coverUrl} alt="" className="w-9 h-9 rounded-lg object-cover flex-shrink-0" />
                    <div className="min-w-0">
                      <p className={`text-sm truncate ${isActive ? 'text-violet-400' : 'text-white'}`}>{song.title}</p>
                      <p className="text-xs text-gray-600 truncate">{song.mood}</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">{song.genre}</span>
                  <span className="text-xs text-gray-600">{formatPlays(song.plays)}</span>
                  <span className="text-xs text-gray-600">{formatDur(song.duration)}</span>
                  <div className="flex items-center gap-1.5 justify-end">
                    <button onClick={() => toggleLike(song.id)} className={`p-1.5 rounded-lg hover:bg-white/5 transition-colors ${isLiked ? 'text-pink-500' : 'text-gray-600 hover:text-pink-400'}`}>
                      <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-pink-500' : ''}`} />
                    </button>
                    <button className="p-1.5 rounded-lg hover:bg-white/5 text-gray-600 hover:text-gray-300 transition-colors">
                      <Download className="w-3.5 h-3.5" />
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

import { NavLink, useLocation } from 'react-router';
import {
  Home, Wand2, Mic, Sliders, Library, TrendingUp,
  Settings, Music2, Headphones, ChevronRight,
} from 'lucide-react';
import { motion } from 'motion/react';
import { usePlayer } from '../context/PlayerContext';
import { SongCard } from './SongCard';

const navItems = [
  { path: '/', icon: Home, label: 'Explore' },
  { path: '/create', icon: Wand2, label: 'Create', badge: 'AI' },
  { path: '/voice', icon: Mic, label: 'Voice Studio' },
  { path: '/production', icon: Sliders, label: 'Production' },
  { path: '/library', icon: Library, label: 'My Library' },
  { path: '/trending', icon: TrendingUp, label: 'Trending' },
];

export function Sidebar() {
  const location = useLocation();
  const { queue, currentSong } = usePlayer();
  const recentSongs = queue.slice(0, 4);

  return (
    <aside className="w-60 flex-shrink-0 bg-[#080810] flex flex-col h-full border-r border-white/5">
      {/* Logo */}
      <div className="px-5 py-5 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center flex-shrink-0">
          <Music2 className="w-4 h-4 text-white" />
        </div>
        <div>
          <span className="text-white font-semibold text-base tracking-tight">SynthAI</span>
          <span className="text-violet-400 text-xs ml-1">Pro</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="px-3 flex-1 overflow-y-auto">
        <div className="space-y-0.5">
          {navItems.map(({ path, icon: Icon, label, badge }) => {
            const isActive = location.pathname === path;
            return (
              <NavLink key={path} to={path}>
                <motion.div
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors relative ${
                    isActive
                      ? 'bg-violet-600/20 text-violet-300'
                      : 'text-gray-500 hover:text-gray-200 hover:bg-white/5'
                  }`}
                  whileHover={{ x: 2 }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-violet-500 rounded-full"
                    />
                  )}
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-violet-400' : ''}`} />
                  <span className="text-sm">{label}</span>
                  {badge && (
                    <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-violet-600/40 text-violet-300">
                      {badge}
                    </span>
                  )}
                </motion.div>
              </NavLink>
            );
          })}
        </div>

        {/* Recently played */}
        <div className="mt-6">
          <div className="flex items-center justify-between px-3 mb-3">
            <span className="text-xs text-gray-600 uppercase tracking-wider">Recent</span>
            <ChevronRight className="w-3 h-3 text-gray-700" />
          </div>
          <div className="space-y-0.5">
            {recentSongs.map(song => (
              <SongCard key={song.id} song={song} compact />
            ))}
          </div>
        </div>
      </nav>

      {/* Bottom */}
      <div className="p-3 border-t border-white/5">
        <div className="flex items-center gap-2 p-2 rounded-xl hover:bg-white/5 cursor-pointer group">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center flex-shrink-0">
            <Headphones className="w-3.5 h-3.5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-white truncate">Studio Pro</p>
            <p className="text-[10px] text-gray-600">Active session</p>
          </div>
          <Settings className="w-3.5 h-3.5 text-gray-700 group-hover:text-gray-400 transition-colors" />
        </div>
      </div>
    </aside>
  );
}

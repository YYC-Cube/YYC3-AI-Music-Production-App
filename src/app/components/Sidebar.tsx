/**
 * file: Sidebar.tsx
 * description: 侧边导航 — 主导航项、最近播放列表、语种切换与会话入口
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [component],[react],[i18n],[navigation]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 应用左侧固定导航栏，含品牌 Logo、主菜单、最近播放与语种切换。
 *
 * details:
 * - 导航文案全部走 useI18n，支持 zh-CN / en-US
 * - Logo 使用 public/yyc3-icons 资源，不再使用矢量图标占位
 * - 提供中/英语种切换按钮，切换后全站文案即时生效
 *
 * dependencies: react-router, lucide-react, motion/react, ../context/I18nContext, ../context/PlayerContext
 * exports: Sidebar
 * notes: 导航项的 label 键指向 i18n 命名空间 nav.*。
 */

import { NavLink, useLocation } from 'react-router';
import {
  Home, Wand2, Mic, Sliders, Library, TrendingUp,
  Settings, Headphones, ChevronRight, Languages,
} from 'lucide-react';
import { motion } from 'motion/react';
import { usePlayer } from '../context/PlayerContext';
import { useI18n } from '../context/I18nContext';
import { SongCard } from './SongCard';

const navItems = [
  { path: '/', icon: Home, labelKey: 'nav.explore' },
  { path: '/create', icon: Wand2, labelKey: 'nav.create', badge: 'AI' },
  { path: '/voice', icon: Mic, labelKey: 'nav.voiceStudio' },
  { path: '/production', icon: Sliders, labelKey: 'nav.production' },
  { path: '/library', icon: Library, labelKey: 'nav.myLibrary' },
  { path: '/trending', icon: TrendingUp, labelKey: 'nav.trending' },
] as const;

export function Sidebar() {
  const location = useLocation();
  const { queue } = usePlayer();
  const { t, locale, setLocale } = useI18n();
  const recentSongs = queue.slice(0, 4);

  return (
    <aside className="w-60 flex-shrink-0 bg-[#080810] flex flex-col h-full border-r border-white/5">
      {/* Logo — YYC³ 应用图标（public/yyc3-icons） */}
      <div className="px-5 py-5 flex items-center gap-2.5">
        <img
          src="/yyc3-icons/web/favicon-64.png"
          alt="YYC³ AI Music Production App"
          width={32}
          height={32}
          className="w-8 h-8 rounded-xl flex-shrink-0 object-contain"
        />
        <div>
          <span className="text-white font-semibold text-base tracking-tight">
            {t('common.appName')}
          </span>
          <span className="text-violet-400 text-xs ml-1">{t('common.pro')}</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="px-3 flex-1 overflow-y-auto" aria-label={t('nav.explore')}>
        <ul className="space-y-0.5">
          {navItems.map(({ path, icon: Icon, labelKey, ...rest }) => {
            const isActive = location.pathname === path;
            const badge = 'badge' in rest ? rest.badge : undefined;
            return (
              <li key={path}>
                <NavLink
                  to={path}
                  aria-current={isActive ? 'page' : undefined}
                  className="block"
                >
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
                    <Icon
                      className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-violet-400' : ''}`}
                      aria-hidden="true"
                    />
                    <span className="text-sm">{t(labelKey)}</span>
                    {badge && (
                      <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-violet-600/40 text-violet-300">
                        {badge}
                      </span>
                    )}
                  </motion.div>
                </NavLink>
              </li>
            );
          })}
        </ul>

        {/* Recently played */}
        <div className="mt-6">
          <div className="flex items-center justify-between px-3 mb-3">
            <span className="text-xs text-gray-600 uppercase tracking-wider">
              {t('common.recent')}
            </span>
            <ChevronRight className="w-3 h-3 text-gray-700" aria-hidden="true" />
          </div>
          <div className="space-y-0.5">
            {recentSongs.map(song => (
              <SongCard key={song.id} song={song} compact />
            ))}
          </div>
        </div>
      </nav>

      {/* Bottom */}
      <div className="p-3 border-t border-white/5 space-y-2">
        {/* Language switcher */}
        <div
          className="flex items-center gap-2 p-2 rounded-xl hover:bg-white/5 group"
          role="group"
          aria-label={t('common.language')}
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center flex-shrink-0">
            <Languages className="w-3.5 h-3.5 text-white" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0 flex items-center gap-1">
            {(['zh-CN', 'en'] as const).map(code => (
              <button
                key={code}
                type="button"
                onClick={() => setLocale(code)}
                aria-pressed={locale === code}
                className={`px-2 py-1 rounded-lg text-[10px] font-medium transition-colors border ${
                  locale === code
                    ? 'bg-violet-600/30 text-violet-300 border-violet-500/30'
                    : 'text-gray-600 hover:text-gray-300 border-transparent'
                }`}
              >
                {code === 'zh-CN' ? '中文' : 'EN'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 p-2 rounded-xl hover:bg-white/5 cursor-pointer group">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center flex-shrink-0">
            <Headphones className="w-3.5 h-3.5 text-white" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-white truncate">{t('common.appName')}</p>
            <p className="text-[10px] text-gray-600">{t('common.activeSession')}</p>
          </div>
          <Settings
            className="w-3.5 h-3.5 text-gray-700 group-hover:text-gray-400 transition-colors"
            aria-hidden="true"
          />
        </div>
      </div>
    </aside>
  );
}

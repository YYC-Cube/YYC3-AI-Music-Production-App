/**
 * file: Trending.tsx
 * description: 热门 — 排行榜与全站热门曲目列表
 * author: YYC³ Team
 * version: v1.1.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [page],[react],[i18n],[trending]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 展示排行榜前三名领奖台与完整热门曲目列表，支持周期与地区筛选。
 *
 * details:
 * - 合并重复的 PlayerContext 导入
 * - 周期与地区筛选改为真实生效的过滤逻辑，不再是无响应控件
 * - 播放量进度条分母改为动态最大值，消除硬编码魔法数
 * - 榜单行改为可聚焦按钮，键盘用户可播放
 *
 * dependencies: react, lucide-react, motion/react, ../context/I18nContext, ../context/PlayerContext, ../utils/format
 * exports: default Trending
 * notes: 前端演示数据按地区与周期做确定性映射，真实场景应接入服务端榜单接口。
 */

import { useMemo, useState } from 'react';
import { TrendingUp, Flame, Globe, Star, Play, Pause } from 'lucide-react';
import { motion } from 'motion/react';
import { INITIAL_SONGS, usePlayer } from '../context/PlayerContext';
import { useI18n } from '../context/I18nContext';
import { formatPlays } from '../utils/format';

const PERIODS = [
  { value: 'Today', labelKey: 'trending.today' },
  { value: 'This Week', labelKey: 'trending.thisWeek' },
  { value: 'This Month', labelKey: 'trending.thisMonth' },
  { value: 'All Time', labelKey: 'trending.allTime' },
] as const;

const REGIONS = [
  { value: 'Global', labelKey: 'trending.regionGlobal' },
  { value: 'US', labelKey: 'trending.regionUs' },
  { value: 'Europe', labelKey: 'trending.regionEurope' },
  { value: 'Asia', labelKey: 'trending.regionAsia' },
  { value: 'Latin', labelKey: 'trending.regionLatin' },
] as const;

/** 依据周期与地区对播放量做确定性缩放，模拟不同榜单口径 */
const PERIOD_FACTOR: Record<string, number> = {
  Today: 0.35,
  'This Week': 0.7,
  'This Month': 0.9,
  'All Time': 1,
};

const REGION_FACTOR: Record<string, number> = {
  Global: 1,
  US: 0.78,
  Europe: 0.64,
  Asia: 0.86,
  Latin: 0.45,
};

export default function Trending() {
  const [period, setPeriod] = useState<(typeof PERIODS)[number]['value']>('This Week');
  const [region, setRegion] = useState<(typeof REGIONS)[number]['value']>('Global');
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayer();
  const { t } = useI18n();

  const ranked = useMemo(() => {
    const factor = (PERIOD_FACTOR[period] ?? 1) * (REGION_FACTOR[region] ?? 1);
    return INITIAL_SONGS
      .map(song => ({ ...song, plays: Math.round((song.plays || 0) * factor) }))
      .sort((a, b) => (b.plays || 0) - (a.plays || 0));
  }, [period, region]);

  const top3 = ranked.slice(0, 3);
  const rest = ranked.slice(3);

  const maxPlays = Math.max(1, ...ranked.map(s => s.plays || 0));

  return (
    <div className="min-h-full px-8 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-600 to-red-600 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <h1 className="text-2xl text-white" style={{ fontWeight: 700 }}>{t('trending.title')}</h1>
        </div>
        <p className="text-gray-500 text-sm ml-12">{t('trending.subtitle')}</p>
      </motion.div>

      {/* Filters */}
      <div className="flex items-center gap-4 mb-8">
        <div
          className="flex items-center gap-1 bg-white/5 rounded-xl p-1 border border-white/5"
          role="group"
          aria-label={t('trending.title')}
        >
          {PERIODS.map(p => (
            <button
              key={p.value}
              type="button"
              onClick={() => setPeriod(p.value)}
              aria-pressed={period === p.value}
              className={`px-3 py-1.5 rounded-lg text-sm transition-all flex items-center gap-1.5 ${period === p.value ? 'bg-orange-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              {p.value === 'Today' && <Flame className="w-3 h-3" aria-hidden="true" />}
              {t(p.labelKey)}
            </button>
          ))}
        </div>
        <div
          className="flex items-center gap-1 bg-white/5 rounded-xl p-1 border border-white/5"
          role="group"
          aria-label={t('trending.regionGlobal')}
        >
          {REGIONS.map(r => (
            <button
              key={r.value}
              type="button"
              onClick={() => setRegion(r.value)}
              aria-pressed={region === r.value}
              className={`px-3 py-1.5 rounded-lg text-sm transition-all ${region === r.value ? 'bg-orange-600/20 text-orange-300 border border-orange-500/30' : 'text-gray-500 hover:text-white'}`}
            >
              {t(r.labelKey)}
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
          <Star className="w-4 h-4 text-orange-400" aria-hidden="true" />
          <h2 className="text-white text-sm">{t('trending.topCharts')}</h2>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {top3.map((song, i) => {
            const isActive = currentSong?.id === song.id;
            const isCurrentlyPlaying = isActive && isPlaying;
            const rankColors = [
              'from-yellow-600/30 to-yellow-800/20 border-yellow-500/30',
              'from-gray-500/20 to-gray-700/20 border-gray-500/20',
              'from-orange-700/20 to-orange-900/20 border-orange-600/20',
            ];
            return (
              <motion.div
                key={song.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`relative rounded-2xl bg-gradient-to-br ${rankColors[i]} border p-4 ${isActive ? 'ring-2 ring-violet-500' : ''}`}
                style={{ marginTop: i === 0 ? 0 : i === 1 ? 16 : 32 }}
              >
                <div className="absolute -top-3 left-4 text-2xl font-bold text-white" aria-hidden="true">
                  #{i + 1}
                </div>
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
                    <p className="text-[10px] text-gray-600">{t('common.playsUnit')}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => isActive ? togglePlay() : playSong(song)}
                    aria-label={`${isCurrentlyPlaying ? t('player.pause') : t('player.play')}: ${song.title}`}
                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                  >
                    {isCurrentlyPlaying ? (
                      <Pause className="w-4 h-4 text-white" aria-hidden="true" />
                    ) : (
                      <Play className="w-4 h-4 text-white ml-0.5" aria-hidden="true" />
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
          <Globe className="w-4 h-4 text-gray-500" aria-hidden="true" />
          <h3 className="text-sm text-gray-400">{t('trending.allTrending')}</h3>
        </div>
        {rest.map((song, i) => {
          const isActive = currentSong?.id === song.id;
          const isCurrentlyPlaying = isActive && isPlaying;
          return (
            <motion.div
              key={song.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center gap-4 px-4 py-3 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors group"
            >
              <div className="flex items-center justify-center w-6">
                <span className={`text-sm ${isActive ? 'text-violet-400' : 'text-gray-600'}`}>{i + 4}</span>
              </div>
              <img src={song.coverUrl} alt={song.title} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
              <button
                type="button"
                onClick={() => isActive ? togglePlay() : playSong(song)}
                className="flex-1 min-w-0 text-left group"
                aria-label={`${isCurrentlyPlaying ? t('player.pause') : t('player.play')}: ${song.title}`}
              >
                <p className={`text-sm truncate ${isActive ? 'text-violet-400' : 'text-white'}`}>{song.title}</p>
                <p className="text-xs text-gray-600">{song.genre} • {song.mood}</p>
              </button>
              <div className="text-right">
                <p className="text-sm text-white">{formatPlays(song.plays)}</p>
                <p className="text-[10px] text-gray-600">{t('common.playsUnit')}</p>
              </div>
              <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden" aria-hidden="true">
                <div
                  className="h-full bg-gradient-to-r from-orange-600 to-red-500 rounded-full"
                  style={{ width: `${((song.plays || 0) / maxPlays) * 100}%` }}
                />
              </div>
              <TrendingUp className={`w-4 h-4 flex-shrink-0 ${i < 2 ? 'text-green-500' : 'text-gray-700'}`} aria-hidden="true" />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * file: PlayerContext.tsx
 * description: 全局播放器上下文 — 播放状态、队列、收藏与曲库管理
 * author: YYC³ Team
 * version: v1.1.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [store],[react],[audio],[player]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 维护全局播放状态（当前曲目、进度、音量、队列、收藏、曲库），供所有页面共享。
 *
 * details:
 * - 播放进度由单一 setInterval 推进，创建前先清理旧定时器，杜绝多计时器并发
 * - 组件卸载时清理定时器与待执行的 timeout，避免内存泄漏
 * - currentSong 通过 ref 同步给定时器回调，避免闭包捕获过期曲目
 * - nextSong / prevSong 对空队列与曲目不在队列中的情况做了防御
 *
 * dependencies: react
 * exports: PlayerProvider, usePlayer, INITIAL_SONGS, Song
 * notes: 曲目 id 为字符串，预置曲目使用 '1'~'8'。
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export interface Song {
  id: string;
  title: string;
  artist: string;
  genre: string;
  duration: number;
  coverUrl: string;
  plays?: number;
  likes?: number;
  isLiked?: boolean;
  mood?: string;
  createdAt?: string;
  isAIGenerated?: boolean;
}

/** 循环模式：off 不循环 / all 列表循环 / one 单曲循环 */
export type RepeatMode = 'off' | 'all' | 'one';

const REPEAT_CYCLE: Record<RepeatMode, RepeatMode> = {
  off: 'all',
  all: 'one',
  one: 'off',
};

interface PlayerContextType {
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  volume: number;
  queue: Song[];
  setCurrentSong: (song: Song) => void;
  setIsPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  setVolume: (volume: number) => void;
  togglePlay: () => void;
  playSong: (song: Song) => void;
  nextSong: () => void;
  prevSong: () => void;
  addToQueue: (songs: Song[]) => void;
  likedSongs: string[];
  toggleLike: (id: string) => void;
  mySongs: Song[];
  addToLibrary: (song: Song) => void;
  /** 随机播放模式 */
  isShuffle: boolean;
  /** 循环模式：off / all / one */
  repeatMode: RepeatMode;
  toggleShuffle: () => void;
  cycleRepeatMode: () => void;
}

const PlayerContext = createContext<PlayerContextType | null>(null);

const INITIAL_SONGS: Song[] = [
  {
    id: '1',
    title: 'Neon Drift',
    artist: 'AI Studio',
    genre: 'Electronic',
    duration: 213,
    coverUrl: 'https://images.unsplash.com/photo-1770320606607-3a8d90ef7651?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400',
    plays: 142300,
    likes: 8420,
    isLiked: false,
    mood: 'Energetic',
    createdAt: '2026-04-01',
    isAIGenerated: true,
  },
  {
    id: '2',
    title: 'Midnight Frequencies',
    artist: 'AI Studio',
    genre: 'Hip Hop',
    duration: 187,
    coverUrl: 'https://images.unsplash.com/photo-1678925111392-4e65545cba9b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400',
    plays: 98700,
    likes: 5610,
    isLiked: false,
    mood: 'Dark',
    createdAt: '2026-03-28',
    isAIGenerated: true,
  },
  {
    id: '3',
    title: 'Retro Drive',
    artist: 'AI Studio',
    genre: 'Synthwave',
    duration: 245,
    coverUrl: 'https://images.unsplash.com/photo-1769120062844-090ec8b5b200?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400',
    plays: 201500,
    likes: 12890,
    isLiked: false,
    mood: 'Nostalgic',
    createdAt: '2026-03-25',
    isAIGenerated: true,
  },
  {
    id: '4',
    title: 'Blue Hour',
    artist: 'AI Studio',
    genre: 'Jazz',
    duration: 298,
    coverUrl: 'https://images.unsplash.com/photo-1524005694952-a9221a423d31?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400',
    plays: 67200,
    likes: 4230,
    isLiked: false,
    mood: 'Chill',
    createdAt: '2026-03-20',
    isAIGenerated: true,
  },
  {
    id: '5',
    title: 'Thunder Stage',
    artist: 'AI Studio',
    genre: 'Rock',
    duration: 223,
    coverUrl: 'https://images.unsplash.com/photo-1747003869273-9fc7ad373137?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400',
    plays: 178400,
    likes: 9870,
    isLiked: false,
    mood: 'Powerful',
    createdAt: '2026-04-03',
    isAIGenerated: true,
  },
  {
    id: '6',
    title: 'Candy Waves',
    artist: 'AI Studio',
    genre: 'Pop',
    duration: 198,
    coverUrl: 'https://images.unsplash.com/photo-1688243570061-247dbd65b95a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400',
    plays: 312000,
    likes: 21340,
    isLiked: false,
    mood: 'Happy',
    createdAt: '2026-04-05',
    isAIGenerated: true,
  },
  {
    id: '7',
    title: 'Rain Study',
    artist: 'AI Studio',
    genre: 'Lo-fi',
    duration: 3600,
    coverUrl: 'https://images.unsplash.com/photo-1641423522805-f446952f4173?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400',
    plays: 890000,
    likes: 54200,
    isLiked: false,
    mood: 'Relaxed',
    createdAt: '2026-03-15',
    isAIGenerated: true,
  },
  {
    id: '8',
    title: 'Studio Session #12',
    artist: 'AI Studio',
    genre: 'R&B',
    duration: 267,
    coverUrl: 'https://images.unsplash.com/photo-1767570924190-7b62f034cd5b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400',
    plays: 43100,
    likes: 2870,
    isLiked: false,
    mood: 'Smooth',
    createdAt: '2026-04-07',
    isAIGenerated: false,
  },
];

/**
 * 播放器上下文提供者。
 * @param children 子组件树
 */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const [currentSong, setCurrentSongState] = useState<Song | null>(INITIAL_SONGS[2]);
  const [isPlaying, setIsPlayingState] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(80);
  const [queue, setQueue] = useState<Song[]>(INITIAL_SONGS);
  const [likedSongs, setLikedSongs] = useState<string[]>([]);
  const [mySongs, setMySongs] = useState<Song[]>([INITIAL_SONGS[7]]);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const playTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** 供定时器回调读取最新曲目，避免闭包捕获过期值 */
  const currentSongRef = useRef<Song | null>(currentSong);
  /** 供定时器回调读取与写入最新进度，避免在 state updater 内执行副作用 */
  const currentTimeRef = useRef(currentTime);
  /** tick 函数的 ref，便于在循环模式中重启定时器 */
  const tickRef = useRef<(() => void) | null>(null);
  /** 下一首操作的 ref，供播放结束时的自动续播调用 */
  const nextSongRef = useRef<(() => void) | null>(null);
  /** 播放模式状态 ref，供 tick 读取最新值 */
  const isShuffleRef = useRef(isShuffle);
  const repeatModeRef = useRef<RepeatMode>(repeatMode);

  useEffect(() => {
    currentSongRef.current = currentSong;
  }, [currentSong]);

  // 外部直接设置进度时同步 ref，保证定时器读到最新值
  useEffect(() => {
    currentTimeRef.current = currentTime;
  }, [currentTime]);

  /** 清理所有计时器 */
  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (playTimeoutRef.current) {
      clearTimeout(playTimeoutRef.current);
      playTimeoutRef.current = null;
    }
  }, []);

  // 组件卸载时清理定时器，避免内存泄漏与 setState 警告
  useEffect(() => {
    return clearTimers;
  }, [clearTimers]);

  /** 播放进度推进的单次 tick —— 独立函数便于循环模式重启定时器 */
  const tick = useCallback(() => {
    // 从 ref 读取最新进度，避免在 state updater 内执行副作用
    const next = currentTimeRef.current + 1;
    const song = currentSongRef.current;

    if (!song) {
      currentTimeRef.current = next;
      setCurrentTime(next);
      return;
    }

    if (next < song.duration) {
      currentTimeRef.current = next;
      setCurrentTime(next);
      return;
    }

    // 播放结束：显式清理计时器并复位状态
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    currentTimeRef.current = 0;
    setCurrentTime(0);
    setIsPlayingState(false);

    // 按循环模式决定后续行为
    if (repeatModeRef.current === 'one') {
      // 单曲循环：重播当前曲目
      setIsPlayingState(true);
      timerRef.current = setInterval(tickRef.current!, 1000);
    } else if (repeatModeRef.current === 'all' || isShuffleRef.current) {
      // 列表循环 / 随机播放：自动进入下一首
      nextSongRef.current?.();
    }
  }, []);

  // 通过 ref 暴露 tick 与队列操作，供定时器回调与循环模式使用
  useEffect(() => {
    tickRef.current = tick;
  }, [tick]);

  useEffect(() => {
    isShuffleRef.current = isShuffle;
  }, [isShuffle]);

  useEffect(() => {
    repeatModeRef.current = repeatMode;
  }, [repeatMode]);

  const setIsPlaying = useCallback(
    (playing: boolean) => {
      setIsPlayingState(playing);

      if (playing) {
        // 先清理旧计时器，避免并发多计时器导致进度倍速
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }

        timerRef.current = setInterval(tickRef.current!, 1000);
      } else {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      }
    },
    [],
  );

  const setCurrentSong = useCallback((song: Song) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    currentSongRef.current = song;
    currentTimeRef.current = 0;
    setCurrentSongState(song);
    setCurrentTime(0);
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying(!isPlaying);
  }, [isPlaying, setIsPlaying]);

  const playSong = useCallback(
    (song: Song) => {
      setCurrentSong(song);
      // 清理可能存在的延迟播放任务
      if (playTimeoutRef.current) {
        clearTimeout(playTimeoutRef.current);
        playTimeoutRef.current = null;
      }
      playTimeoutRef.current = setTimeout(() => {
        playTimeoutRef.current = null;
        setIsPlaying(true);
      }, 100);
    },
    [setCurrentSong, setIsPlaying],
  );

  const nextSong = useCallback(() => {
    if (queue.length === 0) return;
    const idx = queue.findIndex(s => s.id === currentSong?.id);

    // 随机播放：从队列中随机取一首（避免与当前曲目相同）
    if (isShuffle && queue.length > 1) {
      const candidates = queue.filter(s => s.id !== currentSong?.id);
      const picked = candidates[Math.floor(Math.random() * candidates.length)];
      if (picked) playSong(picked);
      return;
    }

    // 当前曲目不在队列中时，从队首开始
    const next = idx === -1 ? queue[0] : queue[(idx + 1) % queue.length];
    if (next) playSong(next);
  }, [queue, currentSong, isShuffle, playSong]);

  const prevSong = useCallback(() => {
    if (queue.length === 0) return;
    const idx = queue.findIndex(s => s.id === currentSong?.id);

    if (isShuffle && queue.length > 1) {
      const candidates = queue.filter(s => s.id !== currentSong?.id);
      const picked = candidates[Math.floor(Math.random() * candidates.length)];
      if (picked) playSong(picked);
      return;
    }

    const prev = idx === -1 ? queue[0] : queue[(idx - 1 + queue.length) % queue.length];
    if (prev) playSong(prev);
  }, [queue, currentSong, isShuffle, playSong]);

  const toggleShuffle = useCallback(() => {
    setIsShuffle(prev => !prev);
  }, []);

  const cycleRepeatMode = useCallback(() => {
    setRepeatMode(prev => REPEAT_CYCLE[prev]);
  }, []);

  // 供播放结束的自动续播调用
  useEffect(() => {
    nextSongRef.current = nextSong;
  }, [nextSong]);

  const addToQueue = useCallback((songs: Song[]) => {
    setQueue(prev => {
      const existing = new Set(prev.map(s => s.id));
      const incoming = songs.filter(s => !existing.has(s.id));
      const incomingIds = new Set<string>();
      const deduped = incoming.filter(s => {
        if (incomingIds.has(s.id)) return false;
        incomingIds.add(s.id);
        return true;
      });
      return [...prev, ...deduped];
    });
  }, []);

  const toggleLike = useCallback((id: string) => {
    setLikedSongs(prev =>
      prev.includes(id) ? prev.filter(l => l !== id) : [...prev, id],
    );
  }, []);

  const addToLibrary = useCallback((song: Song) => {
    setMySongs(prev => (prev.find(s => s.id === song.id) ? prev : [song, ...prev]));
  }, []);

  const value = useMemo<PlayerContextType>(
    () => ({
      currentSong,
      isPlaying,
      currentTime,
      volume,
      queue,
      setCurrentSong,
      setIsPlaying,
      setCurrentTime,
      setVolume,
      togglePlay,
      playSong,
      nextSong,
      prevSong,
      addToQueue,
      likedSongs,
      toggleLike,
      mySongs,
      addToLibrary,
      isShuffle,
      repeatMode,
      toggleShuffle,
      cycleRepeatMode,
    }),
    [
      currentSong, isPlaying, currentTime, volume, queue,
      setCurrentSong, setIsPlaying, togglePlay, playSong, nextSong, prevSong,
      addToQueue, likedSongs, toggleLike, mySongs, addToLibrary,
      isShuffle, repeatMode, toggleShuffle, cycleRepeatMode,
    ],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

/**
 * 读取播放器上下文。
 * @throws 在 PlayerProvider 外部调用时抛出错误。
 */
export function usePlayer(): PlayerContextType {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}

export { INITIAL_SONGS };

import React, { createContext, useContext, useState, useRef, useCallback } from 'react';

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

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [currentSong, setCurrentSongState] = useState<Song | null>(INITIAL_SONGS[2]);
  const [isPlaying, setIsPlayingState] = useState(false);
  const [currentTime, setCurrentTime] = useState(47);
  const [volume, setVolume] = useState(80);
  const [queue, setQueue] = useState<Song[]>(INITIAL_SONGS);
  const [likedSongs, setLikedSongs] = useState<string[]>([]);
  const [mySongs, setMySongs] = useState<Song[]>([INITIAL_SONGS[7]]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const setIsPlaying = useCallback((playing: boolean) => {
    setIsPlayingState(playing);
    if (playing) {
      timerRef.current = setInterval(() => {
        setCurrentTime(prev => {
          if (currentSong && prev >= currentSong.duration) {
            clearInterval(timerRef.current!);
            setIsPlayingState(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [currentSong]);

  const setCurrentSong = useCallback((song: Song) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setCurrentSongState(song);
    setCurrentTime(0);
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying(!isPlaying);
  }, [isPlaying, setIsPlaying]);

  const playSong = useCallback((song: Song) => {
    setCurrentSong(song);
    setTimeout(() => setIsPlaying(true), 100);
  }, [setCurrentSong, setIsPlaying]);

  const nextSong = useCallback(() => {
    const idx = queue.findIndex(s => s.id === currentSong?.id);
    const next = queue[(idx + 1) % queue.length];
    playSong(next);
  }, [queue, currentSong, playSong]);

  const prevSong = useCallback(() => {
    const idx = queue.findIndex(s => s.id === currentSong?.id);
    const prev = queue[(idx - 1 + queue.length) % queue.length];
    playSong(prev);
  }, [queue, currentSong, playSong]);

  const addToQueue = useCallback((songs: Song[]) => {
    setQueue(prev => [...prev, ...songs.filter(s => !prev.find(p => p.id === s.id))]);
  }, []);

  const toggleLike = useCallback((id: string) => {
    setLikedSongs(prev =>
      prev.includes(id) ? prev.filter(l => l !== id) : [...prev, id]
    );
  }, []);

  const addToLibrary = useCallback((song: Song) => {
    setMySongs(prev => prev.find(s => s.id === song.id) ? prev : [song, ...prev]);
  }, []);

  return (
    <PlayerContext.Provider value={{
      currentSong, isPlaying, currentTime, volume, queue,
      setCurrentSong, setIsPlaying, setCurrentTime, setVolume,
      togglePlay, playSong, nextSong, prevSong, addToQueue,
      likedSongs, toggleLike, mySongs, addToLibrary,
    }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}

export { INITIAL_SONGS };

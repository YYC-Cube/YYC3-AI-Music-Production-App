import { useState, useRef } from 'react';
import {
  Wand2, Music, Mic2, ChevronDown, Sparkles, Play, Pause,
  RefreshCw, Download, Plus, X, Zap, Clock, Key,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { usePlayer } from '../context/PlayerContext';
import { SongCard } from '../components/SongCard';

const GENRES = ['Electronic', 'Hip Hop', 'Pop', 'Rock', 'Jazz', 'R&B', 'Synthwave', 'Lo-fi', 'Classical', 'Ambient', 'Folk', 'Metal'];
const MOODS = ['Energetic', 'Chill', 'Dark', 'Happy', 'Melancholic', 'Romantic', 'Epic', 'Mysterious', 'Nostalgic', 'Uplifting'];
const TEMPOS = ['Very Slow (40-60)', 'Slow (60-80)', 'Medium (80-110)', 'Fast (110-140)', 'Very Fast (140+)'];
const KEYS = ['C Major', 'G Major', 'D Major', 'A Minor', 'E Minor', 'F Major', 'Bb Major', 'C Minor'];
const DURATIONS = ['30s', '1 min', '2 min', '3 min', '4 min', 'Full (unlimited)'];
const STYLES = ['Cinematic', 'Lo-fi', 'Club', 'Acoustic', 'Orchestral', 'Trap', 'Drill', 'Indie', 'EDM', 'Soul'];

const COVER_URLS = [
  'https://images.unsplash.com/photo-1770320606607-3a8d90ef7651?w=400',
  'https://images.unsplash.com/photo-1678925111392-4e65545cba9b?w=400',
  'https://images.unsplash.com/photo-1769120062844-090ec8b5b200?w=400',
  'https://images.unsplash.com/photo-1524005694952-a9221a423d31?w=400',
  'https://images.unsplash.com/photo-1747003869273-9fc7ad373137?w=400',
  'https://images.unsplash.com/photo-1688243570061-247dbd65b95a?w=400',
];

interface GeneratedSong {
  id: string;
  title: string;
  genre: string;
  mood: string;
  duration: number;
  coverUrl: string;
  plays: number;
  likes: number;
  isAIGenerated: boolean;
  artist: string;
}

let genCounter = 100;

function generateSongTitle(prompt: string, genre: string): string {
  const words = prompt.trim().split(' ').filter(Boolean);
  if (words.length === 0) return `${genre} Track #${genCounter}`;
  const titleWords = words.slice(0, 3).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
  return titleWords.join(' ');
}

export default function Create() {
  const { addToLibrary, playSong, currentSong, isPlaying, togglePlay } = usePlayer();

  const [prompt, setPrompt] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('Electronic');
  const [selectedMood, setSelectedMood] = useState('Energetic');
  const [selectedTempo, setSelectedTempo] = useState('Medium (80-110)');
  const [selectedKey, setSelectedKey] = useState('C Major');
  const [selectedDuration, setSelectedDuration] = useState('2 min');
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [isInstrumental, setIsInstrumental] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genProgress, setGenProgress] = useState(0);
  const [genStep, setGenStep] = useState('');
  const [generatedSongs, setGeneratedSongs] = useState<GeneratedSong[]>([]);
  const [activeTab, setActiveTab] = useState<'ai' | 'custom'>('ai');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [versions, setVersions] = useState(2);
  const progressTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const toggleStyle = (style: string) => {
    setSelectedStyles(prev =>
      prev.includes(style) ? prev.filter(s => s !== style) : prev.length < 3 ? [...prev, style] : prev
    );
  };

  const handleGenerate = async () => {
    if (!prompt && activeTab === 'ai') return;
    setIsGenerating(true);
    setGenProgress(0);
    setGeneratedSongs([]);

    const steps = [
      'Analyzing prompt...',
      'Composing melody...',
      'Generating harmonics...',
      'Layering instruments...',
      'Applying AI mixing...',
      'Mastering audio...',
      'Finalizing tracks...',
    ];

    let step = 0;
    progressTimer.current = setInterval(() => {
      step++;
      setGenStep(steps[Math.min(step, steps.length - 1)]);
      setGenProgress(prev => {
        const next = prev + (100 / steps.length) * (0.8 + Math.random() * 0.4);
        if (next >= 100) {
          clearInterval(progressTimer.current!);
          setTimeout(() => {
            const songs: GeneratedSong[] = Array.from({ length: versions }, (_, i) => {
              const id = String(++genCounter);
              return {
                id,
                title: generateSongTitle(prompt || `${selectedGenre} Composition`, selectedGenre) + (versions > 1 ? ` v${i + 1}` : ''),
                genre: selectedGenre,
                mood: selectedMood,
                duration: selectedDuration === '30s' ? 30 : selectedDuration === '1 min' ? 60 : selectedDuration === '2 min' ? 120 : selectedDuration === '3 min' ? 180 : 240,
                coverUrl: COVER_URLS[Math.floor(Math.random() * COVER_URLS.length)],
                plays: 0,
                likes: 0,
                isAIGenerated: true,
                artist: 'AI Studio',
              };
            });
            setGeneratedSongs(songs);
            setIsGenerating(false);
            setGenProgress(100);
          }, 300);
          return 100;
        }
        return next;
      });
    }, 600);
  };

  return (
    <div className="min-h-full px-8 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center">
            <Wand2 className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl text-white" style={{ fontWeight: 700 }}>Create Music</h1>
        </div>
        <p className="text-gray-500 text-sm ml-12">Describe your track and let AI compose it for you</p>
      </motion.div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 bg-white/5 rounded-xl p-1 w-fit border border-white/5">
        {(['ai', 'custom'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
              activeTab === tab ? 'bg-violet-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab === 'ai' ? <Sparkles className="w-3.5 h-3.5" /> : <Music className="w-3.5 h-3.5" />}
            {tab === 'ai' ? 'AI Generate' : 'Custom Lyrics'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-6">
        {/* Left - Controls */}
        <div className="col-span-3 space-y-5">
          {/* Prompt */}
          <motion.div
            className="bg-[#111120] rounded-2xl border border-white/5 p-5"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          >
            <label className="text-sm text-gray-400 mb-3 block">
              {activeTab === 'ai' ? '✨ Describe your track' : '📝 Add Lyrics'}
            </label>
            <textarea
              value={activeTab === 'ai' ? prompt : lyrics}
              onChange={e => activeTab === 'ai' ? setPrompt(e.target.value) : setLyrics(e.target.value)}
              placeholder={activeTab === 'ai'
                ? 'e.g. "A cinematic orchestral piece with heavy drums and emotional strings, building to an epic climax..."'
                : 'Paste or write your lyrics here...\n\n[Verse 1]\n...\n\n[Chorus]\n...'}
              className="w-full bg-[#0a0a14] border border-white/10 rounded-xl px-4 py-3 text-gray-200 text-sm placeholder-gray-600 focus:outline-none focus:border-violet-500/50 resize-none transition-colors"
              rows={activeTab === 'ai' ? 4 : 8}
            />
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-gray-700">{(activeTab === 'ai' ? prompt : lyrics).length} / 500</span>
              {activeTab === 'ai' && (
                <div className="flex gap-2">
                  {['Epic battle', 'Chill summer', 'Dark mystery', 'Love story'].map(ex => (
                    <button key={ex} onClick={() => setPrompt(ex + ' theme')}
                      className="text-xs px-2 py-1 rounded-lg bg-violet-600/20 text-violet-400 hover:bg-violet-600/30 transition-colors border border-violet-500/20">
                      {ex}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* Genre & Mood */}
          <motion.div
            className="bg-[#111120] rounded-2xl border border-white/5 p-5"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          >
            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className="text-sm text-gray-400 mb-3 block">🎵 Genre</label>
                <div className="flex flex-wrap gap-2">
                  {GENRES.map(g => (
                    <button key={g} onClick={() => setSelectedGenre(g)}
                      className={`px-3 py-1.5 rounded-lg text-xs transition-all ${selectedGenre === g ? 'bg-violet-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5'}`}>
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-3 block">🎭 Mood</label>
                <div className="flex flex-wrap gap-2">
                  {MOODS.map(m => (
                    <button key={m} onClick={() => setSelectedMood(m)}
                      className={`px-3 py-1.5 rounded-lg text-xs transition-all ${selectedMood === m ? 'bg-pink-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5'}`}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Style tags */}
          <motion.div
            className="bg-[#111120] rounded-2xl border border-white/5 p-5"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          >
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm text-gray-400">🎨 Style Tags (up to 3)</label>
              <span className="text-xs text-gray-700">{selectedStyles.length}/3</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {STYLES.map(s => {
                const selected = selectedStyles.includes(s);
                return (
                  <button key={s} onClick={() => toggleStyle(s)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1 ${
                      selected ? 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/30' : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/5'
                    }`}>
                    {selected && <X className="w-2.5 h-2.5" />}
                    {s}
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Advanced settings */}
          <motion.div
            className="bg-[#111120] rounded-2xl border border-white/5 overflow-hidden"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          >
            <button
              className="w-full flex items-center justify-between p-5 text-sm text-gray-400 hover:text-white transition-colors"
              onClick={() => setShowAdvanced(!showAdvanced)}
            >
              <span>⚙️ Advanced Settings</span>
              <motion.div animate={{ rotate: showAdvanced ? 180 : 0 }}>
                <ChevronDown className="w-4 h-4" />
              </motion.div>
            </button>
            <AnimatePresence>
              {showAdvanced && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-5 pb-5 grid grid-cols-2 gap-4"
                >
                  <div>
                    <label className="text-xs text-gray-500 mb-2 flex items-center gap-1"><Zap className="w-3 h-3" /> Tempo</label>
                    <select value={selectedTempo} onChange={e => setSelectedTempo(e.target.value)}
                      className="w-full bg-[#0a0a14] border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-violet-500/50">
                      {TEMPOS.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-2 flex items-center gap-1"><Key className="w-3 h-3" /> Key</label>
                    <select value={selectedKey} onChange={e => setSelectedKey(e.target.value)}
                      className="w-full bg-[#0a0a14] border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-violet-500/50">
                      {KEYS.map(k => <option key={k} value={k}>{k}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-2 flex items-center gap-1"><Clock className="w-3 h-3" /> Duration</label>
                    <select value={selectedDuration} onChange={e => setSelectedDuration(e.target.value)}
                      className="w-full bg-[#0a0a14] border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-violet-500/50">
                      {DURATIONS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-2 flex items-center gap-1"><Music className="w-3 h-3" /> Versions</label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 4].map(v => (
                        <button key={v} onClick={() => setVersions(v)}
                          className={`flex-1 py-2 rounded-lg text-sm transition-all ${versions === v ? 'bg-violet-600 text-white' : 'bg-white/5 text-gray-400 border border-white/5 hover:bg-white/10'}`}>
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="col-span-2 flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                    <div>
                      <p className="text-sm text-gray-300">Instrumental Only</p>
                      <p className="text-xs text-gray-600">No vocals, pure instrumental</p>
                    </div>
                    <button
                      onClick={() => setIsInstrumental(!isInstrumental)}
                      className={`w-10 h-5.5 rounded-full transition-colors relative ${isInstrumental ? 'bg-violet-600' : 'bg-white/10'}`}
                      style={{ height: '22px', width: '40px' }}
                    >
                      <motion.div
                        className="absolute top-0.5 w-[18px] h-[18px] rounded-full bg-white shadow-md"
                        animate={{ x: isInstrumental ? 20 : 2 }}
                        transition={{ type: 'spring', damping: 20 }}
                      />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Generate Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGenerate}
            disabled={isGenerating || (!prompt && activeTab === 'ai')}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white flex items-center justify-center gap-3 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
            <span style={{ fontWeight: 600 }}>
              {isGenerating ? 'Generating...' : `Generate ${versions > 1 ? `${versions} Versions` : 'Track'}`}
            </span>
          </motion.button>
        </div>

        {/* Right - Output */}
        <div className="col-span-2 space-y-4">
          {/* Status */}
          <AnimatePresence>
            {isGenerating && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-[#111120] rounded-2xl border border-violet-500/20 p-5"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-violet-600/20 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-violet-400 animate-pulse" />
                  </div>
                  <div>
                    <p className="text-sm text-white">AI Composing</p>
                    <p className="text-xs text-gray-500">{genStep}</p>
                  </div>
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-violet-600 to-pink-600 rounded-full"
                    animate={{ width: `${genProgress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
                <p className="text-right text-xs text-gray-600 mt-1">{Math.round(genProgress)}%</p>

                {/* Visualizer bars */}
                <div className="flex items-end gap-1 h-10 mt-4">
                  {Array.from({ length: 32 }).map((_, i) => (
                    <div key={i} className="flex-1 rounded-sm bg-violet-600/40"
                      style={{
                        height: `${20 + Math.sin(i * 0.7) * 15 + Math.random() * 10}px`,
                        animation: `waveBar 0.6s ease-in-out ${i * 0.03}s infinite alternate`,
                      }} />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Generated songs */}
          <AnimatePresence>
            {generatedSongs.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-violet-400" />
                  <h3 className="text-white text-sm">Generated Tracks</h3>
                </div>
                {generatedSongs.map(song => (
                  <motion.div
                    key={song.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-[#111120] rounded-2xl border border-violet-500/10 p-4"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <img src={song.coverUrl} alt={song.title} className="w-12 h-12 rounded-xl object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white truncate">{song.title}</p>
                        <p className="text-xs text-gray-500">{song.genre} • {song.mood} • {Math.floor(song.duration / 60)}:{String(song.duration % 60).padStart(2, '0')}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          if (currentSong?.id === song.id) togglePlay();
                          else playSong(song as any);
                        }}
                        className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 text-sm border border-violet-500/20 transition-colors"
                      >
                        {currentSong?.id === song.id && isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        {currentSong?.id === song.id && isPlaying ? 'Pause' : 'Play'}
                      </button>
                      <button
                        onClick={() => addToLibrary(song as any)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 text-sm border border-white/5 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Save
                      </button>
                      <button className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 border border-white/5 transition-colors">
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ))}

                <button onClick={handleGenerate}
                  className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 text-sm border border-white/5 transition-colors flex items-center justify-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5" />
                  Regenerate
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tips */}
          {generatedSongs.length === 0 && !isGenerating && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-[#111120] rounded-2xl border border-white/5 p-5"
            >
              <h3 className="text-sm text-gray-400 mb-4">💡 Prompt Tips</h3>
              <div className="space-y-3">
                {[
                  { tip: 'Be specific', desc: 'Include tempo, key instruments, and reference artists' },
                  { tip: 'Set the mood', desc: 'Describe the emotion or scene the music should evoke' },
                  { tip: 'Add structure', desc: 'Mention intro, verse, chorus for better results' },
                  { tip: 'Reference styles', desc: '"Like Hans Zimmer meets Daft Punk" works great' },
                ].map(({ tip, desc }) => (
                  <div key={tip} className="flex gap-3">
                    <div className="w-1 rounded-full bg-violet-600/50 flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-xs text-gray-300">{tip}</p>
                      <p className="text-xs text-gray-600">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Current settings summary */}
          <div className="bg-[#111120] rounded-2xl border border-white/5 p-4">
            <p className="text-xs text-gray-500 mb-3 uppercase tracking-wider">Current Config</p>
            <div className="space-y-2">
              {[
                ['Genre', selectedGenre],
                ['Mood', selectedMood],
                ['Key', selectedKey],
                ['Tempo', selectedTempo.split('(')[0].trim()],
                ['Duration', selectedDuration],
                ['Versions', String(versions)],
                ['Type', isInstrumental ? 'Instrumental' : 'With Vocals'],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-xs text-gray-600">{label}</span>
                  <span className="text-xs text-gray-300">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

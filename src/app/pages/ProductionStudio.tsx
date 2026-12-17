import { useState, useRef } from 'react';
import {
  Sliders, Sparkles, Music2, Zap, CheckCircle2, RefreshCw,
  Volume2, Play, Pause, ChevronRight, RotateCcw,
  Layers, Radio, Wind,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { usePlayer, INITIAL_SONGS } from '../context/PlayerContext';

// ---- Types ----
interface Track {
  id: string;
  name: string;
  color: string;
  volume: number;
  pan: number;
  muted: boolean;
  soloed: boolean;
  eq: { low: number; mid: number; high: number };
}

interface AIPreset {
  id: string;
  name: string;
  description: string;
  icon: string;
  tags: string[];
}

const AI_PRESETS: AIPreset[] = [
  { id: 'master', name: 'AI Master', description: 'Full mastering chain: EQ, compression, limiting & stereo widening', icon: '🎛️', tags: ['EQ', 'Compress', 'Limit', 'Widen'] },
  { id: 'radio', name: 'Radio Ready', description: 'Industry-standard loudness for streaming platforms', icon: '📻', tags: ['Loudness', 'LUFS -14', 'Bright'] },
  { id: 'cinematic', name: 'Cinematic', description: 'Epic orchestral spacing with deep reverb and wide stereo field', icon: '🎬', tags: ['Reverb', 'Stereo', 'Dynamics'] },
  { id: 'club', name: 'Club / EDM', description: 'Punchy bass, tight transients, energetic high end', icon: '🎵', tags: ['Bass Boost', 'Punch', 'High Energy'] },
  { id: 'lofi', name: 'Lo-Fi', description: 'Vintage warmth with tape saturation and vinyl noise', icon: '☕', tags: ['Warm', 'Tape', 'Vinyl'] },
  { id: 'hiphop', name: 'Hip-Hop', description: 'Heavy 808s, crisp hi-hats and balanced mid-range', icon: '🎤', tags: ['808', 'Crisp', 'Balanced'] },
  { id: 'acoustic', name: 'Acoustic', description: 'Natural room sound with minimal processing', icon: '🎸', tags: ['Natural', 'Room', 'Transparent'] },
  { id: 'podcast', name: 'Podcast / Voice', description: 'Clear vocal presence, noise reduction, consistent levels', icon: '🎙️', tags: ['Voice', 'Clear', 'Noise Gate'] },
];

const EFFECTS = [
  { id: 'reverb', name: 'Reverb', icon: Wind, defaultValue: 30 },
  { id: 'delay', name: 'Delay', icon: Radio, defaultValue: 20 },
  { id: 'chorus', name: 'Chorus', icon: Layers, defaultValue: 0 },
  { id: 'distortion', name: 'Distortion', icon: Zap, defaultValue: 0 },
  { id: 'compress', name: 'Compress', icon: Sliders, defaultValue: 50 },
  { id: 'stereo', name: 'Stereo Width', icon: Volume2, defaultValue: 60 },
];

const INITIAL_TRACKS: Track[] = [
  { id: 't1', name: 'Drums', color: '#f59e0b', volume: 85, pan: 0, muted: false, soloed: false, eq: { low: 2, mid: 0, high: -1 } },
  { id: 't2', name: 'Bass', color: '#8b5cf6', volume: 75, pan: -5, muted: false, soloed: false, eq: { low: 4, mid: -2, high: 0 } },
  { id: 't3', name: 'Synth Lead', color: '#06b6d4', volume: 70, pan: 10, muted: false, soloed: false, eq: { low: -3, mid: 2, high: 3 } },
  { id: 't4', name: 'Pads', color: '#ec4899', volume: 55, pan: -8, muted: false, soloed: false, eq: { low: 0, mid: -1, high: 2 } },
  { id: 't5', name: 'Vocals', color: '#10b981', volume: 80, pan: 2, muted: false, soloed: false, eq: { low: -4, mid: 3, high: 1 } },
  { id: 't6', name: 'FX', color: '#f43f5e', volume: 40, pan: 15, muted: false, soloed: false, eq: { low: 0, mid: 0, high: 4 } },
];

function Knob({ value, onChange, min = 0, max = 100, label, color = '#8b5cf6' }: {
  value: number; onChange: (v: number) => void;
  min?: number; max?: number; label?: string; color?: string;
}) {
  const isDragging = useRef(false);
  const startY = useRef(0);
  const startVal = useRef(value);

  const angle = ((value - min) / (max - min)) * 270 - 135;

  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    startY.current = e.clientY;
    startVal.current = value;
    const handleMove = (ev: MouseEvent) => {
      if (!isDragging.current) return;
      const delta = (startY.current - ev.clientY) / 100;
      const newVal = Math.min(max, Math.max(min, startVal.current + delta * (max - min)));
      onChange(Math.round(newVal));
    };
    const handleUp = () => { isDragging.current = false; };
    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup', handleUp, { once: true });
  };

  return (
    <div className="flex flex-col items-center gap-1 select-none">
      <div
        className="w-10 h-10 rounded-full bg-[#1a1a2e] border border-white/10 flex items-center justify-center cursor-ns-resize relative shadow-inner"
        onMouseDown={handleMouseDown}
      >
        <div
          className="absolute w-1 h-3.5 rounded-full origin-bottom"
          style={{
            bottom: '50%',
            left: 'calc(50% - 2px)',
            backgroundColor: color,
            transform: `rotate(${angle}deg)`,
            transformOrigin: '50% 100%',
          }}
        />
        <div className="w-4 h-4 rounded-full bg-[#252540] border border-white/10" />
      </div>
      {label && <span className="text-[9px] text-gray-600 uppercase">{label}</span>}
    </div>
  );
}

export default function ProductionStudio() {
  const [activeTab, setActiveTab] = useState<'ai' | 'manual'>('ai');
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processed, setProcessed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [processingStep, setProcessingStep] = useState('');
  const [tracks, setTracks] = useState<Track[]>(INITIAL_TRACKS);
  const [effects, setEffects] = useState<Record<string, number>>(
    Object.fromEntries(EFFECTS.map(e => [e.id, e.defaultValue]))
  );
  const [masterVolume, setMasterVolume] = useState(85);
  const [isPreview, setIsPreview] = useState(false);
  const { currentSong, isPlaying, togglePlay } = usePlayer();

  const updateTrack = (id: string, updates: Partial<Track>) => {
    setTracks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const updateEQ = (id: string, band: 'low' | 'mid' | 'high', val: number) => {
    setTracks(prev => prev.map(t => t.id === id ? { ...t, eq: { ...t.eq, [band]: val } } : t));
  };

  const resetTrack = (id: string) => {
    const orig = INITIAL_TRACKS.find(t => t.id === id);
    if (orig) setTracks(prev => prev.map(t => t.id === id ? { ...orig } : t));
  };

  const runAIProcess = async () => {
    if (!selectedPreset) return;
    setProcessing(true);
    setProcessed(false);
    setProgress(0);

    const steps = [
      'Analyzing audio spectrum...',
      'Applying EQ curve...',
      'Running dynamic compression...',
      'Enhancing stereo field...',
      'Applying preset chain...',
      'Rendering output...',
      'Finalizing master...',
    ];

    let s = 0;
    const timer = setInterval(() => {
      s++;
      setProcessingStep(steps[Math.min(s, steps.length - 1)]);
      setProgress(p => {
        const next = p + 100 / steps.length * (0.9 + Math.random() * 0.2);
        if (next >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            setProcessing(false);
            setProcessed(true);
            setProgress(100);
          }, 200);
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
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-600 to-blue-600 flex items-center justify-center">
            <Sliders className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl text-white" style={{ fontWeight: 700 }}>Production Studio</h1>
        </div>
        <p className="text-gray-500 text-sm ml-12">AI-powered or manual mixing and mastering</p>
      </motion.div>

      {/* Now playing indicator */}
      {currentSong && (
        <div className="flex items-center gap-3 mb-6 p-3 bg-white/5 rounded-xl border border-white/5">
          <img src={currentSong.coverUrl} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm text-white truncate">{currentSong.title}</p>
            <p className="text-xs text-gray-500">{currentSong.genre}</p>
          </div>
          <button onClick={togglePlay} className="p-2 rounded-lg bg-violet-600/20 hover:bg-violet-600/30 text-violet-400 transition-colors">
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <div className="text-xs text-gray-600">Loaded in studio</div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 bg-white/5 rounded-xl p-1 w-fit border border-white/5">
        {[
          { id: 'ai', label: 'AI Production', icon: Sparkles },
          { id: 'manual', label: 'Manual Mixing', icon: Sliders },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as any)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm transition-all ${
              activeTab === id ? 'bg-violet-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'ai' ? (
          <motion.div key="ai" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            {/* AI Presets grid */}
            <div className="grid grid-cols-4 gap-3 mb-6">
              {AI_PRESETS.map(preset => (
                <motion.button
                  key={preset.id}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => { setSelectedPreset(preset.id); setProcessed(false); }}
                  className={`p-4 rounded-2xl text-left transition-all border ${
                    selectedPreset === preset.id
                      ? 'bg-violet-600/20 border-violet-500/50'
                      : 'bg-[#111120] border-white/5 hover:border-white/15'
                  }`}
                >
                  <div className="text-2xl mb-2">{preset.icon}</div>
                  <p className={`text-sm mb-1 ${selectedPreset === preset.id ? 'text-violet-300' : 'text-white'}`}>{preset.name}</p>
                  <p className="text-xs text-gray-600 mb-3 leading-relaxed">{preset.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {preset.tags.map(tag => (
                      <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/5 text-gray-500 border border-white/5">
                        {tag}
                      </span>
                    ))}
                  </div>
                </motion.button>
              ))}
            </div>

            {/* Process button */}
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={runAIProcess}
                disabled={!selectedPreset || processing}
                className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {processing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                <span style={{ fontWeight: 600 }}>{processing ? 'Processing...' : 'Apply AI Production'}</span>
              </motion.button>
              {processed && (
                <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-2 px-4 py-4 rounded-2xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  Production complete!
                </motion.div>
              )}
            </div>

            {/* Progress */}
            <AnimatePresence>
              {processing && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                  className="mt-5 bg-[#111120] rounded-2xl border border-white/5 p-5"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full bg-violet-600/20 flex items-center justify-center">
                      <Sliders className="w-4 h-4 text-violet-400 animate-spin" />
                    </div>
                    <div>
                      <p className="text-sm text-white">AI Processing</p>
                      <p className="text-xs text-gray-500">{processingStep}</p>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div className="h-full bg-gradient-to-r from-violet-600 to-cyan-500 rounded-full"
                      animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
                  </div>
                  <p className="text-right text-xs text-gray-600 mt-1">{Math.round(progress)}%</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div key="manual" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="grid grid-cols-3 gap-5">
              {/* Mixer */}
              <div className="col-span-2">
                <div className="bg-[#0d0d1a] rounded-2xl border border-white/5 p-5">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-sm text-white flex items-center gap-2">
                      <Music2 className="w-4 h-4 text-violet-400" />
                      Multi-track Mixer
                    </h3>
                    <button onClick={() => setTracks(INITIAL_TRACKS)} className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-300 transition-colors">
                      <RotateCcw className="w-3 h-3" />
                      Reset All
                    </button>
                  </div>

                  {/* Tracks */}
                  <div className="space-y-0 border border-white/5 rounded-xl overflow-hidden">
                    {/* Header */}
                    <div className="grid grid-cols-[140px_1fr_80px_80px_120px_80px_30px] gap-2 px-3 py-2 bg-white/3 text-[10px] text-gray-600 uppercase tracking-wider border-b border-white/5">
                      <span>Track</span>
                      <span>Volume</span>
                      <span>Pan</span>
                      <span>EQ Low</span>
                      <span>EQ Mid/High</span>
                      <span>Mute/Solo</span>
                      <span></span>
                    </div>
                    {tracks.map(track => (
                      <div
                        key={track.id}
                        className={`grid grid-cols-[140px_1fr_80px_80px_120px_80px_30px] gap-2 items-center px-3 py-2.5 border-b border-white/5 last:border-0 ${
                          track.muted ? 'opacity-40' : ''
                        }`}
                      >
                        {/* Name */}
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-8 rounded-full flex-shrink-0" style={{ backgroundColor: track.color }} />
                          <span className="text-xs text-gray-300 truncate">{track.name}</span>
                        </div>

                        {/* Volume fader */}
                        <div className="flex items-center gap-2">
                          <input
                            type="range" min="0" max="100" value={track.volume}
                            onChange={e => updateTrack(track.id, { volume: Number(e.target.value) })}
                            className="flex-1 h-1 appearance-none bg-white/10 rounded-full cursor-pointer"
                            style={{ accentColor: track.color }}
                          />
                          <span className="text-xs text-gray-600 w-6 text-right">{track.volume}</span>
                        </div>

                        {/* Pan */}
                        <div className="flex items-center gap-1">
                          <input
                            type="range" min="-50" max="50" value={track.pan}
                            onChange={e => updateTrack(track.id, { pan: Number(e.target.value) })}
                            className="w-full h-1 appearance-none bg-white/10 rounded-full cursor-pointer"
                            style={{ accentColor: track.color }}
                          />
                          <span className="text-[10px] text-gray-600 w-6 text-right">{track.pan > 0 ? `R${track.pan}` : track.pan < 0 ? `L${Math.abs(track.pan)}` : 'C'}</span>
                        </div>

                        {/* EQ Low */}
                        <div className="flex items-center gap-1">
                          <input
                            type="range" min="-12" max="12" value={track.eq.low}
                            onChange={e => updateEQ(track.id, 'low', Number(e.target.value))}
                            className="w-full h-1 appearance-none bg-white/10 rounded-full cursor-pointer"
                            style={{ accentColor: '#f59e0b' }}
                          />
                          <span className="text-[10px] text-gray-600 w-6 text-right">{track.eq.low > 0 ? `+${track.eq.low}` : track.eq.low}</span>
                        </div>

                        {/* EQ Mid/High */}
                        <div className="flex gap-1">
                          <div className="flex-1 flex items-center gap-0.5">
                            <input
                              type="range" min="-12" max="12" value={track.eq.mid}
                              onChange={e => updateEQ(track.id, 'mid', Number(e.target.value))}
                              className="w-full h-1 appearance-none bg-white/10 rounded-full cursor-pointer"
                              style={{ accentColor: '#06b6d4' }}
                            />
                          </div>
                          <div className="flex-1 flex items-center gap-0.5">
                            <input
                              type="range" min="-12" max="12" value={track.eq.high}
                              onChange={e => updateEQ(track.id, 'high', Number(e.target.value))}
                              className="w-full h-1 appearance-none bg-white/10 rounded-full cursor-pointer"
                              style={{ accentColor: '#ec4899' }}
                            />
                          </div>
                        </div>

                        {/* Mute/Solo */}
                        <div className="flex gap-1">
                          <button
                            onClick={() => updateTrack(track.id, { muted: !track.muted })}
                            className={`px-2 py-1 rounded text-[10px] transition-colors ${track.muted ? 'bg-red-500/30 text-red-400 border border-red-500/30' : 'bg-white/5 text-gray-500 hover:bg-white/10 border border-white/5'}`}
                          >M</button>
                          <button
                            onClick={() => updateTrack(track.id, { soloed: !track.soloed })}
                            className={`px-2 py-1 rounded text-[10px] transition-colors ${track.soloed ? 'bg-yellow-500/30 text-yellow-400 border border-yellow-500/30' : 'bg-white/5 text-gray-500 hover:bg-white/10 border border-white/5'}`}
                          >S</button>
                        </div>

                        {/* Reset */}
                        <button onClick={() => resetTrack(track.id)} className="p-1 rounded hover:bg-white/5 text-gray-700 hover:text-gray-400 transition-colors">
                          <RotateCcw className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Master */}
                  <div className="mt-4 p-3 bg-white/3 rounded-xl border border-white/5 flex items-center gap-4">
                    <span className="text-xs text-gray-400 uppercase tracking-wider w-20">Master</span>
                    <input
                      type="range" min="0" max="100" value={masterVolume}
                      onChange={e => setMasterVolume(Number(e.target.value))}
                      className="flex-1 h-1.5 appearance-none bg-white/10 rounded-full cursor-pointer"
                      style={{ accentColor: '#8b5cf6' }}
                    />
                    <span className="text-xs text-gray-400 w-8 text-right">{masterVolume}</span>
                  </div>
                </div>
              </div>

              {/* Effects panel */}
              <div className="space-y-4">
                <div className="bg-[#0d0d1a] rounded-2xl border border-white/5 p-4">
                  <h3 className="text-sm text-white mb-4 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-cyan-400" />
                    FX Chain
                  </h3>
                  <div className="space-y-4">
                    {EFFECTS.map(({ id, name, icon: Icon, defaultValue }) => {
                      const val = effects[id] ?? defaultValue;
                      return (
                        <div key={id} className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-xs text-gray-400">
                              <Icon className="w-3 h-3 text-cyan-500" />
                              {name}
                            </div>
                            <span className="text-[10px] text-gray-600">{val}%</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="range" min="0" max="100" value={val}
                              onChange={e => setEffects(prev => ({ ...prev, [id]: Number(e.target.value) }))}
                              className="flex-1 h-1 appearance-none bg-white/10 rounded-full cursor-pointer"
                              style={{ accentColor: '#06b6d4' }}
                            />
                          </div>
                          <div className="w-full h-0.5 bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-cyan-700 to-cyan-500 rounded-full transition-all"
                              style={{ width: `${val}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Visualizer */}
                <div className="bg-[#0d0d1a] rounded-2xl border border-white/5 p-4">
                  <h3 className="text-sm text-gray-400 mb-3">Spectrum</h3>
                  <div className="flex items-end gap-0.5 h-16">
                    {Array.from({ length: 32 }, (_, i) => {
                      const h = Math.abs(Math.sin(i * 0.4) * 45 + Math.sin(i * 0.8) * 20) + 5;
                      const colors = ['#7c3aed', '#8b5cf6', '#a78bfa', '#06b6d4', '#ec4899'];
                      const col = colors[Math.floor(i / 7)];
                      return (
                        <div
                          key={i}
                          className="flex-1 rounded-sm opacity-70"
                          style={{
                            height: `${isPreview ? h + Math.random() * 20 : h}px`,
                            backgroundColor: col,
                            animation: isPreview ? `waveBar 0.4s ease-in-out ${i * 0.02}s infinite alternate` : 'none',
                          }}
                        />
                      );
                    })}
                  </div>
                  <div className="flex justify-between text-[9px] text-gray-700 mt-1">
                    <span>20Hz</span><span>200Hz</span><span>2kHz</span><span>20kHz</span>
                  </div>
                </div>

                {/* Export */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsPreview(!isPreview)}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white text-sm"
                >
                  {isPreview ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {isPreview ? 'Stop Preview' : 'Preview Mix'}
                </motion.button>
                <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 text-sm border border-white/5 transition-colors">
                  <ChevronRight className="w-4 h-4" />
                  Export Mix
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

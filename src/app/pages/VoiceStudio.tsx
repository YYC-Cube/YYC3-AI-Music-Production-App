import { useState, useRef, useEffect } from 'react';
import {
  Mic, Square, Play, Pause, Upload, Trash2, Download,
  ArrowRight, Check, AlertCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router';

interface Recording {
  id: string;
  name: string;
  duration: number;
  blob?: Blob;
  url: string;
  createdAt: string;
  type: 'recorded' | 'uploaded';
}

let recCounter = 1;

function formatDur(s: number) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export default function VoiceStudio() {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [micError, setMicError] = useState('');
  const [canvasData, setCanvasData] = useState<number[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [enhancements, setEnhancements] = useState<Record<string, boolean>>({
    'Noise Reduction': true,
    'Voice Clarity': false,
    'Pitch Correction': false,
    'Voice Cloning': false,
  });

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const canvasTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number>(0);
  const navigate = useNavigate();

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (canvasTimerRef.current) clearInterval(canvasTimerRef.current);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Animate canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width = canvas.offsetWidth;
    const h = canvas.height = canvas.offsetHeight;

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);

      if (isRecording && !isPaused) {
        // Animated waveform
        const bars = 60;
        const bw = (w - bars * 2) / bars;
        for (let i = 0; i < bars; i++) {
          const bh = Math.abs(Math.sin(Date.now() * 0.003 + i * 0.4) * 0.5 + Math.sin(Date.now() * 0.007 + i * 0.8) * 0.3) * (h * 0.8);
          const x = i * (bw + 2);
          const y = (h - Math.max(3, bh)) / 2;
          ctx.fillStyle = `rgba(139, 92, 246, ${0.5 + Math.random() * 0.5})`;
          ctx.beginPath();
          ctx.roundRect(x, y, bw, Math.max(3, bh), 2);
          ctx.fill();
        }
      } else {
        // Static dim bars
        const bars = 60;
        const bw = (w - bars * 2) / bars;
        for (let i = 0; i < bars; i++) {
          const bh = Math.abs(Math.sin(i * 0.5) * 0.4 + Math.sin(i * 0.13) * 0.3) * h * 0.5;
          const x = i * (bw + 2);
          const y = (h - Math.max(2, bh)) / 2;
          ctx.fillStyle = 'rgba(139, 92, 246, 0.15)';
          ctx.beginPath();
          ctx.roundRect(x, y, bw, Math.max(2, bh), 2);
          ctx.fill();
        }
      }

      animFrameRef.current = requestAnimationFrame(draw);
    }

    animFrameRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [isRecording, isPaused]);

  const startRecording = async () => {
    setMicError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      chunksRef.current = [];

      mr.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        const rec: Recording = {
          id: `rec-${Date.now()}`,
          name: `Recording ${recCounter++}`,
          duration: recordingTime,
          blob,
          url,
          createdAt: new Date().toLocaleTimeString(),
          type: 'recorded',
        };
        setRecordings(prev => [rec, ...prev]);
        stream.getTracks().forEach(t => t.stop());
      };

      mr.start(100);
      setIsRecording(true);
      setIsPaused(false);
      setRecordingTime(0);
      timerRef.current = setInterval(() => setRecordingTime(t => t + 1), 1000);
    } catch (e) {
      setMicError('Microphone access denied. Please allow microphone access in your browser settings.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const pauseRecording = () => {
    if (!mediaRecorderRef.current) return;
    if (isPaused) {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      timerRef.current = setInterval(() => setRecordingTime(t => t + 1), 1000);
    } else {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('audio/')) return;
      const url = URL.createObjectURL(file);
      const audio = new Audio(url);
      audio.onloadedmetadata = () => {
        const rec: Recording = {
          id: `up-${Date.now()}-${Math.random()}`,
          name: file.name.replace(/\.[^.]+$/, ''),
          duration: Math.round(audio.duration),
          url,
          createdAt: 'Uploaded',
          type: 'uploaded',
        };
        setRecordings(prev => [rec, ...prev]);
      };
    });
  };

  const playRecording = (rec: Recording) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (playingId === rec.id) {
      setPlayingId(null);
      return;
    }
    const a = new Audio(rec.url);
    audioRef.current = a;
    a.play();
    setPlayingId(rec.id);
    a.onended = () => setPlayingId(null);
  };

  const deleteRecording = (id: string) => {
    if (playingId === id && audioRef.current) {
      audioRef.current.pause();
      setPlayingId(null);
    }
    setRecordings(prev => prev.filter(r => r.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  return (
    <div className="min-h-full px-8 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-600 to-rose-600 flex items-center justify-center">
            <Mic className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl text-white" style={{ fontWeight: 700 }}>Voice Studio</h1>
        </div>
        <p className="text-gray-500 text-sm ml-12">Record your voice or upload audio files to use in your productions</p>
      </motion.div>

      <div className="grid grid-cols-5 gap-6">
        {/* Recorder */}
        <div className="col-span-3 space-y-5">
          {/* Main recorder */}
          <motion.div
            className="bg-[#111120] rounded-3xl border border-white/5 p-8 text-center"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            {/* Waveform canvas */}
            <div className="mb-6 h-24 relative">
              <canvas ref={canvasRef} className="w-full h-full" />
              {isRecording && (
                <div className="absolute top-2 right-2 flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-xs text-red-400">REC</span>
                </div>
              )}
            </div>

            {/* Timer */}
            <motion.div
              className="text-5xl text-white mb-2 tabular-nums"
              style={{ fontWeight: 200, fontFamily: 'monospace' }}
              animate={{ opacity: isPaused ? 0.4 : 1 }}
            >
              {formatDur(recordingTime)}
            </motion.div>
            <p className="text-xs text-gray-600 mb-8">
              {isRecording ? (isPaused ? 'Paused' : 'Recording...') : 'Ready to record'}
            </p>

            {/* Mic error */}
            {micError && (
              <div className="flex items-center gap-2 text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-xl p-3 mb-4 text-left">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{micError}</span>
              </div>
            )}

            {/* Controls */}
            <div className="flex items-center justify-center gap-4">
              {!isRecording ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={startRecording}
                  className="w-20 h-20 rounded-full bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center shadow-2xl shadow-red-500/30 hover:shadow-red-500/50 transition-shadow"
                >
                  <Mic className="w-8 h-8 text-white" />
                </motion.button>
              ) : (
                <>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={pauseRecording}
                    className="w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center hover:bg-white/15 transition-colors"
                  >
                    {isPaused ? <Play className="w-6 h-6 text-white ml-0.5" /> : <Pause className="w-6 h-6 text-white" />}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={stopRecording}
                    className="w-20 h-20 rounded-full bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center shadow-2xl shadow-red-500/30 animate-pulse"
                  >
                    <Square className="w-8 h-8 text-white fill-white" />
                  </motion.button>
                </>
              )}
            </div>
          </motion.div>

          {/* Upload zone */}
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className={`bg-[#111120] rounded-2xl border-2 border-dashed transition-all p-8 text-center ${
              dragOver ? 'border-violet-500 bg-violet-500/5' : 'border-white/10 hover:border-white/20'
            }`}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); handleFileUpload(e.dataTransfer.files); }}
          >
            <Upload className={`w-8 h-8 mx-auto mb-3 ${dragOver ? 'text-violet-400' : 'text-gray-600'}`} />
            <p className="text-gray-400 text-sm mb-1">Drop audio files here</p>
            <p className="text-gray-700 text-xs mb-4">Supports MP3, WAV, FLAC, AAC, OGG</p>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 text-violet-400 text-sm border border-violet-500/20 cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5" />
              Browse Files
              <input type="file" accept="audio/*" multiple className="hidden" onChange={e => handleFileUpload(e.target.files)} />
            </label>
          </motion.div>
        </div>

        {/* Recordings list */}
        <div className="col-span-2">
          <motion.div
            className="bg-[#111120] rounded-2xl border border-white/5 overflow-hidden"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center justify-between p-4 border-b border-white/5">
              <h3 className="text-sm text-white">Recordings</h3>
              <span className="text-xs text-gray-600 bg-white/5 px-2 py-0.5 rounded-full">{recordings.length}</span>
            </div>

            {recordings.length === 0 ? (
              <div className="p-8 text-center">
                <Mic className="w-8 h-8 text-gray-700 mx-auto mb-2" />
                <p className="text-gray-600 text-sm">No recordings yet</p>
                <p className="text-gray-700 text-xs">Record or upload audio above</p>
              </div>
            ) : (
              <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto">
                <AnimatePresence>
                  {recordings.map(rec => (
                    <motion.div
                      key={rec.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className={`flex items-center gap-3 p-3 hover:bg-white/5 transition-colors cursor-pointer ${selectedId === rec.id ? 'bg-violet-600/10' : ''}`}
                      onClick={() => setSelectedId(rec.id === selectedId ? null : rec.id)}
                    >
                      <button
                        onClick={e => { e.stopPropagation(); playRecording(rec); }}
                        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                          playingId === rec.id ? 'bg-violet-600' : 'bg-white/10 hover:bg-white/15'
                        }`}
                      >
                        {playingId === rec.id ? <Pause className="w-3.5 h-3.5 text-white" /> : <Play className="w-3.5 h-3.5 text-white ml-0.5" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-200 truncate">{rec.name}</p>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-600">{formatDur(rec.duration)}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/5 text-gray-600">{rec.type}</span>
                        </div>
                      </div>
                      {selectedId === rec.id && <Check className="w-3.5 h-3.5 text-violet-400 flex-shrink-0" />}
                      <button
                        onClick={e => { e.stopPropagation(); deleteRecording(rec.id); }}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-gray-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}

            {recordings.length > 0 && (
              <div className="p-3 border-t border-white/5 space-y-2">
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => navigate('/production')}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-sm transition-all"
                >
                  <ArrowRight className="w-4 h-4" />
                  Send to Production
                </motion.button>
                <button className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 text-sm border border-white/5 transition-colors">
                  <Download className="w-3.5 h-3.5" />
                  Export All
                </button>
              </div>
            )}
          </motion.div>

          {/* AI Enhancement options */}
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="mt-4 bg-[#111120] rounded-2xl border border-white/5 p-4"
          >
            <h3 className="text-sm text-gray-400 mb-3">🤖 AI Voice Enhancements</h3>
            <div className="space-y-2">
              {[
                { label: 'Noise Reduction', desc: 'Remove background noise' },
                { label: 'Voice Clarity', desc: 'Enhance vocal presence' },
                { label: 'Pitch Correction', desc: 'Auto-tune subtle correction' },
                { label: 'Voice Cloning', desc: 'AI voice style transfer' },
              ].map(({ label, desc }) => {
                const on = enhancements[label];
                return (
                  <div key={label} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 transition-colors">
                    <div>
                      <p className="text-xs text-gray-300">{label}</p>
                      <p className="text-[10px] text-gray-600">{desc}</p>
                    </div>
                    <button
                      onClick={() => setEnhancements(prev => ({ ...prev, [label]: !prev[label] }))}
                      className={`w-8 h-4 rounded-full transition-colors relative flex-shrink-0 ${on ? 'bg-violet-600' : 'bg-white/10'}`}
                    >
                      <motion.div
                        className="absolute top-0.5 w-3 h-3 rounded-full bg-white shadow"
                        animate={{ x: on ? 17 : 2 }}
                        transition={{ type: 'spring', damping: 20 }}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
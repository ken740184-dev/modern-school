'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';

interface Track { title: string; artist: string; audioUrl: string; coverImage: string; duration: string; }
interface Props { title?: string; subtitle?: string; style?: string; autoplay?: boolean; showPlaylist?: boolean; accentColor?: string; tracks?: Track[]; }

export function AudioPlayerBlock({ title, subtitle, style = 'card', autoplay = false, showPlaylist = true, accentColor = '#3b82f6', tracks = [] }: Props) {
  const [trackIdx, setTrackIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const track = tracks[trackIdx];

  useEffect(() => {
    if (!audioRef.current || !track) return;
    audioRef.current.src = track.audioUrl;
    if (autoplay || playing) audioRef.current.play().then(() => setPlaying(true)).catch(() => {});
    else setPlaying(false);
  }, [trackIdx, track]);

  const toggle = () => {
    if (!audioRef.current) return;
    if (playing) { audioRef.current.pause(); setPlaying(false); }
    else { audioRef.current.play(); setPlaying(true); }
  };
  const onTimeUpdate = () => { if (!audioRef.current) return; setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100 || 0); };
  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    audioRef.current.currentTime = ((e.clientX - rect.left) / rect.width) * audioRef.current.duration;
  };
  const changeVolume = (v: number) => { setVolume(v); if (audioRef.current) audioRef.current.volume = v; };

  if (tracks.length === 0) return (
    <section className="py-16 px-4 text-center">
      <div className="text-5xl mb-4">🎵</div>
      <p className="text-muted-foreground">No tracks added yet.</p>
    </section>
  );

  const waveform = [...Array(24)].map((_, i) => ({
    height: playing ? `${Math.random() * 60 + 20}%` : '30%',
  }));

  return (
    <section className="py-16 px-4">
      <div className="max-w-3xl mx-auto">
        {(title || subtitle) && (
          <div className="text-center mb-8">
            {title && <h2 className="text-3xl font-black mb-2">{title}</h2>}
            {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
          </div>
        )}

        <div className={cn('rounded-2xl overflow-hidden', style === 'card' && 'border shadow-lg bg-card', style === 'minimal' && 'py-4')}>
          {/* Card header */}
          {style === 'card' && track?.coverImage && (
            <div className="relative h-48 overflow-hidden">
              <img src={track.coverImage} alt={track.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-4 left-4 text-white">
                <p className="font-bold text-lg">{track.title}</p>
                <p className="text-sm opacity-80">{track.artist}</p>
              </div>
            </div>
          )}

          <div className="p-6">
            {/* Waveform */}
            {style === 'waveform' && (
              <div className="flex items-end gap-0.5 h-16 mb-4">
                {[...Array(40)].map((_, i) => (
                  <div key={i} className="flex-1 rounded-full transition-all duration-150"
                    style={{ backgroundColor: accentColor, height: playing ? `${Math.sin(i * 0.4 + Date.now() * 0.001) * 50 + 50}%` : '20%', animationDelay: `${i * 50}ms` }} />
                ))}
              </div>
            )}

            {/* Track info (minimal) */}
            {style !== 'card' && track && (
              <div className="flex items-center gap-4 mb-4">
                {track.coverImage && <img src={track.coverImage} alt="" className="w-14 h-14 rounded-lg object-cover" />}
                <div>
                  <p className="font-bold">{track.title}</p>
                  <p className="text-sm text-muted-foreground">{track.artist}</p>
                </div>
              </div>
            )}

            {/* Progress bar */}
            <div className="cursor-pointer mb-4" onClick={seek}>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, backgroundColor: accentColor }} />
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button onClick={() => setTrackIdx(Math.max(0, trackIdx - 1))} className="text-muted-foreground hover:text-foreground transition-colors">
                  <SkipBack className="w-5 h-5" />
                </button>
                <button onClick={toggle} className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow transition-transform hover:scale-105" style={{ backgroundColor: accentColor }}>
                  {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <button onClick={() => setTrackIdx(Math.min(tracks.length - 1, trackIdx + 1))} className="text-muted-foreground hover:text-foreground transition-colors">
                  <SkipForward className="w-5 h-5" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setMuted(!muted)} className="text-muted-foreground hover:text-foreground">
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <input type="range" min={0} max={1} step={0.01} value={muted ? 0 : volume}
                  onChange={e => changeVolume(parseFloat(e.target.value))} className="w-20 h-1 accent-primary" />
              </div>
            </div>
          </div>
        </div>

        {/* Playlist */}
        {showPlaylist && tracks.length > 1 && (
          <div className="mt-4 space-y-1">
            {tracks.map((t, i) => (
              <button key={i} onClick={() => setTrackIdx(i)}
                className={cn('w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors hover:bg-muted', i === trackIdx && 'bg-primary/10 border border-primary/30')}>
                {t.coverImage && <img src={t.coverImage} alt="" className="w-10 h-10 rounded-lg object-cover" />}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{t.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{t.artist}</p>
                </div>
                <span className="text-xs text-muted-foreground">{t.duration}</span>
              </button>
            ))}
          </div>
        )}

        <audio ref={audioRef} onTimeUpdate={onTimeUpdate} onEnded={() => { if (trackIdx < tracks.length - 1) setTrackIdx(trackIdx + 1); else setPlaying(false); }} />
      </div>
    </section>
  );
}

'use client';
import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface PlaylistItem { title: string; videoUrl: string; posterImage: string; }
interface Props {
  title?: string; subtitle?: string; videoType?: string; videoUrl?: string;
  posterImage?: string; autoplay?: boolean; muted?: boolean; loop?: boolean;
  showControls?: boolean; allowFullscreen?: boolean; aspectRatio?: string;
  width?: string; alignment?: string; rounded?: boolean; shadow?: boolean;
  caption?: string; playlist?: PlaylistItem[];
}

const aspectMap: Record<string, string> = { '16:9': 'aspect-video', '4:3': 'aspect-[4/3]', '1:1': 'aspect-square', '21:9': 'aspect-[21/9]' };
const widthMap: Record<string, string> = { full: 'w-full', large: 'max-w-4xl', medium: 'max-w-2xl' };
const alignMap: Record<string, string> = { left: 'mr-auto', center: 'mx-auto', right: 'ml-auto' };

function getYouTubeId(url: string) { const m = url.match(/(?:v=|youtu\.be\/)([^&?]+)/); return m?.[1] || ''; }
function getVimeoId(url: string) { const m = url.match(/vimeo\.com\/(\d+)/); return m?.[1] || ''; }

export function VideoPlayerBlock({
  title, subtitle, videoType = 'youtube', videoUrl = '', posterImage,
  autoplay = false, muted = false, loop = false, showControls = true,
  allowFullscreen = true, aspectRatio = '16:9', width = 'large',
  alignment = 'center', rounded = false, shadow = false, caption, playlist = [],
}: Props) {
  const [activeUrl, setActiveUrl] = useState(videoUrl);
  const [activePoster, setActivePoster] = useState(posterImage || '');
  const videoRef = useRef<HTMLVideoElement>(null);

  const renderPlayer = () => {
    const cls = cn(aspectMap[aspectRatio] || 'aspect-video', 'w-full', rounded && 'rounded-2xl');
    if (videoType === 'youtube') {
      const id = getYouTubeId(activeUrl);
      return <iframe className={cls} src={`https://www.youtube.com/embed/${id}?${autoplay ? 'autoplay=1&' : ''}${muted ? 'mute=1&' : ''}${loop ? `loop=1&playlist=${id}&` : ''}controls=${showControls ? 1 : 0}`} allow="autoplay; fullscreen" allowFullScreen={allowFullscreen} />;
    }
    if (videoType === 'vimeo') {
      const id = getVimeoId(activeUrl);
      return <iframe className={cls} src={`https://player.vimeo.com/video/${id}?${autoplay ? 'autoplay=1&' : ''}${muted ? 'muted=1&' : ''}${loop ? 'loop=1&' : ''}`} allowFullScreen={allowFullscreen} />;
    }
    return (
      <video ref={videoRef} className={cls} src={activeUrl} poster={activePoster}
        autoPlay={autoplay} muted={muted} loop={loop} controls={showControls}
        playsInline preload="metadata" />
    );
  };

  return (
    <section className="py-16 px-4">
      <div className="max-w-7xl mx-auto">
        {(title || subtitle) && (
          <div className="text-center mb-8">
            {title && <h2 className="text-3xl font-black mb-2">{title}</h2>}
            {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
          </div>
        )}
        <div className={cn('flex gap-6', playlist.length > 0 && 'flex-col lg:flex-row')}>
          <div className={cn(widthMap[width] || 'max-w-4xl', alignMap[alignment], shadow && 'shadow-2xl')}>
            {renderPlayer()}
            {caption && <p className="mt-3 text-sm text-muted-foreground text-center italic">{caption}</p>}
          </div>
          {playlist.length > 0 && (
            <div className="lg:w-72 flex-shrink-0">
              <h3 className="font-bold text-sm uppercase tracking-wider mb-3 text-muted-foreground">Playlist</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {[{ title: title || 'Main Video', videoUrl, posterImage: posterImage || '' }, ...playlist].map((item, i) => (
                  <button key={i} onClick={() => { setActiveUrl(item.videoUrl); setActivePoster(item.posterImage); }}
                    className={cn('w-full flex gap-3 p-2 rounded-lg text-left transition-colors hover:bg-muted', activeUrl === item.videoUrl && 'bg-primary/10 border border-primary/30')}>
                    <div className="w-16 h-10 rounded bg-muted overflow-hidden flex-shrink-0">
                      {item.posterImage && <img src={item.posterImage} alt="" className="w-full h-full object-cover" />}
                    </div>
                    <span className="text-sm font-medium line-clamp-2">{item.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

'use client';
import { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface GalleryItem { imageUrl: string; category: string; title: string; caption: string; linkUrl?: string; }
interface Props {
  eyebrowLabel?: string; title?: string; subtitle?: string;
  layout?: string; columns?: number; showFilters?: boolean; filterOptions?: string[];
  showSearch?: boolean; lightbox?: boolean; showCaptions?: boolean;
  hoverEffect?: string; animation?: string; items?: GalleryItem[];
}

const hoverClasses: Record<string, string> = {
  zoom: 'group-hover:scale-110', overlay: '', blur: 'group-hover:blur-sm', none: '',
};

export function ImageGalleryBlock({
  eyebrowLabel, title, subtitle, layout = 'grid', columns = 3,
  showFilters = false, filterOptions = [], showSearch = false,
  lightbox = true, showCaptions = false, hoverEffect = 'overlay',
  animation = 'staggered', items = [],
}: Props) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [visible, setVisible] = useState<boolean[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  const categories = ['All', ...Array.from(new Set(items.map(i => i.category).filter(Boolean)))];
  const filtered = items.filter(i => {
    const matchCat = activeFilter === 'All' || i.category === activeFilter;
    const matchSearch = !search || i.title.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  useEffect(() => {
    if (animation === 'none') { setVisible(filtered.map(() => true)); return; }
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { setVisible(filtered.map(() => true)); obs.disconnect(); }});
    }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [filtered.length, animation]);

  const colClass = columns === 2 ? 'grid-cols-2' : columns === 4 ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-2 md:grid-cols-3';

  return (
    <section className="py-16 px-4">
      <div className="max-w-7xl mx-auto">
        {(eyebrowLabel || title || subtitle) && (
          <div className="text-center mb-10">
            {eyebrowLabel && <p className="text-sm font-semibold uppercase tracking-widest text-primary mb-2 opacity-70">{eyebrowLabel}</p>}
            {title && <h2 className="text-3xl md:text-4xl font-black mb-3">{title}</h2>}
            {subtitle && <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{subtitle}</p>}
          </div>
        )}

        <div className="flex flex-wrap gap-3 items-center justify-between mb-6">
          {showFilters && (
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button key={cat} onClick={() => setActiveFilter(cat)}
                  className={cn('px-4 py-1.5 rounded-full text-sm font-medium transition-all border', activeFilter === cat ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50')}>
                  {cat}
                </button>
              ))}
            </div>
          )}
          {showSearch && (
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search images..."
              className="border rounded-lg px-3 py-1.5 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 w-48" />
          )}
        </div>

        {layout === 'carousel' ? (
          <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory">
            {filtered.map((item, i) => (
              <div key={i} className="flex-shrink-0 w-72 snap-start group relative overflow-hidden rounded-xl cursor-pointer"
                onClick={() => lightbox && setLightboxIdx(i)}>
                <img src={item.imageUrl} alt={item.title} className={cn('w-full h-56 object-cover transition-all duration-500', hoverClasses[hoverEffect])} />
                <div className={cn('absolute inset-0 bg-gradient-to-t from-black/70 to-transparent transition-opacity duration-300', hoverEffect === 'overlay' ? 'opacity-0 group-hover:opacity-100' : 'opacity-100')}>
                  <div className="absolute bottom-3 left-3">
                    {item.category && <span className="text-xs font-bold text-primary uppercase tracking-wider">{item.category}</span>}
                    {item.title && <p className="text-white font-bold text-sm">{item.title}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div ref={ref} className={cn('grid gap-4', colClass)}>
            {filtered.map((item, i) => (
              <div key={i} onClick={() => lightbox && setLightboxIdx(i)}
                className={cn('group relative overflow-hidden rounded-xl cursor-pointer transition-all duration-500',
                  animation !== 'none' && (visible[i] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'),
                  animation === 'staggered' && `transition-delay-[${i * 80}ms]`,
                  layout === 'masonry' && i % 3 === 1 ? 'row-span-2' : ''
                )}>
                <img src={item.imageUrl} alt={item.title}
                  className={cn('w-full object-cover transition-all duration-500', layout === 'masonry' && i % 3 === 1 ? 'h-80' : 'h-56', hoverClasses[hoverEffect])} />
                <div className={cn('absolute inset-0 bg-gradient-to-t from-black/70 to-transparent transition-opacity duration-300', hoverEffect === 'overlay' ? 'opacity-0 group-hover:opacity-100' : 'opacity-100')}>
                  <div className="absolute bottom-3 left-3">
                    {item.category && <span className="text-xs font-bold text-primary uppercase tracking-wider">{item.category}</span>}
                    {item.title && <p className="text-white font-bold text-sm">{item.title}</p>}
                  </div>
                </div>
                {showCaptions && item.caption && (
                  <p className="mt-1 text-xs text-muted-foreground px-1">{item.caption}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {items.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <div className="text-5xl mb-4">🖼️</div>
            <p>No gallery items yet.</p>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && lightboxIdx !== null && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center" onClick={() => setLightboxIdx(null)}>
          <button className="absolute top-4 right-4 text-white text-3xl">✕</button>
          <button className="absolute left-4 text-white text-3xl" onClick={e => { e.stopPropagation(); setLightboxIdx(Math.max(0, lightboxIdx - 1)); }}>‹</button>
          <img src={filtered[lightboxIdx]?.imageUrl} alt="" className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg" onClick={e => e.stopPropagation()} />
          <button className="absolute right-4 text-white text-3xl" onClick={e => { e.stopPropagation(); setLightboxIdx(Math.min(filtered.length - 1, lightboxIdx + 1)); }}>›</button>
          <p className="absolute bottom-4 text-white text-sm">{lightboxIdx + 1} / {filtered.length}</p>
        </div>
      )}
    </section>
  );
}

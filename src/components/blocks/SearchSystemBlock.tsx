'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Search, X, Loader2 } from 'lucide-react';
import { collection, query, where, getDocs, limit, orderBy } from 'firebase/firestore';
import { db } from '@/firebase';

interface Props { placeholder?: string; searchTargets?: string[]; style?: string; showFilters?: boolean; showSuggestions?: boolean; resultsLayout?: string; maxResults?: number; highlightMatches?: boolean; width?: string; alignment?: string; }

interface Result { id: string; title: string; body: string; type: string; url?: string; }

const widthCls: Record<string, string> = { full: 'w-full', large: 'max-w-3xl', medium: 'max-w-xl' };
const alignCls: Record<string, string> = { left: 'mr-auto', center: 'mx-auto', right: 'ml-auto' };

function highlight(text: string, query: string) {
  if (!query) return text;
  const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')})`, 'gi'));
  return parts.map((p, i) => p.toLowerCase() === query.toLowerCase() ? <mark key={i} className="bg-yellow-200 dark:bg-yellow-800 px-0.5 rounded">{p}</mark> : p);
}

export function SearchSystemBlock({ placeholder = 'Search...', searchTargets = ['notices','events'], style = 'bar', showFilters = false, showSuggestions = true, resultsLayout = 'list', maxResults = 10, highlightMatches = true, width = 'full', alignment = 'center' }: Props) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [activeType, setActiveType] = useState('all');
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const doSearch = useCallback(async (term: string) => {
    if (!term.trim() || !db) { setResults([]); return; }
    setLoading(true);
    const all: Result[] = [];
    const targets = activeType === 'all' ? searchTargets : [activeType];
    await Promise.all(targets.map(async col => {
      try {
        const snap = await getDocs(query(collection(db!, col), limit(maxResults)));
        snap.docs.forEach(d => {
          const data = d.data();
          const text = JSON.stringify(data).toLowerCase();
          if (text.includes(term.toLowerCase())) {
            all.push({ id: d.id, title: data.title || data.name || d.id, body: data.body || data.description || data.subtitle || '', type: col });
          }
        });
      } catch {}
    }));
    setResults(all.slice(0, maxResults));
    setLoading(false);
  }, [searchTargets, activeType, maxResults]);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(q), 400);
  }, [q, doSearch]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => { if (!containerRef.current?.contains(e.target as Node)) setExpanded(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = activeType === 'all' ? results : results.filter(r => r.type === activeType);

  const SearchBar = (
    <div ref={containerRef} className={cn(widthCls[width] || 'w-full', alignCls[alignment])}>
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input
          value={q} onChange={e => { setQ(e.target.value); setExpanded(true); }} onFocus={() => setExpanded(true)}
          placeholder={placeholder}
          suppressHydrationWarning
          className={cn('w-full pl-12 pr-10 py-3 rounded-2xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all', style === 'hero' && 'py-5 text-lg shadow-lg')}
        />
        {q && <button onClick={() => { setQ(''); setResults([]); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>}
      </div>

      {/* Results dropdown */}
      {expanded && (q || results.length > 0) && (
        <div className="absolute z-40 mt-2 w-full bg-card border rounded-2xl shadow-xl overflow-hidden">
          {/* Filter tabs */}
          {showFilters && (
            <div className="flex gap-1 p-2 border-b overflow-x-auto">
              {['all', ...searchTargets].map(t => (
                <button key={t} onClick={() => setActiveType(t)} className={cn('px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors capitalize', activeType === t ? 'bg-primary text-primary-foreground' : 'hover:bg-muted')}>
                  {t}
                </button>
              ))}
            </div>
          )}
          {loading && <div className="flex items-center justify-center p-6"><Loader2 className="w-5 h-5 animate-spin text-primary" /></div>}
          {!loading && filtered.length === 0 && q && (
            <div className="p-6 text-center text-sm text-muted-foreground">No results for &quot;{q}&quot;</div>
          )}
          {!loading && filtered.length > 0 && (
            <div className={cn('max-h-80 overflow-y-auto', resultsLayout === 'cards' && 'grid grid-cols-2 gap-2 p-2')}>
              {filtered.map(r => (
                <div key={`${r.type}-${r.id}`} className={cn('flex gap-3 p-3 hover:bg-muted/50 transition-colors cursor-pointer', resultsLayout === 'cards' && 'rounded-xl border')}>
                  <span className="inline-block px-1.5 py-0.5 bg-primary/10 text-primary text-xs rounded-full font-medium capitalize flex-shrink-0 self-start mt-0.5">{r.type}</span>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm">{highlightMatches ? highlight(r.title, q) : r.title}</p>
                    {r.body && <p className="text-xs text-muted-foreground line-clamp-1">{highlightMatches ? highlight(r.body.slice(0,100), q) : r.body.slice(0,100)}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (style === 'hero') return (
    <section className="py-24 px-4 bg-gradient-to-br from-primary/10 to-background">
      <div className="max-w-3xl mx-auto text-center">
        <h2 className="text-3xl font-black mb-6">What are you looking for?</h2>
        <div className="relative">{SearchBar}</div>
      </div>
    </section>
  );

  if (style === 'minimal') return (
    <div className="relative inline-block">
      <button onClick={() => setExpanded(!expanded)} className="p-2 rounded-lg hover:bg-muted transition-colors"><Search className="w-5 h-5" /></button>
      {expanded && <div className="absolute right-0 top-10 z-40 w-80">{SearchBar}</div>}
    </div>
  );

  return (
    <section className="py-8 px-4">
      <div className="relative max-w-7xl mx-auto">{SearchBar}</div>
    </section>
  );
}

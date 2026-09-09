'use client';

import React, { useState, useRef } from 'react';
import { cn } from '@/lib/utils';
import { initializeFirebase } from '@/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { Search, X, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

type SearchTarget = 'notices' | 'posts' | 'events' | 'courses' | 'faculty' | 'all';

interface SearchBarBlockProps {
  placeholder?: string;
  searchTarget?: SearchTarget;
  style?: 'minimal' | 'bordered' | 'hero';
  showResults?: boolean;
  redirectTo?: string;
  width?: 'full' | 'large' | 'medium';
  alignment?: 'left' | 'center' | 'right';
}

const COLLECTIONS: Record<SearchTarget, string[]> = {
  notices: ['notices'],
  posts: ['posts'],
  events: ['cmsEvents'],
  courses: ['courses'],
  faculty: ['faculty'],
  all: ['notices', 'posts', 'cmsEvents', 'courses', 'faculty'],
};

interface SearchResult {
  id: string;
  title: string;
  source: string;
  slug?: string;
}

export function SearchBarBlock({
  placeholder = 'Search...', searchTarget = 'all', style = 'bordered',
  showResults = true, redirectTo, width = 'large', alignment = 'center',
}: SearchBarBlockProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<any>(null);

  const widthClass = { full: 'w-full', large: 'max-w-2xl w-full', medium: 'max-w-md w-full' }[width];
  const alignClass = { left: 'justify-start', center: 'justify-center', right: 'justify-end' }[alignment];

  const doSearch = async (q: string) => {
    if (q.length < 2) { setResults([]); return; }
    setLoading(true);
    try {
      const { firestore } = initializeFirebase();
      if (!firestore) { setLoading(false); return; }
      const cols = COLLECTIONS[searchTarget];
      const all: SearchResult[] = [];
      const lower = q.toLowerCase();
      for (const col of cols) {
        const snap = await getDocs(collection(firestore, col));
        snap.docs.forEach(doc => {
          const data = doc.data();
          const t = (data.title || data.name || '').toLowerCase();
          if (t.includes(lower)) {
            all.push({ id: doc.id, title: data.title || data.name || '', source: col, slug: data.slug });
          }
        });
      }
      setResults(all.slice(0, 8));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (val: string) => {
    setQuery(val);
    if (redirectTo) return;
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => doSearch(val), 350);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    if (redirectTo) {
      router.push(`${redirectTo}?q=${encodeURIComponent(query)}`);
    } else {
      doSearch(query);
    }
  };

  const inputCls = cn(
    'flex-1 bg-transparent outline-none text-foreground placeholder-muted-foreground',
    style === 'hero' ? 'text-xl py-2' : 'text-sm py-2.5',
  );

  const containerCls = cn(
    'flex items-center gap-3 relative',
    style === 'bordered' && 'border border-border rounded-2xl px-4 bg-card shadow-sm focus-within:ring-2 focus-within:ring-primary/30 focus-within:border-primary transition',
    style === 'minimal' && 'border-b-2 border-border px-2 focus-within:border-primary transition',
    style === 'hero' && 'border-2 border-border rounded-3xl px-6 bg-card shadow-xl focus-within:ring-4 focus-within:ring-primary/20 focus-within:border-primary transition',
  );

  return (
    <div className={cn('py-8 px-6', style === 'hero' && 'py-16')}>
      <div className={cn('mx-auto flex', alignClass)}>
        <div className={widthClass}>
          <form onSubmit={handleSubmit} className={containerCls}>
            {loading ? <Loader2 className="w-5 h-5 text-muted-foreground animate-spin flex-shrink-0" /> : <Search className="w-5 h-5 text-muted-foreground flex-shrink-0" />}
            <input ref={inputRef} type="text" placeholder={placeholder} value={query} onChange={e => handleChange(e.target.value)}
              onFocus={() => setFocused(true)} onBlur={() => setTimeout(() => setFocused(false), 200)}
              suppressHydrationWarning
              className={inputCls} />
            {query && <button type="button" onClick={() => { setQuery(''); setResults([]); }} className="flex-shrink-0 text-muted-foreground hover:text-foreground transition"><X className="w-4 h-4" /></button>}
          </form>

          {showResults && focused && results.length > 0 && (
            <div className="mt-2 border border-border rounded-2xl bg-card shadow-xl overflow-hidden z-50">
              {results.map(r => (
                <button key={r.id} onClick={() => { router.push(r.slug ? `/blog/${r.slug}` : '#'); setFocused(false); }}
                  className="w-full flex items-center justify-between px-4 py-3 hover:bg-muted/30 transition text-left">
                  <span className="text-sm font-medium text-foreground">{r.title}</span>
                  <span className="text-xs text-muted-foreground capitalize">{r.source}</span>
                </button>
              ))}
            </div>
          )}

          {showResults && focused && query.length >= 2 && results.length === 0 && !loading && (
            <div className="mt-2 border border-border rounded-2xl bg-card px-4 py-3 text-sm text-muted-foreground">No results found for "{query}"</div>
          )}
        </div>
      </div>
    </div>
  );
}

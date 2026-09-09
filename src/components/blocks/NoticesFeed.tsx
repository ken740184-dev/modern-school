'use client';

import React, { useState, useEffect } from 'react';
import { initializeFirebase } from '@/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { Search, Pin, Download, ChevronRight, Newspaper } from 'lucide-react';

type NoticeType = 'ANNOUNCEMENT' | 'NOTICE' | 'CIRCULAR' | 'EXAM' | 'HOLIDAY' | 'EVENT';

interface NoticeDoc {
  id: string;
  title: string;
  body: string;
  type: NoticeType;
  isPinned: boolean;
  date: any;
  attachmentUrl?: string;
  isPublished: boolean;
}

interface NoticesFeedProps {
  eyebrowLabel?: string;
  title?: string;
  subtitle?: string;
  viewAllLabel?: string;
  viewAllLink?: string;
  columns?: 1 | 2 | 3;
  maxItems?: number;
  filterByType?: NoticeType[];
  showSearch?: boolean;
  showFilters?: boolean;
  cardStyle?: 'minimal' | 'bordered' | 'pinned-highlight';
  sortBy?: 'date-desc' | 'date-asc' | 'pinned-first';
}

const TYPE_COLORS: Record<NoticeType, string> = {
  ANNOUNCEMENT: 'border-blue-500 text-blue-600',
  NOTICE: 'border-navy text-[#0d1b3e]',
  CIRCULAR: 'border-green-500 text-green-600',
  EXAM: 'border-orange-500 text-orange-600',
  HOLIDAY: 'border-purple-500 text-purple-600',
  EVENT: 'border-pink-500 text-pink-600',
};

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-border bg-muted/20 p-5 space-y-3">
      <div className="flex gap-2"><div className="h-5 w-16 rounded-full bg-muted" /><div className="h-5 w-20 rounded-full bg-muted" /></div>
      <div className="h-4 w-3/4 rounded bg-muted" />
      <div className="h-3 w-full rounded bg-muted" />
      <div className="h-3 w-5/6 rounded bg-muted" />
    </div>
  );
}

export function NoticesFeed({
  eyebrowLabel,
  title,
  subtitle,
  viewAllLabel = 'View All',
  viewAllLink,
  columns = 2,
  maxItems = 9,
  filterByType = [],
  showSearch = true,
  showFilters = true,
  cardStyle = 'bordered',
  sortBy = 'pinned-first',
}: NoticesFeedProps) {
  const [notices, setNotices] = useState<NoticeDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<NoticeType | 'ALL'>('ALL');

  useEffect(() => {
    const { firestore } = initializeFirebase();
    if (!firestore) { setLoading(false); return; }

    const q = query(
      collection(firestore, 'notices'),
      where('isPublished', '==', true)
    );

    const unsub = onSnapshot(q, snap => {
      const docs = snap.docs.map(d => ({ id: d.id, ...d.data() } as NoticeDoc));
      setNotices(docs);
      setLoading(false);
    }, () => setLoading(false));

    return () => unsub();
  }, []);

  const filterTypes = filterByType.length > 0 ? filterByType : (['ANNOUNCEMENT', 'NOTICE', 'CIRCULAR', 'EXAM', 'HOLIDAY', 'EVENT'] as NoticeType[]);

  let filtered = notices.filter(n => filterTypes.includes(n.type));
  if (activeFilter !== 'ALL') filtered = filtered.filter(n => n.type === activeFilter);
  if (search) filtered = filtered.filter(n => n.title.toLowerCase().includes(search.toLowerCase()));

  if (sortBy === 'pinned-first') {
    filtered = [...filtered].sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.date?.seconds ? b.date.seconds * 1000 : b.date).getTime() - new Date(a.date?.seconds ? a.date.seconds * 1000 : a.date).getTime();
    });
  } else if (sortBy === 'date-desc') {
    filtered = [...filtered].sort((a, b) => new Date(b.date?.seconds ? b.date.seconds * 1000 : b.date).getTime() - new Date(a.date?.seconds ? a.date.seconds * 1000 : a.date).getTime());
  } else {
    filtered = [...filtered].sort((a, b) => new Date(a.date?.seconds ? a.date.seconds * 1000 : a.date).getTime() - new Date(b.date?.seconds ? b.date.seconds * 1000 : b.date).getTime());
  }

  const displayed = filtered.slice(0, maxItems);

  const gridCols = { 1: 'grid-cols-1', 2: 'grid-cols-1 md:grid-cols-2', 3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' }[columns];

  const formatDate = (date: any) => {
    if (!date) return '';
    const d = date?.seconds ? new Date(date.seconds * 1000) : new Date(date);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <section className="py-16 px-6">
      <div className="container mx-auto">
        {(eyebrowLabel || title || subtitle) && (
          <div className="text-center mb-10 max-w-3xl mx-auto">
            {eyebrowLabel && <p className="text-accent-color uppercase tracking-widest text-sm font-bold mb-2">{eyebrowLabel}</p>}
            {title && <h2 className="text-4xl font-headline font-bold mb-3">{title}</h2>}
            {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
          </div>
        )}

        {(showSearch || showFilters) && (
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            {showSearch && (
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search notices..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
                />
              </div>
            )}
            {showFilters && (
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setActiveFilter('ALL')} className={cn('px-3 py-1.5 text-xs font-semibold rounded-full border transition', activeFilter === 'ALL' ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/40')}>ALL</button>
                {filterTypes.map(t => (
                  <button key={t} onClick={() => setActiveFilter(t)} className={cn('px-3 py-1.5 text-xs font-semibold rounded-full border transition', activeFilter === t ? 'bg-primary text-primary-foreground border-primary' : cn('border', TYPE_COLORS[t], 'hover:bg-muted/30'))}>
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {loading ? (
          <div className={cn('grid gap-4', gridCols)}>
            {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : displayed.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 border-2 border-dashed rounded-2xl">
            <Newspaper className="w-12 h-12 text-muted-foreground/40" />
            <p className="text-muted-foreground font-medium">No notices to display.</p>
          </div>
        ) : (
          <div className={cn('grid gap-4', gridCols)}>
            {displayed.map(notice => (
              <NoticeCard key={notice.id} notice={notice} cardStyle={cardStyle} formatDate={formatDate} />
            ))}
          </div>
        )}

        {viewAllLink && (
          <div className="mt-10 text-center">
            <a href={viewAllLink} className="inline-flex items-center gap-2 font-semibold text-primary hover:underline transition">
              {viewAllLabel} <ChevronRight className="w-4 h-4" />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

function NoticeCard({ notice, cardStyle, formatDate }: { notice: NoticeDoc; cardStyle: string; formatDate: (d: any) => string }) {
  const isPinnedHighlight = cardStyle === 'pinned-highlight' && notice.isPinned;
  return (
    <div className={cn(
      'rounded-2xl p-5 transition-all duration-200 group',
      cardStyle === 'bordered' && 'border border-border hover:border-primary/40 hover:shadow-md bg-card',
      cardStyle === 'minimal' && 'hover:bg-muted/30',
      cardStyle === 'pinned-highlight' && 'border bg-card hover:shadow-md',
      isPinnedHighlight && 'border-red-500/50 bg-red-50/30 dark:bg-red-950/10',
    )}>
      <div className="flex flex-wrap gap-2 mb-3">
        {notice.isPinned && (
          <span className="flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold rounded-full bg-red-500 text-white">
            <Pin className="w-3 h-3" /> PINNED
          </span>
        )}
        <span className={cn('px-2.5 py-0.5 text-xs font-bold rounded-full border', TYPE_COLORS[notice.type])}>
          {notice.type}
        </span>
      </div>
      <p className="text-xs text-muted-foreground mb-2">{formatDate(notice.date)}</p>
      <h3 className="font-bold text-foreground mb-2 leading-snug group-hover:text-primary transition">{notice.title}</h3>
      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{notice.body}</p>
      <div className="flex items-center gap-3 mt-auto">
        <a href="#" className="text-sm font-semibold text-primary hover:underline flex items-center gap-1">
          Read more <ChevronRight className="w-3 h-3" />
        </a>
        {notice.attachmentUrl && (
          <a href={notice.attachmentUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1">
            <Download className="w-4 h-4" /> PDF
          </a>
        )}
      </div>
    </div>
  );
}

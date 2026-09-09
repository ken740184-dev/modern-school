'use client';

import React, { useState, useEffect } from 'react';
import { initializeFirebase } from '@/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { Calendar, MapPin, ChevronRight, Users, Clock, ExternalLink } from 'lucide-react';

type EventStatus = 'OPEN' | 'CLOSED' | 'UPCOMING';

interface CmsEventDoc {
  id: string;
  title: string;
  description?: string;
  eventType: 'registrable' | 'holiday' | 'exam' | 'cultural' | 'sports' | 'other';
  category?: string;
  status: EventStatus;
  startDate: any;
  endDate?: any;
  location?: string;
  totalSeats?: number;
  filledSeats?: number;
  registerLink?: string;
  detailsLink?: string;
  coverImage?: string;
  isPublished: boolean;
}

interface EventsDynamicProps {
  eyebrowLabel?: string;
  title?: string;
  subtitle?: string;
  showFilters?: boolean;
  filterOptions?: string[];
  maxItems?: number;
  showPastEvents?: boolean;
  cardStyle?: 'detailed' | 'compact' | 'calendar-card';
  sortBy?: 'date-asc' | 'date-desc';
}

const STATUS_STYLES: Record<EventStatus, string> = {
  OPEN: 'bg-green-100 text-green-700 border-green-200',
  UPCOMING: 'bg-blue-100 text-blue-700 border-blue-200',
  CLOSED: 'bg-red-100 text-red-700 border-red-200',
};

export function EventsDynamic({
  eyebrowLabel, title, subtitle, showFilters = true, filterOptions = [],
  maxItems = 6, showPastEvents = false, cardStyle = 'detailed', sortBy = 'date-asc',
}: EventsDynamicProps) {
  const [events, setEvents] = useState<CmsEventDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<string>('ALL');

  useEffect(() => {
    const { firestore } = initializeFirebase();
    if (!firestore) { setLoading(false); return; }
    const q = query(collection(firestore, 'cmsEvents'), where('isPublished', '==', true));
    const unsub = onSnapshot(q, snap => {
      setEvents(snap.docs.map(d => ({ id: d.id, ...d.data() } as CmsEventDoc)));
      setLoading(false);
    }, () => setLoading(false));
    return () => unsub();
  }, []);

  const now = new Date();
  let filtered = events;
  if (!showPastEvents) {
    filtered = filtered.filter(e => {
      const d = e.startDate?.seconds ? new Date(e.startDate.seconds * 1000) : new Date(e.startDate);
      return d >= new Date(now.getFullYear(), now.getMonth(), now.getDate());
    });
  }
  if (activeFilter !== 'ALL') filtered = filtered.filter(e => e.eventType === activeFilter || e.category === activeFilter);

  const sorted = [...filtered].sort((a, b) => {
    const aD = a.startDate?.seconds ? a.startDate.seconds : new Date(a.startDate).getTime() / 1000;
    const bD = b.startDate?.seconds ? b.startDate.seconds : new Date(b.startDate).getTime() / 1000;
    return sortBy === 'date-asc' ? aD - bD : bD - aD;
  });

  const displayed = sorted.slice(0, maxItems);

  const types = filterOptions.length > 0 ? filterOptions : ['registrable', 'holiday', 'exam', 'cultural', 'sports', 'other'];

  const fmtDate = (d: any) => {
    if (!d) return '';
    const dt = d?.seconds ? new Date(d.seconds * 1000) : new Date(d);
    return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const getDuration = (start: any, end: any) => {
    if (!start || !end) return null;
    const s = start?.seconds ? new Date(start.seconds * 1000) : new Date(start);
    const e = end?.seconds ? new Date(end.seconds * 1000) : new Date(end);
    const days = Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
    return days > 1 ? `${days} days` : '1 day';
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

        {showFilters && (
          <div className="flex flex-wrap gap-2 mb-8 justify-center">
            <button onClick={() => setActiveFilter('ALL')} className={cn('px-4 py-1.5 text-xs font-semibold rounded-full border transition capitalize', activeFilter === 'ALL' ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/40')}>All</button>
            {types.map(t => (
              <button key={t} onClick={() => setActiveFilter(t)} className={cn('px-4 py-1.5 text-xs font-semibold rounded-full border transition capitalize', activeFilter === t ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/40')}>{t}</button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="animate-pulse rounded-2xl border border-border p-5 space-y-3">
                <div className="h-4 w-1/3 bg-muted rounded" /><div className="h-5 w-3/4 bg-muted rounded" /><div className="h-3 w-1/2 bg-muted rounded" />
              </div>
            ))}
          </div>
        ) : displayed.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 border-2 border-dashed rounded-2xl">
            <Calendar className="w-12 h-12 text-muted-foreground/40" />
            <p className="text-muted-foreground font-medium">No upcoming events.</p>
          </div>
        ) : cardStyle === 'compact' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayed.map(event => (
              <div key={event.id} className="p-4 border border-border rounded-2xl bg-card hover:shadow-md transition group">
                <div className="flex items-center gap-2 mb-2">
                  <span className={cn('px-2 py-0.5 text-xs font-bold rounded-full border', STATUS_STYLES[event.status])}>{event.status}</span>
                  <span className="text-xs text-muted-foreground capitalize">{event.eventType}</span>
                </div>
                <h3 className="font-bold text-foreground group-hover:text-primary transition line-clamp-2 mb-1">{event.title}</h3>
                <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1"><Calendar className="w-3 h-3" /> {fmtDate(event.startDate)}</div>
                {event.location && <div className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="w-3 h-3" /> {event.location}</div>}
              </div>
            ))}
          </div>
        ) : cardStyle === 'calendar-card' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayed.map(event => {
              const dt = event.startDate?.seconds ? new Date(event.startDate.seconds * 1000) : new Date(event.startDate);
              return (
                <div key={event.id} className="flex gap-0 border border-border rounded-2xl overflow-hidden bg-card hover:shadow-lg transition group">
                  <div className="flex flex-col items-center justify-center w-20 flex-shrink-0 bg-primary text-primary-foreground p-4">
                    <span className="text-3xl font-extrabold leading-none">{dt.getDate()}</span>
                    <span className="text-xs font-semibold uppercase">{dt.toLocaleString('en-IN', { month: 'short' })}</span>
                    <span className="text-xs opacity-80">{dt.getFullYear()}</span>
                  </div>
                  <div className="flex-1 p-4">
                    <span className={cn('px-2 py-0.5 text-xs font-bold rounded-full border mb-2 inline-block', STATUS_STYLES[event.status])}>{event.status}</span>
                    <h3 className="font-bold text-foreground group-hover:text-primary transition line-clamp-2">{event.title}</h3>
                    {event.location && <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1"><MapPin className="w-3 h-3" />{event.location}</p>}
                    {event.registerLink && <a href={event.registerLink} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-primary mt-2 flex items-center gap-1 hover:underline"><ExternalLink className="w-3 h-3" /> Register</a>}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {displayed.map(event => {
              const total = event.totalSeats ?? 0;
              const filled = event.filledSeats ?? 0;
              const pct = total > 0 ? Math.min(100, Math.round((filled / total) * 100)) : 0;
              return (
                <div key={event.id} className="border border-border rounded-2xl bg-card p-5 hover:shadow-lg transition group">
                  {event.coverImage && <div className="h-40 rounded-xl overflow-hidden mb-4 -mx-1 -mt-1"><img src={event.coverImage} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /></div>}
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className={cn('px-2.5 py-0.5 text-xs font-bold rounded-full border', STATUS_STYLES[event.status])}>{event.status}</span>
                    <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-muted text-muted-foreground capitalize">{event.eventType}</span>
                  </div>
                  <h3 className="font-bold text-foreground text-lg mb-2 group-hover:text-primary transition">{event.title}</h3>
                  {event.description && <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{event.description}</p>}
                  <div className="space-y-1.5 text-sm text-muted-foreground mb-3">
                    <div className="flex items-center gap-2"><Calendar className="w-4 h-4 flex-shrink-0" /><span>{fmtDate(event.startDate)}{event.endDate ? ` – ${fmtDate(event.endDate)}` : ''}</span></div>
                    {event.location && <div className="flex items-center gap-2"><MapPin className="w-4 h-4 flex-shrink-0" /><span>{event.location}</span></div>}
                    {getDuration(event.startDate, event.endDate) && <div className="flex items-center gap-2"><Clock className="w-4 h-4 flex-shrink-0" /><span>{getDuration(event.startDate, event.endDate)}</span></div>}
                    {total > 0 && <div className="flex items-center gap-2"><Users className="w-4 h-4 flex-shrink-0" /><span>{filled} / {total} seats filled</span></div>}
                  </div>
                  {total > 0 && (
                    <div className="mb-4">
                      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )}
                  <div className="flex gap-3">
                    {event.registerLink && <a href={event.registerLink} target="_blank" rel="noopener noreferrer" className="flex-1 text-center text-sm font-semibold py-2 px-4 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition">Register</a>}
                    {event.detailsLink && <a href={event.detailsLink} target="_blank" rel="noopener noreferrer" className="flex-1 text-center text-sm font-semibold py-2 px-4 rounded-xl border border-border hover:bg-muted/30 transition">Details</a>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

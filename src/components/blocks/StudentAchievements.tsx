'use client';

import React, { useState, useEffect } from 'react';
import { initializeFirebase } from '@/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { Trophy, Medal, Award, Star } from 'lucide-react';

type AchievementLevel = 'School' | 'District' | 'State' | 'National' | 'International';
type AchievementCategory = 'Sports' | 'Academic' | 'Cultural' | 'NCC' | 'Other';

interface AchievementDoc {
  id: string;
  studentName: string;
  photo?: string;
  title: string;
  description?: string;
  category: AchievementCategory;
  date: any;
  level: AchievementLevel;
  isPublished: boolean;
}

interface StudentAchievementsProps {
  eyebrowLabel?: string;
  title?: string;
  subtitle?: string;
  columns?: 2 | 3 | 4;
  filterByCategory?: AchievementCategory[];
  maxItems?: number;
  cardStyle?: 'trophy-card' | 'timeline' | 'minimal';
  animation?: 'none' | 'staggered';
}

const LEVEL_ICONS: Record<AchievementLevel, React.ReactNode> = {
  International: <Trophy className="w-5 h-5 text-yellow-500" />,
  National: <Trophy className="w-5 h-5 text-yellow-400" />,
  State: <Medal className="w-5 h-5 text-slate-400" />,
  District: <Award className="w-5 h-5 text-amber-600" />,
  School: <Star className="w-5 h-5 text-blue-400" />,
};

const CATEGORY_COLORS: Record<AchievementCategory, string> = {
  Sports: 'bg-green-100 text-green-700 border-green-200',
  Academic: 'bg-blue-100 text-blue-700 border-blue-200',
  Cultural: 'bg-purple-100 text-purple-700 border-purple-200',
  NCC: 'bg-red-100 text-red-700 border-red-200',
  Other: 'bg-gray-100 text-gray-700 border-gray-200',
};

export function StudentAchievements({
  eyebrowLabel, title, subtitle, columns = 3, filterByCategory = [],
  maxItems = 12, cardStyle = 'trophy-card', animation = 'staggered',
}: StudentAchievementsProps) {
  const [achievements, setAchievements] = useState<AchievementDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<AchievementCategory | 'ALL'>('ALL');

  useEffect(() => {
    const { firestore } = initializeFirebase();
    if (!firestore) { setLoading(false); return; }
    const q = query(collection(firestore, 'achievements'), where('isPublished', '==', true));
    const unsub = onSnapshot(q, snap => {
      const docs = snap.docs.map(d => ({ id: d.id, ...d.data() } as AchievementDoc))
        .sort((a, b) => {
          const aD = a.date?.seconds ? a.date.seconds : new Date(a.date).getTime() / 1000;
          const bD = b.date?.seconds ? b.date.seconds : new Date(b.date).getTime() / 1000;
          return bD - aD;
        });
      setAchievements(docs);
      setLoading(false);
    }, () => setLoading(false));
    return () => unsub();
  }, []);

  const cats = filterByCategory.length > 0 ? filterByCategory : (['Sports', 'Academic', 'Cultural', 'NCC', 'Other'] as AchievementCategory[]);
  let filtered = achievements;
  if (filterByCategory.length > 0) filtered = filtered.filter(a => filterByCategory.includes(a.category));
  if (activeCategory !== 'ALL') filtered = filtered.filter(a => a.category === activeCategory);
  const displayed = filtered.slice(0, maxItems);

  const gridCols = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  }[columns];

  const fmtDate = (d: any) => {
    if (!d) return '';
    const dt = d?.seconds ? new Date(d.seconds * 1000) : new Date(d);
    return dt.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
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

        {cats.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8 justify-center">
            <button onClick={() => setActiveCategory('ALL')} className={cn('px-4 py-1.5 text-xs font-semibold rounded-full border transition', activeCategory === 'ALL' ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/40')}>ALL</button>
            {cats.map(c => (
              <button key={c} onClick={() => setActiveCategory(c)} className={cn('px-4 py-1.5 text-xs font-semibold rounded-full border transition', activeCategory === c ? 'bg-primary text-primary-foreground border-primary' : cn('border', CATEGORY_COLORS[c]))}>
                {c}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className={cn('grid gap-6', gridCols)}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse rounded-2xl border border-border p-5 space-y-3">
                <div className="w-16 h-16 rounded-full bg-muted mx-auto" />
                <div className="h-4 w-2/3 bg-muted rounded mx-auto" />
                <div className="h-3 w-1/2 bg-muted rounded mx-auto" />
              </div>
            ))}
          </div>
        ) : displayed.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 border-2 border-dashed rounded-2xl">
            <Trophy className="w-12 h-12 text-muted-foreground/40" />
            <p className="text-muted-foreground font-medium">No achievements to display.</p>
          </div>
        ) : cardStyle === 'timeline' ? (
          <div className="relative max-w-3xl mx-auto">
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />
            <div className="space-y-8">
              {displayed.map((a, i) => (
                <div key={a.id} className={cn('flex gap-6 pl-16 relative', animation === 'staggered' && 'opacity-0 animate-[fadeInUp_0.5s_ease_forwards]')} style={{ animationDelay: `${i * 80}ms` }}>
                  <div className="absolute left-3.5 top-1 flex items-center justify-center w-5 h-5 rounded-full bg-background border-2 border-primary">{LEVEL_ICONS[a.level]}</div>
                  <div className="flex-1 p-4 border border-border rounded-2xl bg-card hover:shadow-md transition">
                    <div className="flex items-center justify-between mb-1">
                      <span className={cn('px-2.5 py-0.5 text-xs font-bold rounded-full border', CATEGORY_COLORS[a.category])}>{a.category}</span>
                      <span className="text-xs text-muted-foreground">{fmtDate(a.date)}</span>
                    </div>
                    <h3 className="font-bold text-foreground mb-0.5">{a.title}</h3>
                    <p className="text-sm text-muted-foreground">{a.studentName} · <span className="font-medium">{a.level} Level</span></p>
                    {a.description && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{a.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : cardStyle === 'minimal' ? (
          <div className="divide-y divide-border border border-border rounded-2xl overflow-hidden">
            {displayed.map((a, i) => (
              <div key={a.id} className={cn('flex items-center gap-4 p-4 hover:bg-muted/20 transition', animation === 'staggered' && 'opacity-0 animate-[fadeInUp_0.5s_ease_forwards]')} style={{ animationDelay: `${i * 60}ms` }}>
                <div className="flex-shrink-0">{LEVEL_ICONS[a.level]}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground line-clamp-1">{a.title}</p>
                  <p className="text-xs text-muted-foreground">{a.studentName}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className={cn('px-2 py-0.5 text-xs font-bold rounded-full border', CATEGORY_COLORS[a.category])}>{a.category}</span>
                  <p className="text-xs text-muted-foreground mt-1">{fmtDate(a.date)}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={cn('grid gap-6', gridCols)}>
            {displayed.map((a, i) => (
              <div key={a.id} className={cn('rounded-2xl border border-border bg-card p-5 flex flex-col items-center text-center hover:shadow-xl transition-all duration-300 group', animation === 'staggered' && 'opacity-0 animate-[fadeInUp_0.5s_ease_forwards]')} style={{ animationDelay: `${i * 80}ms` }}>
                {a.photo ? (
                  <img src={a.photo} alt={a.studentName} className="w-20 h-20 rounded-full object-cover mb-3 ring-4 ring-primary/20 group-hover:ring-primary/60 transition" />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-3 text-2xl font-bold text-primary ring-4 ring-primary/20 group-hover:ring-primary/60 transition">
                    {a.studentName.charAt(0)}
                  </div>
                )}
                <div className="w-10 h-10 flex items-center justify-center rounded-full bg-muted mb-2 group-hover:scale-110 transition">
                  {LEVEL_ICONS[a.level]}
                </div>
                <h3 className="font-bold text-foreground mb-0.5 leading-snug">{a.title}</h3>
                <p className="text-sm text-muted-foreground mb-2">{a.studentName}</p>
                <span className={cn('px-2.5 py-0.5 text-xs font-bold rounded-full border mb-2', CATEGORY_COLORS[a.category])}>{a.category}</span>
                <p className="text-xs text-muted-foreground">{a.level} Level · {fmtDate(a.date)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

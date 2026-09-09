'use client';

import React, { useState, useEffect } from 'react';
import { initializeFirebase } from '@/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { Search, Download, BookOpen, ChevronRight, Tag } from 'lucide-react';

interface CourseDoc {
  id: string;
  title: string;
  code: string;
  description?: string;
  department: string;
  duration?: string;
  credits?: number;
  instructor?: string;
  coverImage?: string;
  syllabus?: string;
  isPublished: boolean;
  tags: string[];
}

interface CoursesBlockProps {
  eyebrowLabel?: string;
  title?: string;
  subtitle?: string;
  columns?: 2 | 3;
  filterByDepartment?: string[];
  showSearch?: boolean;
  cardStyle?: 'image-card' | 'minimal' | 'detailed';
  maxItems?: number;
  viewAllLabel?: string;
  viewAllLink?: string;
}

export function CoursesBlock({
  eyebrowLabel, title, subtitle, columns = 3, filterByDepartment = [],
  showSearch = true, cardStyle = 'image-card', maxItems = 9, viewAllLabel = 'View All', viewAllLink,
}: CoursesBlockProps) {
  const [courses, setCourses] = useState<CourseDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeDept, setActiveDept] = useState<string>('ALL');

  useEffect(() => {
    const { firestore } = initializeFirebase();
    if (!firestore) { setLoading(false); return; }
    const q = query(collection(firestore, 'courses'), where('isPublished', '==', true));
    const unsub = onSnapshot(q, snap => {
      setCourses(snap.docs.map(d => ({ id: d.id, ...d.data() } as CourseDoc)));
      setLoading(false);
    }, () => setLoading(false));
    return () => unsub();
  }, []);

  const depts = filterByDepartment.length > 0 ? filterByDepartment : [...new Set(courses.map(c => c.department).filter(Boolean))];
  let filtered = courses;
  if (filterByDepartment.length > 0) filtered = filtered.filter(c => filterByDepartment.includes(c.department));
  if (activeDept !== 'ALL') filtered = filtered.filter(c => c.department === activeDept);
  if (search) filtered = filtered.filter(c => c.title.toLowerCase().includes(search.toLowerCase()) || c.code.toLowerCase().includes(search.toLowerCase()));
  const displayed = filtered.slice(0, maxItems);

  const gridCols = { 2: 'grid-cols-1 md:grid-cols-2', 3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' }[columns];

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

        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          {showSearch && (
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input type="text" placeholder="Search courses..." value={search} onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 transition" />
            </div>
          )}
          {depts.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setActiveDept('ALL')} className={cn('px-3 py-1.5 text-xs font-semibold rounded-full border transition', activeDept === 'ALL' ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/40')}>ALL</button>
              {depts.map(d => (
                <button key={d} onClick={() => setActiveDept(d)} className={cn('px-3 py-1.5 text-xs font-semibold rounded-full border transition', activeDept === d ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/40')}>{d}</button>
              ))}
            </div>
          )}
        </div>

        {loading ? (
          <div className={cn('grid gap-6', gridCols)}>
            {Array.from({ length: 3 }).map((_, i) => <div key={i} className="animate-pulse rounded-2xl border border-border overflow-hidden"><div className="h-44 bg-muted" /><div className="p-5 space-y-3"><div className="h-4 w-1/4 bg-muted rounded-full" /><div className="h-5 w-3/4 bg-muted rounded" /></div></div>)}
          </div>
        ) : displayed.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 border-2 border-dashed rounded-2xl">
            <BookOpen className="w-12 h-12 text-muted-foreground/40" />
            <p className="text-muted-foreground font-medium">No courses found.</p>
          </div>
        ) : cardStyle === 'minimal' ? (
          <div className={cn('grid gap-3', gridCols)}>
            {displayed.map(c => (
              <div key={c.id} className="flex items-center gap-4 p-4 border border-border rounded-xl bg-card hover:shadow-md transition group">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0"><BookOpen className="w-5 h-5 text-primary" /></div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-foreground group-hover:text-primary transition line-clamp-1">{c.title}</p>
                  <p className="text-xs text-muted-foreground">{c.code} · {c.department}</p>
                </div>
                {c.syllabus && <a href={c.syllabus} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary flex-shrink-0"><Download className="w-4 h-4" /></a>}
              </div>
            ))}
          </div>
        ) : cardStyle === 'detailed' ? (
          <div className={cn('grid gap-6', gridCols)}>
            {displayed.map(c => (
              <div key={c.id} className="border border-border rounded-2xl bg-card hover:shadow-lg transition group p-5">
                <div className="flex items-start justify-between mb-3">
                  <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-primary/10 text-primary border border-primary/20">{c.code}</span>
                  <span className="text-xs text-muted-foreground font-medium">{c.department}</span>
                </div>
                <h3 className="font-bold text-foreground text-lg mb-2 group-hover:text-primary transition line-clamp-2">{c.title}</h3>
                {c.description && <p className="text-sm text-muted-foreground mb-3 line-clamp-3">{c.description}</p>}
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mb-3">
                  {c.duration && <div className="flex items-center gap-1"><span className="font-semibold text-foreground">Duration:</span> {c.duration}</div>}
                  {c.credits !== undefined && <div className="flex items-center gap-1"><span className="font-semibold text-foreground">Credits:</span> {c.credits}</div>}
                  {c.instructor && <div className="col-span-2 flex items-center gap-1"><span className="font-semibold text-foreground">Instructor:</span> {c.instructor}</div>}
                </div>
                {c.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {c.tags.slice(0, 4).map((tag, ti) => (
                      <span key={ti} className="flex items-center gap-0.5 px-2 py-0.5 text-xs bg-muted rounded-full text-muted-foreground">
                        <Tag className="w-2.5 h-2.5" /> {tag}
                      </span>
                    ))}
                  </div>
                )}
                {c.syllabus && (
                  <a href={c.syllabus} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline mt-2">
                    <Download className="w-4 h-4" /> Download Syllabus
                  </a>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className={cn('grid gap-6', gridCols)}>
            {displayed.map(c => (
              <div key={c.id} className="border border-border rounded-2xl bg-card overflow-hidden hover:shadow-lg transition group flex flex-col">
                {c.coverImage ? <div className="h-40 overflow-hidden bg-muted"><img src={c.coverImage} alt={c.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /></div> : <div className="h-40 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center"><BookOpen className="w-12 h-12 text-primary/40" /></div>}
                <div className="p-4 flex flex-col flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-primary/10 text-primary">{c.code}</span>
                    <span className="text-xs text-muted-foreground">{c.department}</span>
                  </div>
                  <h3 className="font-bold text-foreground mb-1 group-hover:text-primary transition line-clamp-2">{c.title}</h3>
                  {c.description && <p className="text-sm text-muted-foreground line-clamp-2 mb-3 flex-1">{c.description}</p>}
                  <div className="flex items-center justify-between text-xs text-muted-foreground mt-auto pt-3 border-t border-border/50">
                    {c.instructor && <span>By {c.instructor}</span>}
                    {c.credits !== undefined && <span>{c.credits} credits</span>}
                  </div>
                  {c.syllabus && <a href={c.syllabus} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs font-semibold text-primary mt-2 hover:underline"><Download className="w-3 h-3" /> Syllabus</a>}
                </div>
              </div>
            ))}
          </div>
        )}

        {viewAllLink && (
          <div className="mt-10 text-center">
            <a href={viewAllLink} className="inline-flex items-center gap-2 font-semibold text-primary hover:underline">
              {viewAllLabel} <ChevronRight className="w-4 h-4" />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

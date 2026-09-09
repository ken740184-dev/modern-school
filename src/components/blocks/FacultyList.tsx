'use client';

import React, { useState, useEffect } from 'react';
import { initializeFirebase } from '@/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { Search, Mail, Phone, Linkedin, Twitter, Users, Info } from 'lucide-react';

interface FacultyDoc {
  id: string;
  name: string;
  designation: string;
  department: string;
  photo?: string;
  bio?: string;
  email?: string;
  phone?: string;
  socialLinks?: { platform: string; url: string }[];
  isPublished: boolean;
  order?: number;
}

interface FacultyListProps {
  eyebrowLabel?: string;
  title?: string;
  subtitle?: string;
  columns?: 2 | 3 | 4;
  filterByDepartment?: string[];
  showSearch?: boolean;
  cardStyle?: 'photo-card' | 'horizontal' | 'minimal-list';
  showSocialLinks?: boolean;
  showBio?: boolean;
  animation?: 'none' | 'staggered';
}

function Skeleton({ style }: { style: string }) {
  if (style === 'minimal-list') return (
    <div className="animate-pulse flex items-center gap-4 p-4 border-b border-border">
      <div className="w-10 h-10 rounded-full bg-muted flex-shrink-0" />
      <div className="space-y-1 flex-1"><div className="h-4 w-1/3 bg-muted rounded" /><div className="h-3 w-1/4 bg-muted rounded" /></div>
    </div>
  );
  return (
    <div className="animate-pulse rounded-2xl border border-border overflow-hidden">
      <div className="h-52 bg-muted" />
      <div className="p-4 space-y-2"><div className="h-4 w-2/3 bg-muted rounded" /><div className="h-3 w-1/2 bg-muted rounded" /></div>
    </div>
  );
}

export function FacultyList({
  eyebrowLabel, title, subtitle, columns = 3, filterByDepartment = [],
  showSearch = true, cardStyle = 'photo-card', showSocialLinks = true, showBio = true, animation = 'staggered',
}: FacultyListProps) {
  const [faculty, setFaculty] = useState<FacultyDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeDept, setActiveDept] = useState<string>('ALL');

  useEffect(() => {
    const { firestore } = initializeFirebase();
    if (!firestore) { setLoading(false); return; }
    const q = query(collection(firestore, 'faculty'), where('isPublished', '==', true));
    const unsub = onSnapshot(q, snap => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as FacultyDoc)).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setFaculty(data);
      setLoading(false);
    }, () => setLoading(false));
    return () => unsub();
  }, []);

  const depts = filterByDepartment.length > 0 ? filterByDepartment : [...new Set(faculty.map(f => f.department).filter(Boolean))];

  let filtered = faculty;
  if (filterByDepartment.length > 0) filtered = filtered.filter(f => filterByDepartment.includes(f.department));
  if (activeDept !== 'ALL') filtered = filtered.filter(f => f.department === activeDept);
  if (search) filtered = filtered.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));

  const gridCols = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  }[columns];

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
              <input type="text" placeholder="Search faculty..." value={search} onChange={e => setSearch(e.target.value)}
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
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} style={cardStyle} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 border-2 border-dashed rounded-2xl">
            <Users className="w-12 h-12 text-muted-foreground/40" />
            <p className="text-muted-foreground font-medium">No faculty members found.</p>
          </div>
        ) : cardStyle === 'minimal-list' ? (
          <div className="border border-border rounded-2xl overflow-hidden">
            {filtered.map((f, i) => (
              <div key={f.id} className={cn('flex items-center gap-4 p-4 hover:bg-muted/20 transition', i < filtered.length - 1 && 'border-b border-border')}>
                {f.photo ? <img src={f.photo} alt={f.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" /> : <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary font-bold text-sm">{f.name.charAt(0)}</div>}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground">{f.name}</p>
                  <p className="text-xs text-muted-foreground">{f.designation} {f.department && `· ${f.department}`}</p>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  {showSocialLinks && f.email && <a href={`mailto:${f.email}`}><Mail className="w-4 h-4 hover:text-primary transition" /></a>}
                  {showSocialLinks && f.phone && <a href={`tel:${f.phone}`}><Phone className="w-4 h-4 hover:text-primary transition" /></a>}
                </div>
              </div>
            ))}
          </div>
        ) : cardStyle === 'horizontal' ? (
          <div className="space-y-4">
            {filtered.map((f, i) => (
              <div key={f.id} className={cn('flex gap-4 p-5 border border-border rounded-2xl bg-card hover:shadow-md transition-all group', animation === 'staggered' && 'opacity-0 animate-[fadeInUp_0.5s_ease_forwards]')} style={{ animationDelay: `${i * 80}ms` }}>
                {f.photo ? <img src={f.photo} alt={f.name} className="w-16 h-16 rounded-full object-cover flex-shrink-0" /> : <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary font-bold text-xl">{f.name.charAt(0)}</div>}
                <div className="flex-1">
                  <h3 className="font-bold text-foreground group-hover:text-primary transition">{f.name}</h3>
                  <p className="text-sm text-muted-foreground">{f.designation}</p>
                  <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-primary/10 text-primary mt-1 inline-block">{f.department}</span>
                  {showBio && f.bio && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{f.bio}</p>}
                  {showSocialLinks && (
                    <div className="flex gap-2 mt-2">
                      {f.email && <a href={`mailto:${f.email}`} className="text-muted-foreground hover:text-primary transition"><Mail className="w-4 h-4" /></a>}
                      {f.socialLinks?.map((s, si) => (
                        <a key={si} href={s.url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition">
                          {s.platform === 'linkedin' ? <Linkedin className="w-4 h-4" /> : <Twitter className="w-4 h-4" />}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={cn('grid gap-6', gridCols)}>
            {filtered.map((f, i) => (
              <div key={f.id} className={cn('rounded-2xl border border-border bg-card overflow-hidden group hover:shadow-xl transition-all duration-300 relative', animation === 'staggered' && 'opacity-0 animate-[fadeInUp_0.5s_ease_forwards]')} style={{ animationDelay: `${i * 80}ms` }}>
                <div className="h-52 bg-muted relative overflow-hidden">
                  {f.photo ? <img src={f.photo} alt={f.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /> : <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-muted-foreground/30">{f.name.charAt(0)}</div>}
                  {showBio && f.bio && (
                    <div className="absolute inset-0 bg-black/70 text-white p-4 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <p className="text-sm line-clamp-4">{f.bio}</p>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-foreground mb-0.5">{f.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{f.designation}</p>
                  <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-primary/10 text-primary">{f.department}</span>
                  {showSocialLinks && (
                    <div className="flex gap-2 mt-3">
                      {f.email && <a href={`mailto:${f.email}`} className="text-muted-foreground hover:text-primary transition"><Mail className="w-4 h-4" /></a>}
                      {f.phone && <a href={`tel:${f.phone}`} className="text-muted-foreground hover:text-primary transition"><Phone className="w-4 h-4" /></a>}
                      {f.socialLinks?.map((s, si) => (
                        <a key={si} href={s.url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition">
                          {s.platform === 'linkedin' ? <Linkedin className="w-4 h-4" /> : <Twitter className="w-4 h-4" />}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

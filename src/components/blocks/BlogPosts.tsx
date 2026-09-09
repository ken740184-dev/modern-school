'use client';

import React, { useState, useEffect } from 'react';
import { initializeFirebase } from '@/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { Search, Star, ChevronRight, BookOpen, User, Calendar } from 'lucide-react';
import Image from 'next/image';

interface PostDoc {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage?: string;
  category: string;
  authorName: string;
  authorAvatar?: string;
  publishedAt: any;
  isFeatured: boolean;
  isPublished: boolean;
  tags: string[];
}

interface BlogPostsProps {
  eyebrowLabel?: string;
  title?: string;
  subtitle?: string;
  viewAllLabel?: string;
  viewAllLink?: string;
  columns?: 2 | 3;
  maxItems?: number;
  filterByCategory?: string[];
  showSearch?: boolean;
  showFilters?: boolean;
  cardStyle?: 'image-top' | 'horizontal' | 'minimal';
  sortBy?: 'date-desc' | 'date-asc' | 'featured-first';
}

function SkeletonCard({ style }: { style: string }) {
  if (style === 'horizontal') return (
    <div className="animate-pulse flex gap-4 p-4 border border-border rounded-2xl">
      <div className="w-32 h-24 rounded-xl bg-muted flex-shrink-0" />
      <div className="flex-1 space-y-2"><div className="h-4 w-1/3 bg-muted rounded" /><div className="h-4 w-full bg-muted rounded" /><div className="h-3 w-2/3 bg-muted rounded" /></div>
    </div>
  );
  return (
    <div className="animate-pulse rounded-2xl border border-border overflow-hidden">
      <div className="h-44 bg-muted" />
      <div className="p-5 space-y-3">
        <div className="h-4 w-1/4 bg-muted rounded-full" />
        <div className="h-5 w-3/4 bg-muted rounded" />
        <div className="h-3 w-full bg-muted rounded" />
      </div>
    </div>
  );
}

export function BlogPosts({
  eyebrowLabel, title, subtitle, viewAllLabel = 'View All', viewAllLink,
  columns = 3, maxItems = 9, filterByCategory = [], showSearch = true,
  showFilters = true, cardStyle = 'image-top', sortBy = 'date-desc',
}: BlogPostsProps) {
  const [posts, setPosts] = useState<PostDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('ALL');

  useEffect(() => {
    const { firestore } = initializeFirebase();
    if (!firestore) { setLoading(false); return; }
    const q = query(collection(firestore, 'posts'), where('isPublished', '==', true));
    const unsub = onSnapshot(q, snap => {
      setPosts(snap.docs.map(d => ({ id: d.id, ...d.data() } as PostDoc)));
      setLoading(false);
    }, () => setLoading(false));
    return () => unsub();
  }, []);

  const cats = filterByCategory.length > 0 ? filterByCategory : [...new Set(posts.map(p => p.category))];

  let filtered = posts;
  if (filterByCategory.length > 0) filtered = filtered.filter(p => filterByCategory.includes(p.category));
  if (activeCategory !== 'ALL') filtered = filtered.filter(p => p.category === activeCategory);
  if (search) filtered = filtered.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));

  if (sortBy === 'featured-first') {
    filtered = [...filtered].sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
  } else if (sortBy === 'date-asc') {
    filtered = [...filtered].sort((a, b) => {
      const aD = a.publishedAt?.seconds ? a.publishedAt.seconds : new Date(a.publishedAt).getTime() / 1000;
      const bD = b.publishedAt?.seconds ? b.publishedAt.seconds : new Date(b.publishedAt).getTime() / 1000;
      return aD - bD;
    });
  } else {
    filtered = [...filtered].sort((a, b) => {
      const aD = a.publishedAt?.seconds ? a.publishedAt.seconds : new Date(a.publishedAt).getTime() / 1000;
      const bD = b.publishedAt?.seconds ? b.publishedAt.seconds : new Date(b.publishedAt).getTime() / 1000;
      return bD - aD;
    });
  }

  const displayed = filtered.slice(0, maxItems);
  const gridCols = { 2: 'grid-cols-1 md:grid-cols-2', 3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' }[columns];

  const fmtDate = (d: any) => {
    if (!d) return '';
    const dt = d?.seconds ? new Date(d.seconds * 1000) : new Date(d);
    return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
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
                <input type="text" placeholder="Search posts..." value={search} onChange={e => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 transition" />
              </div>
            )}
            {showFilters && cats.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setActiveCategory('ALL')} className={cn('px-3 py-1.5 text-xs font-semibold rounded-full border transition', activeCategory === 'ALL' ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/40')}>ALL</button>
                {cats.map(c => (
                  <button key={c} onClick={() => setActiveCategory(c)} className={cn('px-3 py-1.5 text-xs font-semibold rounded-full border transition', activeCategory === c ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/40')}>{c}</button>
                ))}
              </div>
            )}
          </div>
        )}

        {loading ? (
          <div className={cn('grid gap-6', cardStyle === 'horizontal' ? 'grid-cols-1' : gridCols)}>
            {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} style={cardStyle} />)}
          </div>
        ) : displayed.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 border-2 border-dashed rounded-2xl">
            <BookOpen className="w-12 h-12 text-muted-foreground/40" />
            <p className="text-muted-foreground font-medium">No blog posts found.</p>
          </div>
        ) : cardStyle === 'horizontal' ? (
          <div className="space-y-4">
            {displayed.map(post => <HorizontalCard key={post.id} post={post} fmtDate={fmtDate} />)}
          </div>
        ) : cardStyle === 'minimal' ? (
          <div className={cn('grid gap-4', gridCols)}>
            {displayed.map(post => <MinimalCard key={post.id} post={post} fmtDate={fmtDate} />)}
          </div>
        ) : (
          <div className={cn('grid gap-6', gridCols)}>
            {displayed.map(post => <ImageTopCard key={post.id} post={post} fmtDate={fmtDate} />)}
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

function ImageTopCard({ post, fmtDate }: { post: PostDoc; fmtDate: (d: any) => string }) {
  return (
    <div className={cn('rounded-2xl border border-border overflow-hidden bg-card hover:shadow-lg transition-all duration-300 group flex flex-col', post.isFeatured && 'ring-2 ring-primary/40')}>
      {post.coverImage ? (
        <div className="h-48 overflow-hidden bg-muted relative">
          <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          {post.isFeatured && <span className="absolute top-3 right-3 px-2 py-0.5 bg-primary text-primary-foreground text-xs font-bold rounded-full flex items-center gap-1"><Star className="w-3 h-3" /> Featured</span>}
        </div>
      ) : <div className="h-48 bg-muted flex items-center justify-center text-muted-foreground/30"><BookOpen className="w-12 h-12" /></div>}
      <div className="p-5 flex flex-col flex-1">
        <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-primary/10 text-primary mb-3 self-start">{post.category}</span>
        <h3 className="font-bold text-foreground mb-2 leading-snug group-hover:text-primary transition line-clamp-2">{post.title}</h3>
        <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">{post.excerpt}</p>
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-border/50">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <User className="w-3 h-3" /> {post.authorName}
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="w-3 h-3" /> {fmtDate(post.publishedAt)}
          </div>
        </div>
        <a href={`/blog/${post.slug}`} className="mt-3 text-sm font-semibold text-primary hover:underline flex items-center gap-1">Read more <ChevronRight className="w-3 h-3" /></a>
      </div>
    </div>
  );
}

function HorizontalCard({ post, fmtDate }: { post: PostDoc; fmtDate: (d: any) => string }) {
  return (
    <div className={cn('flex gap-4 p-4 border border-border rounded-2xl bg-card hover:shadow-md transition-all duration-200 group', post.isFeatured && 'ring-2 ring-primary/30')}>
      {post.coverImage ? (
        <div className="w-32 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-muted">
          <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        </div>
      ) : <div className="w-32 h-24 rounded-xl bg-muted flex-shrink-0 flex items-center justify-center"><BookOpen className="w-8 h-8 text-muted-foreground/30" /></div>}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-bold text-primary">{post.category}</span>
          <span className="text-xs text-muted-foreground">{fmtDate(post.publishedAt)}</span>
        </div>
        <h3 className="font-bold text-foreground group-hover:text-primary transition line-clamp-1 mb-1">{post.title}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{post.excerpt}</p>
        <a href={`/blog/${post.slug}`} className="text-xs font-semibold text-primary hover:underline flex items-center gap-1">Read more <ChevronRight className="w-3 h-3" /></a>
      </div>
    </div>
  );
}

function MinimalCard({ post, fmtDate }: { post: PostDoc; fmtDate: (d: any) => string }) {
  return (
    <div className="p-5 border-b border-border hover:bg-muted/20 transition group">
      <span className="text-xs font-bold text-primary mb-1 block">{post.category}</span>
      <h3 className="font-bold text-foreground group-hover:text-primary transition mb-1 line-clamp-2">{post.title}</h3>
      <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{post.excerpt}</p>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{fmtDate(post.publishedAt)}</span>
        <a href={`/blog/${post.slug}`} className="font-semibold text-primary hover:underline flex items-center gap-1">Read more <ChevronRight className="w-3 h-3" /></a>
      </div>
    </div>
  );
}

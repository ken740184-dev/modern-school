'use client';

import React, { useState, useEffect } from 'react';
import { initializeFirebase } from '@/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { Lock, Users, Mail, Phone } from 'lucide-react';
import { auth } from '@/firebase';
import { onAuthStateChanged } from 'firebase/auth';

interface UserDoc {
  id: string;
  name: string;
  role: 'student' | 'teacher' | 'admin';
  photo?: string;
  department?: string;
  email?: string;
  phone?: string;
  bio?: string;
  isPublished: boolean;
}

interface UserProfilesBlockProps {
  eyebrowLabel?: string;
  title?: string;
  subtitle?: string;
  role?: 'student' | 'teacher' | 'admin' | 'all';
  columns?: 2 | 3 | 4;
  cardStyle?: 'photo-card' | 'minimal';
  showContact?: boolean;
  requireAuth?: boolean;
}

const ROLE_COLORS: Record<string, string> = {
  student: 'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
  teacher: 'bg-green-100 text-green-700 dark:bg-green-950/50 dark:text-green-300',
  admin: 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300',
};

export function UserProfilesBlock({
  eyebrowLabel, title, subtitle, role = 'all', columns = 3,
  cardStyle = 'photo-card', showContact = false, requireAuth = false,
}: UserProfilesBlockProps) {
  const [users, setUsers] = useState<UserDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthed, setIsAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    if (!requireAuth) { setIsAuthed(true); return; }
    if (!auth) { setIsAuthed(false); return; }
    const unsub = onAuthStateChanged(auth, user => setIsAuthed(!!user));
    return () => unsub();
  }, [requireAuth]);

  useEffect(() => {
    if (isAuthed === null || isAuthed === false) return;
    const { firestore } = initializeFirebase();
    if (!firestore) { setLoading(false); return; }
    const constraints: any[] = [where('isPublished', '==', true)];
    if (role !== 'all') constraints.push(where('role', '==', role));
    const q = query(collection(firestore, 'cmsUsers'), ...constraints);
    const unsub = onSnapshot(q, snap => {
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserDoc)));
      setLoading(false);
    }, () => setLoading(false));
    return () => unsub();
  }, [isAuthed, role]);

  const gridCols = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  }[columns];

  if (requireAuth && isAuthed === false) {
    return (
      <section className="py-16 px-6">
        <div className="container mx-auto max-w-sm text-center">
          <div className="p-10 border-2 border-dashed border-border rounded-2xl flex flex-col items-center gap-4">
            <Lock className="w-12 h-12 text-muted-foreground/40" />
            <h3 className="font-bold text-foreground text-xl">Login Required</h3>
            <p className="text-muted-foreground text-sm">Please log in to view this section.</p>
            <a href="/login" className="px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:opacity-90 transition">Login</a>
          </div>
        </div>
      </section>
    );
  }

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

        {loading || isAuthed === null ? (
          <div className={cn('grid gap-6', gridCols)}>
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="animate-pulse rounded-2xl border border-border p-5 space-y-3 text-center"><div className="w-20 h-20 rounded-full bg-muted mx-auto" /><div className="h-4 w-1/2 bg-muted rounded mx-auto" /></div>)}
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 border-2 border-dashed rounded-2xl">
            <Users className="w-12 h-12 text-muted-foreground/40" />
            <p className="text-muted-foreground font-medium">No profiles to display.</p>
          </div>
        ) : cardStyle === 'minimal' ? (
          <div className="divide-y divide-border border border-border rounded-2xl overflow-hidden">
            {users.map(u => (
              <div key={u.id} className="flex items-center gap-4 p-4 hover:bg-muted/20 transition">
                {u.photo ? <img src={u.photo} alt={u.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" /> : <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary font-bold text-sm">{u.name.charAt(0)}</div>}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground">{u.name}</p>
                  <div className="flex items-center gap-2"><span className={cn('px-2 py-0.5 text-xs font-bold rounded-full capitalize', ROLE_COLORS[u.role])}>{u.role}</span>{u.department && <span className="text-xs text-muted-foreground">{u.department}</span>}</div>
                </div>
                {showContact && u.email && <a href={`mailto:${u.email}`} className="text-muted-foreground hover:text-primary transition flex-shrink-0"><Mail className="w-4 h-4" /></a>}
              </div>
            ))}
          </div>
        ) : (
          <div className={cn('grid gap-6', gridCols)}>
            {users.map(u => (
              <div key={u.id} className="rounded-2xl border border-border bg-card p-5 flex flex-col items-center text-center hover:shadow-lg transition group">
                {u.photo ? <img src={u.photo} alt={u.name} className="w-20 h-20 rounded-full object-cover mb-3 ring-4 ring-border group-hover:ring-primary/40 transition" /> : <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-3 text-2xl font-bold text-primary">{u.name.charAt(0)}</div>}
                <h3 className="font-bold text-foreground mb-0.5">{u.name}</h3>
                <span className={cn('px-2.5 py-0.5 text-xs font-bold rounded-full capitalize mb-2', ROLE_COLORS[u.role])}>{u.role}</span>
                {u.department && <p className="text-sm text-muted-foreground mb-2">{u.department}</p>}
                {u.bio && <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{u.bio}</p>}
                {showContact && (
                  <div className="flex gap-3 mt-auto">
                    {u.email && <a href={`mailto:${u.email}`} className="text-muted-foreground hover:text-primary transition"><Mail className="w-4 h-4" /></a>}
                    {u.phone && <a href={`tel:${u.phone}`} className="text-muted-foreground hover:text-primary transition"><Phone className="w-4 h-4" /></a>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

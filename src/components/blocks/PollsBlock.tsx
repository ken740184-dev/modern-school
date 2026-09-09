'use client';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { db } from '@/firebase';
import { doc, getDoc, setDoc, increment, updateDoc } from 'firebase/firestore';

interface Option { label: string; color?: string; }
interface Props { question?: string; options?: Option[]; allowMultiple?: boolean; showResults?: string; resultsStyle?: string; expiresAt?: string; requireAuth?: boolean; showVoteCount?: boolean; style?: string; id?: string; }

export function PollsBlock({ question = '', options = [], allowMultiple = false, showResults = 'after-vote', resultsStyle = 'bar', expiresAt, requireAuth = false, showVoteCount = true, style = 'card', id = 'poll-default' }: Props) {
  const [votes, setVotes] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<string[]>([]);
  const [voted, setVoted] = useState(false);
  const [loading, setLoading] = useState(true);
  const storageKey = `poll_voted_${id}`;

  useEffect(() => {
    const alreadyVoted = localStorage.getItem(storageKey);
    if (alreadyVoted) setVoted(true);
    // Load vote counts from Firestore
    if (!db) { setLoading(false); return; }
    getDoc(doc(db, 'polls', id)).then(snap => {
      if (snap.exists()) setVotes(snap.data() as Record<string, number>);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  const totalVotes = Object.values(votes).reduce((a, b) => a + b, 0);
  const isExpired = expiresAt ? new Date(expiresAt) < new Date() : false;
  const canVote = !voted && !isExpired;
  const showResultsNow = showResults === 'always' || (showResults === 'after-vote' && (voted || isExpired));

  const toggle = (label: string) => {
    if (!canVote) return;
    if (allowMultiple) setSelected(s => s.includes(label) ? s.filter(x => x !== label) : [...s, label]);
    else setSelected([label]);
  };

  const submitVote = async () => {
    if (selected.length === 0 || !db) return;
    const updates: Record<string, any> = {};
    selected.forEach(label => { updates[label] = increment(1); });
    try {
      await setDoc(doc(db, 'polls', id), updates, { merge: true });
      const newVotes = { ...votes };
      selected.forEach(l => { newVotes[l] = (newVotes[l] || 0) + 1; });
      setVotes(newVotes);
    } catch {}
    localStorage.setItem(storageKey, '1');
    setVoted(true);
  };

  if (options.length === 0) return (
    <section className="py-16 px-4 text-center">
      <p className="text-5xl mb-4">📊</p>
      <p className="text-muted-foreground">No poll options configured.</p>
    </section>
  );

  return (
    <section className="py-16 px-4">
      <div className="max-w-2xl mx-auto">
        <div className={cn('rounded-2xl', style === 'card' && 'border shadow-lg bg-card p-8', style === 'minimal' && 'py-4', style === 'inline' && 'p-4')}>
          {question && <h2 className="text-xl font-bold mb-6">{question}</h2>}
          {isExpired && <p className="text-sm text-orange-500 mb-4 font-medium">This poll has expired.</p>}

          <div className="space-y-3">
            {options.map((opt, i) => {
              const voteCount = votes[opt.label] || 0;
              const pct = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
              const isSelected = selected.includes(opt.label);
              return (
                <div key={i}>
                  <button onClick={() => toggle(opt.label)} disabled={!canVote}
                    className={cn('w-full text-left px-4 py-3 rounded-xl border transition-all', canVote && 'hover:border-primary/60 cursor-pointer', isSelected ? 'border-primary bg-primary/5 font-semibold' : 'border-border', !canVote && 'cursor-default')}>
                    <div className="flex justify-between items-center">
                      <span>{opt.label}</span>
                      {showResultsNow && showVoteCount && <span className="text-sm text-muted-foreground">{pct}% {voteCount > 0 && `(${voteCount})`}</span>}
                    </div>
                    {showResultsNow && resultsStyle === 'bar' && (
                      <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: opt.color || 'hsl(var(--primary))' }} />
                      </div>
                    )}
                    {showResultsNow && resultsStyle === 'percentage' && pct > 0 && (
                      <div className="mt-1 text-2xl font-black" style={{ color: opt.color || 'hsl(var(--primary))' }}>{pct}%</div>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {canVote && (
            <button onClick={submitVote} disabled={selected.length === 0}
              className="mt-5 w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors disabled:opacity-40">
              Submit Vote
            </button>
          )}
          {voted && !isExpired && <p className="mt-4 text-center text-sm text-green-600 font-medium">✓ Your vote has been recorded</p>}
          {showVoteCount && totalVotes > 0 && <p className="mt-2 text-center text-xs text-muted-foreground">{totalVotes} total votes</p>}
        </div>
      </div>
    </section>
  );
}

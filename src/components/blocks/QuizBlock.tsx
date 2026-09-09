'use client';
import { useState, useEffect, useRef, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle, XCircle, Clock, RefreshCw } from 'lucide-react';

interface Question { question: string; type: string; options: string[]; correctAnswer: string[]; explanation: string; }
interface Props { title?: string; subtitle?: string; questions?: Question[]; showExplanations?: boolean; showScore?: boolean; passingScore?: number; timeLimit?: number; randomizeQuestions?: boolean; randomizeOptions?: boolean; style?: string; resultMessages?: { pass: string; fail: string }; }

function shuffle<T>(arr: T[]): T[] { return [...arr].sort(() => Math.random() - 0.5); }

export function QuizBlock({ title, subtitle, questions: rawQ = [], showExplanations = true, showScore = true, passingScore = 60, timeLimit = 0, randomizeQuestions = false, randomizeOptions = false, style = 'card', resultMessages = { pass: 'You passed!', fail: 'Try again!' } }: Props) {
  const questions = useMemo(() => randomizeQuestions ? shuffle(rawQ) : rawQ, []);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string[]>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [answered, setAnswered] = useState(false);

  useEffect(() => {
    if (timeLimit <= 0 || showResult) return;
    const t = setInterval(() => setTimeLeft(p => { if (p <= 1) { clearInterval(t); setShowResult(true); return 0; } return p - 1; }), 1000);
    return () => clearInterval(t);
  }, [timeLimit, showResult]);

  const q = questions[idx];
  const opts = useMemo(() => q ? (randomizeOptions ? shuffle(q.options) : q.options) : [], [idx]);

  const select = (opt: string) => {
    if (submitted) return;
    setAnswers(prev => {
      const cur = prev[idx] || [];
      if (q.type === 'single' || q.type === 'true-false') return { ...prev, [idx]: [opt] };
      return { ...prev, [idx]: cur.includes(opt) ? cur.filter(x => x !== opt) : [...cur, opt] };
    });
  };

  const isCorrect = (i: number) => {
    const ans = answers[i] || [];
    const correct = questions[i]?.correctAnswer || [];
    return ans.length === correct.length && ans.every(a => correct.includes(a));
  };

  const score = questions.length > 0 ? Math.round((questions.filter((_, i) => isCorrect(i)).length / questions.length) * 100) : 0;
  const passed = score >= passingScore;

  const submitCurrent = () => { setSubmitted(true); setAnswered(true); };
  const next = () => {
    if (idx < questions.length - 1) { setIdx(i => i + 1); setSubmitted(false); setAnswered(false); }
    else setShowResult(true);
  };
  const reset = () => { setIdx(0); setAnswers({}); setSubmitted(false); setShowResult(false); setAnswered(false); setTimeLeft(timeLimit); };

  if (questions.length === 0) return (
    <section className="py-16 px-4 text-center">
      <p className="text-5xl mb-4">📝</p>
      <p className="text-muted-foreground">No questions configured yet.</p>
    </section>
  );

  return (
    <section className="py-16 px-4">
      <div className="max-w-2xl mx-auto">
        {(title || subtitle) && (
          <div className="text-center mb-8">
            {title && <h2 className="text-3xl font-black mb-2">{title}</h2>}
            {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
          </div>
        )}

        <div className={cn('rounded-2xl', style === 'card' && 'border shadow-lg bg-card p-8')}>
          {/* Progress */}
          {!showResult && (
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2 text-sm text-muted-foreground">
                <span>Question {idx + 1} of {questions.length}</span>
                {timeLimit > 0 && (
                  <span className={cn('flex items-center gap-1 font-mono font-bold', timeLeft < 30 && 'text-red-500')}>
                    <Clock className="w-4 h-4" /> {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
                  </span>
                )}
              </div>
              <div className="h-2 bg-muted rounded-full">
                <div className="h-2 bg-primary rounded-full transition-all" style={{ width: `${((idx + 1) / questions.length) * 100}%` }} />
              </div>
            </div>
          )}

          {showResult ? (
            <div className="text-center py-6">
              <div className={cn('text-6xl mb-4', passed ? '✅' : '❌')}>{passed ? '🎉' : '😔'}</div>
              {showScore && <div className="text-5xl font-black mb-2" style={{ color: passed ? '#22c55e' : '#ef4444' }}>{score}%</div>}
              <p className="text-xl font-bold mb-2">{passed ? resultMessages.pass : resultMessages.fail}</p>
              <p className="text-muted-foreground mb-6">{questions.filter((_, i) => isCorrect(i)).length} of {questions.length} correct</p>
              <button onClick={reset} className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors">
                <RefreshCw className="w-4 h-4" /> Try Again
              </button>
            </div>
          ) : (
            <>
              <h3 className="text-lg font-bold mb-4">{q.question}</h3>
              <div className="space-y-2 mb-6">
                {opts.map((opt, i) => {
                  const sel = (answers[idx] || []).includes(opt);
                  const isAns = q.correctAnswer.includes(opt);
                  let optCls = 'border-border';
                  if (submitted) {
                    if (isAns) optCls = 'border-green-500 bg-green-50 dark:bg-green-900/20';
                    else if (sel && !isAns) optCls = 'border-red-500 bg-red-50 dark:bg-red-900/20';
                  } else if (sel) optCls = 'border-primary bg-primary/5';
                  return (
                    <button key={i} onClick={() => select(opt)} disabled={submitted}
                      className={cn('w-full text-left px-4 py-3 rounded-xl border transition-all flex items-center justify-between', optCls, !submitted && 'hover:border-primary/60')}>
                      <span>{opt}</span>
                      {submitted && isAns && <CheckCircle className="w-5 h-5 text-green-500" />}
                      {submitted && sel && !isAns && <XCircle className="w-5 h-5 text-red-500" />}
                    </button>
                  );
                })}
              </div>
              {submitted && showExplanations && q.explanation && (
                <div className="mb-4 p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                  <p className="text-sm font-semibold text-blue-700 dark:text-blue-300 mb-1">Explanation</p>
                  <p className="text-sm text-blue-600 dark:text-blue-400">{q.explanation}</p>
                </div>
              )}
              <div className="flex gap-3">
                {!submitted ? (
                  <button onClick={submitCurrent} disabled={!(answers[idx]?.length)}
                    className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors disabled:opacity-40">
                    Submit Answer
                  </button>
                ) : (
                  <button onClick={next} className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors">
                    {idx < questions.length - 1 ? 'Next Question →' : 'See Results'}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

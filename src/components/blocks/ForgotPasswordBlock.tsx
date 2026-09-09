'use client';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/firebase';
import { Loader2, Mail } from 'lucide-react';

interface Props {
  title?: string; subtitle?: string; successMessage?: string;
  style?: string; redirectAfterReset?: string; inputStyle?: string;
  submitLabel?: string; backToLoginLabel?: string; backToLoginUrl?: string;
}

export function ForgotPasswordBlock({
  title = 'Reset Password', subtitle = 'Enter your email to receive a password reset link.',
  successMessage = 'Check your email for a reset link.', style = 'card',
  inputStyle = 'bordered', submitLabel = 'Send Reset Link',
  backToLoginLabel = 'Back to Login', backToLoginUrl = '/login'
}: Props) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const inputCls = cn('w-full px-4 py-2.5 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all',
    inputStyle === 'bordered' ? 'border rounded-xl' : 'border-b rounded-none');

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth!, email);
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send reset email.');
    } finally {
      setLoading(false);
    }
  };

  const Content = submitted ? (
    <div className="text-center py-6">
      <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
        <Mail className="w-8 h-8" />
      </div>
      <h2 className="text-xl font-bold mb-2">Check Your Email</h2>
      <p className="text-muted-foreground mb-6">{successMessage}</p>
      <a href={backToLoginUrl} className="text-primary font-semibold hover:underline">{backToLoginLabel}</a>
    </div>
  ) : (
    <div className="w-full max-w-md mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-black">{title}</h1>
        <p className="text-muted-foreground mt-1">{subtitle}</p>
      </div>
      {error && <div className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">{error}</div>}
      
      <form onSubmit={handleReset} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Email Address</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className={inputCls} placeholder="you@example.com" suppressHydrationWarning />
        </div>
        <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60" suppressHydrationWarning>
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {submitLabel}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Remember your password? <a href={backToLoginUrl} className="text-primary font-semibold hover:underline">{backToLoginLabel}</a>
      </p>
    </div>
  );

  return (
    <section className="py-16 px-4">
      <div className={cn('max-w-md mx-auto', style === 'card' && 'border rounded-2xl shadow-lg bg-card p-8')}>
        {Content}
      </div>
    </section>
  );
}

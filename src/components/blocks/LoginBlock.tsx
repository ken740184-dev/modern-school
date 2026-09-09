'use client';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Loader2, Eye, EyeOff } from 'lucide-react';

interface SplitPanel { heading: string; description: string; backgroundImage: string; backgroundOverlay: number; }
interface Props { title?: string; subtitle?: string; style?: string; loginMethods?: string[]; allowedRoles?: string[]; showRegisterLink?: boolean; registerLinkUrl?: string; showForgotPassword?: boolean; redirectAfterLogin?: string; inputStyle?: string; submitLabel?: string; googleButtonLabel?: string; splitPanelContent?: SplitPanel; }

export function LoginBlock({ title = 'Sign In', subtitle, style = 'card', loginMethods = ['email-password'], showRegisterLink = true, registerLinkUrl = '/register', showForgotPassword = true, redirectAfterLogin = '/', inputStyle = 'bordered', submitLabel = 'Sign In', googleButtonLabel = 'Continue with Google', splitPanelContent }: Props) {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false); const [error, setError] = useState('');
  const [showPwd, setShowPwd] = useState(false); const [remember, setRemember] = useState(false);
  const router = useRouter();

  const inputCls = cn('w-full px-4 py-2.5 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all',
    inputStyle === 'bordered' ? 'border rounded-xl' : 'border-b rounded-none');

  const handleEmail = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await signInWithEmailAndPassword(auth!, email, password);
      router.push(redirectAfterLogin || '/');
    } catch (err: any) { setError(err.message || 'Login failed.'); }
    finally { setLoading(false); }
  };

  const handleGoogle = async () => {
    setError(''); setLoading(true);
    try {
      await signInWithPopup(auth!, new GoogleAuthProvider());
      router.push(redirectAfterLogin || '/');
    } catch (err: any) { setError(err.message || 'Google sign-in failed.'); }
    finally { setLoading(false); }
  };

  const Form = (
    <div className="w-full max-w-md mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-black">{title}</h1>
        {subtitle && <p className="text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      {error && <div className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">{error}</div>}

      {loginMethods.includes('google') && (
        <button onClick={handleGoogle} disabled={loading} className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl border font-medium text-sm hover:bg-muted transition-colors mb-4">
          <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#EA4335" d="M5.27 9.76A7.08 7.08 0 0 1 19.07 12c0 .68-.1 1.33-.25 1.95H12v-3.56h7.52c.13.67.2 1.36.2 2.07A10.64 10.64 0 0 1 1.36 12a10.64 10.64 0 0 1 3.91-8.24z"/></svg>
          {googleButtonLabel}
        </button>
      )}

      {loginMethods.includes('email-password') && (
        <>
          {loginMethods.includes('google') && <div className="flex items-center gap-3 mb-4"><div className="flex-1 border-t" /><span className="text-xs text-muted-foreground">or</span><div className="flex-1 border-t" /></div>}
          <form onSubmit={handleEmail} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className={inputCls} placeholder="you@example.com" />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-sm font-medium">Password</label>
                {showForgotPassword && <a href="/forgot-password" className="text-xs text-primary hover:underline">Forgot password?</a>}
              </div>
              <div className="relative">
                <input type={showPwd ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required className={cn(inputCls, 'pr-10')} placeholder="••••••••" />
                <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="rounded" />
              Remember me
            </label>
            <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitLabel}
            </button>
          </form>
        </>
      )}

      {showRegisterLink && (
        <p className="mt-5 text-center text-sm text-muted-foreground">
          Don&apos;t have an account? <a href={registerLinkUrl} className="text-primary font-semibold hover:underline">Sign up</a>
        </p>
      )}
    </div>
  );

  if (style === 'split' && splitPanelContent) return (
    <section className="min-h-screen flex">
      <div className="hidden lg:flex flex-1 flex-col justify-center p-12 text-white relative" style={{ backgroundImage: splitPanelContent.backgroundImage ? `url(${splitPanelContent.backgroundImage})` : undefined, backgroundColor: 'hsl(var(--primary))' }}>
        <div className="absolute inset-0 bg-black" style={{ opacity: (splitPanelContent.backgroundOverlay || 50) / 100 }} />
        <div className="relative z-10">
          {splitPanelContent.heading && <h2 className="text-3xl font-black mb-4">{splitPanelContent.heading}</h2>}
          {splitPanelContent.description && <p className="text-white/80 text-lg">{splitPanelContent.description}</p>}
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-8 bg-background">{Form}</div>
    </section>
  );

  if (style === 'full-page') return (
    <section className="min-h-screen flex items-center justify-center bg-background p-8">{Form}</section>
  );

  return (
    <section className="py-16 px-4">
      <div className={cn('max-w-md mx-auto', style === 'card' && 'border rounded-2xl shadow-lg bg-card p-8')}>{Form}</div>
    </section>
  );
}

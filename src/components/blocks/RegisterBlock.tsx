'use client';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, sendEmailVerification } from 'firebase/auth';
import { auth, db } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { Loader2, Eye, EyeOff } from 'lucide-react';

interface ExtraField { label: string; type: string; required: boolean; }
interface Props {
  title?: string; subtitle?: string; style?: string; defaultRole?: string;
  loginMethods?: string[]; requireEmailVerification?: boolean; sendWelcomeEmail?: boolean;
  redirectAfterRegister?: string; termsText?: string; termsLink?: string;
  inputStyle?: string; submitLabel?: string; extraFields?: ExtraField[];
}

export function RegisterBlock({
  title = 'Create Account', subtitle, style = 'card', defaultRole = 'user',
  loginMethods = ['email-password'], requireEmailVerification = false,
  redirectAfterRegister = '/', termsText, termsLink,
  inputStyle = 'bordered', submitLabel = 'Create Account', extraFields = []
}: Props) {
  const [formData, setFormData] = useState<Record<string, string>>({ name: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const router = useRouter();

  const inputCls = cn('w-full px-4 py-2.5 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all',
    inputStyle === 'bordered' ? 'border rounded-xl' : 'border-b rounded-none');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (formData.password !== formData.confirmPassword) { setError('Passwords do not match'); return; }
    if (termsText && !agreed) { setError('You must agree to the terms'); return; }
    
    setLoading(true);
    try {
      const res = await createUserWithEmailAndPassword(auth!, formData.email, formData.password);
      const user = res.user;

      // Save user profile to Firestore
      if (db) {
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          name: formData.name,
          email: formData.email,
          role: defaultRole,
          createdAt: new Date().toISOString(),
          ...Object.fromEntries(extraFields.map(f => [f.label, formData[f.label] || '']))
        });
      }

      if (requireEmailVerification) await sendEmailVerification(user);
      router.push(redirectAfterRegister || '/');
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const res = await signInWithPopup(auth!, provider);
      if (db) {
        await setDoc(doc(db, 'users', res.user.uid), {
          uid: res.user.uid,
          name: res.user.displayName,
          email: res.user.email,
          role: defaultRole,
          createdAt: new Date().toISOString(),
        }, { merge: true });
      }
      router.push(redirectAfterRegister || '/');
    } catch (err: any) {
      setError(err.message || 'Google sign-up failed.');
    } finally {
      setLoading(false);
    }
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
          Continue with Google
        </button>
      )}

      {loginMethods.includes('email-password') && (
        <>
          {loginMethods.includes('google') && <div className="flex items-center gap-3 mb-4"><div className="flex-1 border-t" /><span className="text-xs text-muted-foreground">or</span><div className="flex-1 border-t" /></div>}
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Full Name</label>
              <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required className={inputCls} placeholder="John Doe" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required className={inputCls} placeholder="you@example.com" />
            </div>
            
            {extraFields.map((f, i) => (
              <div key={i}>
                <label className="block text-sm font-medium mb-1">{f.label}</label>
                <input type={f.type} value={formData[f.label] || ''} onChange={e => setFormData({ ...formData, [f.label]: e.target.value })} required={f.required} className={inputCls} />
              </div>
            ))}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <div className="relative">
                  <input type={showPwd ? 'text' : 'password'} value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required className={inputCls} />
                  <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Confirm</label>
                <input type="password" value={formData.confirmPassword} onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })} required className={inputCls} />
              </div>
            </div>

            {termsText && (
              <label className="flex items-start gap-2 text-sm cursor-pointer mt-2">
                <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} className="mt-1 rounded" />
                <span>
                  {termsText} {termsLink && <a href={termsLink} className="text-primary hover:underline">Terms & Conditions</a>}
                </span>
              </label>
            )}

            <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitLabel}
            </button>
          </form>
        </>
      )}

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account? <a href="/login" className="text-primary font-semibold hover:underline">Sign in</a>
      </p>
    </div>
  );

  return (
    <section className="py-16 px-4">
      <div className={cn('max-w-md mx-auto', style === 'card' && 'border rounded-2xl shadow-lg bg-card p-8', style === 'split' && 'max-w-4xl lg:flex lg:p-0 overflow-hidden')}>
        {style === 'split' && (
          <div className="hidden lg:block lg:w-1/2 bg-primary p-12 text-white">
            <h2 className="text-3xl font-black mb-4">Join Us Today</h2>
            <p className="text-white/80 text-lg">Create an account to access exclusive features and manage your profile.</p>
          </div>
        )}
        <div className={cn(style === 'split' ? 'lg:w-1/2 p-8' : '')}>{Form}</div>
      </div>
    </section>
  );
}

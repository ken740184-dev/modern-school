'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { auth } from '@/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Loader2, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface LoginFormProps {
  title?: string;
  subtitle?: string;
  style?: 'card' | 'split' | 'minimal';
  allowedRoles?: string[];
  showRegisterLink?: boolean;
  registerLinkUrl?: string;
  showForgotPassword?: boolean;
  redirectAfterLogin?: string;
  inputStyle?: 'bordered' | 'underline';
  submitLabel?: string;
}

export function LoginFormBlock({
  title = 'Welcome Back', subtitle = 'Sign in to your account',
  style = 'card', allowedRoles = ['all'],
  showRegisterLink = true, registerLinkUrl = '/register',
  showForgotPassword = true, redirectAfterLogin = '/',
  inputStyle = 'bordered', submitLabel = 'Sign In',
}: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [selectedRole, setSelectedRole] = useState(allowedRoles[0] || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const inputCls = cn(
    'w-full bg-background text-foreground text-sm transition outline-none',
    inputStyle === 'bordered' ? 'border border-border rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary/30 focus:border-primary' : 'border-b-2 border-border px-0 py-2.5 focus:border-primary',
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { setError('Email and password are required.'); return; }
    setError(''); setLoading(true);
    try {
      if (!auth) throw new Error('Auth not initialized');
      await signInWithEmailAndPassword(auth, email, password);
      router.push(redirectAfterLogin);
    } catch (err: any) {
      const msg = err.code === 'auth/user-not-found' ? 'No account found with this email.'
        : err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential' ? 'Incorrect password.'
        : 'Login failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const FormContent = () => (
    <form onSubmit={handleLogin} className="space-y-5 w-full">
      {(allowedRoles.length > 1 && !allowedRoles.includes('all')) && (
        <div className="flex gap-2 flex-wrap">
          {allowedRoles.map(role => (
            <button key={role} type="button" onClick={() => setSelectedRole(role)}
              className={cn('px-4 py-1.5 text-sm rounded-xl font-semibold border transition capitalize', selectedRole === role ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/40')}>
              {role}
            </button>
          ))}
        </div>
      )}
      <div className="space-y-1">
        <label className="text-sm font-semibold text-foreground">Email</label>
        <input type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} className={inputCls} />
      </div>
      <div className="space-y-1">
        <label className="text-sm font-semibold text-foreground">Password</label>
        <div className="relative">
          <input type={showPass ? 'text' : 'password'} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)}
            className={cn(inputCls, inputStyle === 'bordered' && 'pr-10')} />
          {inputStyle === 'bordered' && <button type="button" onClick={() => setShowPass(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition">{showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>}
        </div>
      </div>
      {showForgotPassword && <div className="text-right"><a href="/forgot-password" className="text-xs text-primary hover:underline">Forgot password?</a></div>}
      {error && (
        <div className="flex items-start gap-2 p-3 rounded-xl bg-destructive/10 text-destructive text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />{error}
        </div>
      )}
      <button type="submit" disabled={loading}
        className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:opacity-90 transition disabled:opacity-60">
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}{submitLabel}
      </button>
      {showRegisterLink && <p className="text-center text-sm text-muted-foreground">Don't have an account? <a href={registerLinkUrl} className="text-primary font-semibold hover:underline">Register</a></p>}
    </form>
  );

  if (style === 'split') {
    return (
      <section className="min-h-[80vh] flex">
        <div className="hidden md:flex flex-1 bg-gradient-to-br from-primary to-primary/60 items-center justify-center p-12 text-white">
          <div className="max-w-sm">
            <h2 className="text-4xl font-headline font-bold mb-4">{title}</h2>
            <p className="opacity-80 text-lg">{subtitle}</p>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center p-8 bg-background">
          <div className="w-full max-w-md">
            <div className="md:hidden mb-6"><h2 className="text-3xl font-headline font-bold">{title}</h2><p className="text-muted-foreground">{subtitle}</p></div>
            <FormContent />
          </div>
        </div>
      </section>
    );
  }

  if (style === 'minimal') {
    return (
      <section className="py-16 px-6">
        <div className="container mx-auto max-w-sm">
          <div className="mb-6"><h2 className="text-3xl font-headline font-bold mb-1">{title}</h2><p className="text-muted-foreground text-sm">{subtitle}</p></div>
          <FormContent />
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 px-6 flex items-center min-h-[70vh]">
      <div className="container mx-auto max-w-md">
        <div className="border border-border rounded-2xl bg-card p-8 shadow-xl">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-headline font-bold mb-1">{title}</h2>
            <p className="text-muted-foreground text-sm">{subtitle}</p>
          </div>
          <FormContent />
        </div>
      </div>
    </section>
  );
}

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { auth, firestore as db } from '@/firebase';
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { Loader2, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ExtraField {
  label: string;
  type: 'text' | 'email' | 'phone' | 'select' | 'textarea';
  placeholder?: string;
  required?: boolean;
  options?: string[];
}

interface SignupFormProps {
  title?: string;
  subtitle?: string;
  style?: 'card' | 'split' | 'minimal';
  role?: string;
  fields?: ExtraField[];
  requireEmailVerification?: boolean;
  sendWelcomeEmail?: boolean;
  redirectAfterRegister?: string;
  termsText?: string;
  inputStyle?: 'bordered' | 'underline';
  submitLabel?: string;
}

export function SignupFormBlock({
  title = 'Create Account', subtitle = 'Join us today',
  style = 'card', role = 'user', fields = [],
  requireEmailVerification = false, sendWelcomeEmail = false,
  redirectAfterRegister = '/', termsText,
  inputStyle = 'bordered', submitLabel = 'Create Account',
}: SignupFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [extraValues, setExtraValues] = useState<Record<string, string>>({});
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const inputCls = cn(
    'w-full bg-background text-foreground text-sm transition outline-none',
    inputStyle === 'bordered' ? 'border border-border rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary/30 focus:border-primary' : 'border-b-2 border-border px-0 py-2.5 focus:border-primary',
  );

  const validate = () => {
    if (!name.trim()) return 'Name is required.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Valid email is required.';
    if (password.length < 6) return 'Password must be at least 6 characters.';
    if (password !== confirmPassword) return 'Passwords do not match.';
    if (termsText && !termsAccepted) return 'Please accept the terms to continue.';
    return null;
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError(''); setLoading(true);
    try {
      if (!auth) throw new Error('Auth not initialized');
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      
      const { firestore } = initializeFirebase();
      if (firestore) {
        await setDoc(doc(firestore, 'users', cred.user.uid), {
          name, email, role, ...extraValues,
          createdAt: new Date().toISOString(), isPublished: true,
        });
      }

      if (requireEmailVerification) {
        await sendEmailVerification(cred.user);
        setSuccess(true);
      } else {
        router.push(redirectAfterRegister);
      }
    } catch (err: any) {
      const msg = err.code === 'auth/email-already-in-use' ? 'This email is already registered.'
        : err.code === 'auth/weak-password' ? 'Password is too weak.'
        : 'Registration failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <section className="py-16 px-6">
      <div className="container mx-auto max-w-md text-center">
        <div className="border border-border rounded-2xl bg-card p-10 flex flex-col items-center gap-4">
          <CheckCircle className="w-14 h-14 text-green-500" />
          <h3 className="text-xl font-bold text-foreground">Account Created!</h3>
          <p className="text-muted-foreground text-sm">A verification email has been sent to <strong>{email}</strong>. Please check your inbox to activate your account.</p>
          <a href="/login" className="text-primary font-semibold hover:underline text-sm">Go to Login</a>
        </div>
      </div>
    </section>
  );

  const FormContent = () => (
    <form onSubmit={handleSignup} className="space-y-4 w-full">
      <div className="space-y-1">
        <label className="text-sm font-semibold text-foreground">Full Name <span className="text-destructive">*</span></label>
        <input type="text" placeholder="Your full name" value={name} onChange={e => setName(e.target.value)} className={inputCls} />
      </div>
      <div className="space-y-1">
        <label className="text-sm font-semibold text-foreground">Email <span className="text-destructive">*</span></label>
        <input type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} className={inputCls} />
      </div>
      <div className="space-y-1">
        <label className="text-sm font-semibold text-foreground">Password <span className="text-destructive">*</span></label>
        <div className="relative">
          <input type={showPass ? 'text' : 'password'} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)}
            className={cn(inputCls, inputStyle === 'bordered' && 'pr-10')} />
          {inputStyle === 'bordered' && <button type="button" onClick={() => setShowPass(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition">{showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>}
        </div>
      </div>
      <div className="space-y-1">
        <label className="text-sm font-semibold text-foreground">Confirm Password <span className="text-destructive">*</span></label>
        <input type="password" placeholder="••••••••" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className={inputCls} />
      </div>
      {fields.map((f, i) => {
        const fname = f.label.toLowerCase().replace(/\s+/g, '_');
        return (
          <div key={i} className="space-y-1">
            <label className="text-sm font-semibold text-foreground">{f.label}{f.required && <span className="text-destructive ml-0.5">*</span>}</label>
            {f.type === 'select' ? (
              <select value={extraValues[fname] || ''} onChange={e => setExtraValues(v => ({ ...v, [fname]: e.target.value }))} className={inputCls}>
                <option value="">Select...</option>
                {f.options?.map((opt, oi) => <option key={oi} value={opt}>{opt}</option>)}
              </select>
            ) : f.type === 'textarea' ? (
              <textarea rows={3} placeholder={f.placeholder} value={extraValues[fname] || ''} onChange={e => setExtraValues(v => ({ ...v, [fname]: e.target.value }))} className={cn(inputCls, 'resize-none')} />
            ) : (
              <input type={f.type} placeholder={f.placeholder} value={extraValues[fname] || ''} onChange={e => setExtraValues(v => ({ ...v, [fname]: e.target.value }))} className={inputCls} />
            )}
          </div>
        );
      })}
      {termsText && (
        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" checked={termsAccepted} onChange={e => setTermsAccepted(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-border" />
          <span className="text-sm text-muted-foreground">{termsText}</span>
        </label>
      )}
      {error && (
        <div className="flex items-start gap-2 p-3 rounded-xl bg-destructive/10 text-destructive text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />{error}
        </div>
      )}
      <button type="submit" disabled={loading}
        className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:opacity-90 transition disabled:opacity-60">
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}{submitLabel}
      </button>
      <p className="text-center text-sm text-muted-foreground">Already have an account? <a href="/login" className="text-primary font-semibold hover:underline">Sign In</a></p>
    </form>
  );

  if (style === 'split') {
    return (
      <section className="min-h-[90vh] flex">
        <div className="hidden md:flex flex-1 bg-gradient-to-br from-primary to-primary/60 items-center justify-center p-12 text-white">
          <div className="max-w-sm"><h2 className="text-4xl font-headline font-bold mb-4">{title}</h2><p className="opacity-80 text-lg">{subtitle}</p></div>
        </div>
        <div className="flex-1 flex items-center justify-center p-8 bg-background overflow-y-auto">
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
    <section className="py-16 px-6">
      <div className="container mx-auto max-w-md">
        <div className="border border-border rounded-2xl bg-card p-8 shadow-xl">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-headline font-bold mb-1">{title}</h2>
            <p className="text-muted-foreground text-sm">{subtitle}</p>
          </div>
          <FormContent />
        </div>
      </div>
    </section>
  );
}

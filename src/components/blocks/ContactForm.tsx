'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { initializeFirebase } from '@/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';

interface FormField {
  label: string;
  type: 'text' | 'email' | 'phone' | 'textarea' | 'select' | 'checkbox';
  placeholder?: string;
  required?: boolean;
  options?: string[];
  name?: string;
}

interface ContactFormProps {
  eyebrowLabel?: string;
  title?: string;
  subtitle?: string;
  fields?: FormField[];
  submitLabel?: string;
  successMessage?: string;
  errorMessage?: string;
  sendToEmail?: string;
  saveToFirebase?: boolean;
  layout?: 'single-column' | 'two-column';
  style?: 'bordered' | 'underline-only' | 'filled';
}

const inputBase = 'w-full transition outline-none focus:ring-2 text-sm text-foreground bg-background';
const inputStyles = {
  bordered: 'border border-border rounded-xl px-4 py-2.5 focus:ring-primary/30 focus:border-primary',
  'underline-only': 'border-b border-border rounded-none px-0 py-2.5 focus:ring-0 focus:border-primary',
  filled: 'bg-muted/50 border border-transparent rounded-xl px-4 py-2.5 focus:ring-primary/30 focus:border-primary/50',
};

export function ContactForm({
  eyebrowLabel, title = 'Contact Us', subtitle, fields = [], submitLabel = 'Send Message',
  successMessage = 'Thank you! We will get back to you soon.',
  errorMessage = 'Something went wrong. Please try again.',
  sendToEmail, saveToFirebase = true, layout = 'single-column', style = 'bordered',
}: ContactFormProps) {
  const [values, setValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const resolvedFields: FormField[] = fields.length > 0 ? fields : [
    { label: 'Name', type: 'text', placeholder: 'Your name', required: true },
    { label: 'Email', type: 'email', placeholder: 'your@email.com', required: true },
    { label: 'Message', type: 'textarea', placeholder: 'Your message...', required: true },
  ];

  const getFieldName = (f: FormField) => f.name || f.label.toLowerCase().replace(/\s+/g, '_');

  const validate = () => {
    const errs: Record<string, string> = {};
    resolvedFields.forEach(f => {
      const name = getFieldName(f);
      const val = values[name];
      if (f.required && (!val || val === '' || val === false)) errs[name] = `${f.label} is required`;
      if (f.type === 'email' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) errs[name] = 'Invalid email address';
      if (f.type === 'phone' && val && !/^[\d\s\-\+\(\)]+$/.test(val)) errs[name] = 'Invalid phone number';
    });
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setSubmitting(true);
    try {
      if (saveToFirebase) {
        const { firestore } = initializeFirebase();
        if (firestore) {
          await addDoc(collection(firestore, 'formSubmissions'), {
            ...values, submittedAt: new Date().toISOString(), formTitle: title,
          });
        }
      }
      if (sendToEmail) {
        // Email notification would be handled by a backend API
        await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...values, sendToEmail, formTitle: title }),
        }).catch(() => {}); // Non-blocking
      }
      setStatus('success');
      setValues({});
    } catch {
      setStatus('error');
    } finally {
      setSubmitting(false);
    }
  };

  if (status === 'success') return (
    <section className="py-16 px-6">
      <div className="container mx-auto max-w-lg text-center">
        <div className="p-10 border border-border rounded-2xl bg-card flex flex-col items-center gap-4">
          <CheckCircle className="w-14 h-14 text-green-500" />
          <p className="text-lg font-semibold text-foreground">{successMessage}</p>
          <button onClick={() => setStatus('idle')} className="text-sm text-primary hover:underline">Submit another</button>
        </div>
      </div>
    </section>
  );

  const inputClass = cn(inputBase, inputStyles[style]);
  const isTwo = layout === 'two-column';

  return (
    <section className="py-16 px-6">
      <div className="container mx-auto max-w-2xl">
        {(eyebrowLabel || title || subtitle) && (
          <div className="text-center mb-10">
            {eyebrowLabel && <p className="text-accent-color uppercase tracking-widest text-sm font-bold mb-2">{eyebrowLabel}</p>}
            {title && <h2 className="text-4xl font-headline font-bold mb-3">{title}</h2>}
            {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
          </div>
        )}
        <form onSubmit={handleSubmit} className={cn('border border-border rounded-2xl p-8 bg-card', 'space-y-6')}>
          <div className={cn('grid gap-5', isTwo ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1')}>
            {resolvedFields.map((f, i) => {
              const name = getFieldName(f);
              const isWide = f.type === 'textarea' || (!isTwo);
              return (
                <div key={i} className={cn('flex flex-col gap-1', isWide && isTwo && 'md:col-span-2')}>
                  <label className="text-sm font-semibold text-foreground">
                    {f.label}{f.required && <span className="text-destructive ml-0.5">*</span>}
                  </label>
                  {f.type === 'textarea' ? (
                    <textarea rows={4} placeholder={f.placeholder} value={values[name] || ''} onChange={e => setValues(v => ({ ...v, [name]: e.target.value }))} className={cn(inputClass, 'resize-none')} />
                  ) : f.type === 'select' ? (
                    <select value={values[name] || ''} onChange={e => setValues(v => ({ ...v, [name]: e.target.value }))} className={inputClass}>
                      <option value="">Select...</option>
                      {f.options?.map((opt, oi) => <option key={oi} value={opt}>{opt}</option>)}
                    </select>
                  ) : f.type === 'checkbox' ? (
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" checked={!!values[name]} onChange={e => setValues(v => ({ ...v, [name]: e.target.checked }))} className="w-4 h-4 rounded border-border text-primary" />
                      <span className="text-sm text-muted-foreground">{f.placeholder || f.label}</span>
                    </label>
                  ) : (
                    <input type={f.type} placeholder={f.placeholder} value={values[name] || ''} onChange={e => setValues(v => ({ ...v, [name]: e.target.value }))} className={inputClass} />
                  )}
                  {errors[name] && <p className="text-xs text-destructive">{errors[name]}</p>}
                </div>
              );
            })}
          </div>
          {status === 'error' && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-destructive/10 text-destructive text-sm"><XCircle className="w-4 h-4 flex-shrink-0" />{errorMessage}</div>
          )}
          <button type="submit" disabled={submitting} className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:opacity-90 transition disabled:opacity-60">
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitLabel}
          </button>
        </form>
      </div>
    </section>
  );
}

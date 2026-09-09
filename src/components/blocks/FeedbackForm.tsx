'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { initializeFirebase } from '@/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { Loader2, CheckCircle, Star } from 'lucide-react';

interface FormField {
  label: string;
  type: 'text' | 'email' | 'textarea' | 'select';
  placeholder?: string;
  required?: boolean;
  options?: string[];
}

interface FeedbackFormProps {
  eyebrowLabel?: string;
  title?: string;
  subtitle?: string;
  targetType?: 'general' | 'event' | 'faculty' | 'course';
  targetId?: string;
  showRating?: boolean;
  ratingLabel?: string;
  fields?: FormField[];
  submitLabel?: string;
  successMessage?: string;
  saveToFirebase?: boolean;
  anonymous?: boolean;
}

const defaultFields: FormField[] = [
  { label: 'Comments', type: 'textarea', placeholder: 'Share your feedback...', required: true },
];

export function FeedbackForm({
  eyebrowLabel, title = 'Share Your Feedback', subtitle,
  targetType = 'general', targetId, showRating = true, ratingLabel = 'Rate your experience',
  fields = defaultFields, submitLabel = 'Submit Feedback',
  successMessage = 'Thank you for your feedback!', saveToFirebase = true, anonymous = false,
}: FeedbackFormProps) {
  const [values, setValues] = useState<Record<string, any>>({});
  const [rating, setRating] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const resolvedFields: FormField[] = [
    ...(!anonymous ? [{ label: 'Name', type: 'text' as const, placeholder: 'Your name', required: true }] : []),
    ...(!anonymous ? [{ label: 'Email', type: 'email' as const, placeholder: 'your@email.com' }] : []),
    ...fields,
  ];

  const getFieldName = (f: FormField) => f.label.toLowerCase().replace(/\s+/g, '_');

  const validate = () => {
    const errs: Record<string, string> = {};
    resolvedFields.forEach(f => {
      const name = getFieldName(f);
      if (f.required && (!values[name] || values[name] === '')) errs[name] = `${f.label} is required`;
    });
    if (showRating && rating === 0) errs['rating'] = 'Please select a rating';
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
          await addDoc(collection(firestore, 'feedback'), {
            ...values, rating: showRating ? rating : null,
            targetType, targetId: targetId || null,
            anonymous, submittedAt: new Date().toISOString(),
          });
        }
      }
      setDone(true);
    } catch {
      // silent
    } finally {
      setSubmitting(false);
    }
  };

  if (done) return (
    <section className="py-16 px-6">
      <div className="container mx-auto max-w-lg text-center">
        <div className="p-10 border border-border rounded-2xl bg-card flex flex-col items-center gap-4">
          <CheckCircle className="w-14 h-14 text-green-500" />
          <p className="text-lg font-semibold text-foreground">{successMessage}</p>
        </div>
      </div>
    </section>
  );

  return (
    <section className="py-16 px-6">
      <div className="container mx-auto max-w-xl">
        {(eyebrowLabel || title || subtitle) && (
          <div className="text-center mb-8">
            {eyebrowLabel && <p className="text-accent-color uppercase tracking-widest text-sm font-bold mb-2">{eyebrowLabel}</p>}
            {title && <h2 className="text-3xl font-headline font-bold mb-3">{title}</h2>}
            {subtitle && <p className="text-muted-foreground text-sm">{subtitle}</p>}
          </div>
        )}
        <form onSubmit={handleSubmit} className="border border-border rounded-2xl p-8 bg-card space-y-5">
          {showRating && (
            <div>
              <label className="block text-sm font-semibold text-foreground mb-3">{ratingLabel}</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(s => (
                  <button key={s} type="button" onClick={() => setRating(s)} onMouseEnter={() => setHoveredStar(s)} onMouseLeave={() => setHoveredStar(0)}
                    className={cn('transition-transform hover:scale-110', (hoveredStar || rating) >= s ? 'text-yellow-400' : 'text-muted-foreground/30')}>
                    <Star className="w-8 h-8 fill-current" />
                  </button>
                ))}
              </div>
              {errors['rating'] && <p className="text-xs text-destructive mt-1">{errors['rating']}</p>}
            </div>
          )}
          {resolvedFields.map((f, i) => {
            const name = getFieldName(f);
            return (
              <div key={i} className="flex flex-col gap-1">
                <label className="text-sm font-semibold text-foreground">
                  {f.label}{f.required && <span className="text-destructive ml-0.5">*</span>}
                </label>
                {f.type === 'textarea' ? (
                  <textarea rows={4} placeholder={f.placeholder} value={values[name] || ''} onChange={e => setValues(v => ({ ...v, [name]: e.target.value }))}
                    className="w-full border border-border rounded-xl px-4 py-2.5 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none transition" />
                ) : f.type === 'select' ? (
                  <select value={values[name] || ''} onChange={e => setValues(v => ({ ...v, [name]: e.target.value }))}
                    className="w-full border border-border rounded-xl px-4 py-2.5 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30">
                    <option value="">Select...</option>
                    {f.options?.map((opt, oi) => <option key={oi} value={opt}>{opt}</option>)}
                  </select>
                ) : (
                  <input type={f.type} placeholder={f.placeholder} value={values[name] || ''} onChange={e => setValues(v => ({ ...v, [name]: e.target.value }))}
                    className="w-full border border-border rounded-xl px-4 py-2.5 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 transition" />
                )}
                {errors[name] && <p className="text-xs text-destructive">{errors[name]}</p>}
              </div>
            );
          })}
          {anonymous && <p className="text-xs text-muted-foreground italic">Your feedback will be submitted anonymously.</p>}
          <button type="submit" disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:opacity-90 transition disabled:opacity-60">
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitLabel}
          </button>
        </form>
      </div>
    </section>
  );
}

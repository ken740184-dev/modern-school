'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { initializeFirebase } from '@/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { Loader2, CheckCircle, XCircle, Upload, ChevronRight } from 'lucide-react';

interface FormField {
  label: string;
  type: 'text' | 'email' | 'phone' | 'textarea' | 'select' | 'date' | 'number';
  placeholder?: string;
  required?: boolean;
  options?: string[];
}

interface FormSection {
  sectionTitle: string;
  fields: FormField[];
}

interface AdmissionFormProps {
  eyebrowLabel?: string;
  title?: string;
  subtitle?: string;
  sections?: FormSection[];
  submitLabel?: string;
  successMessage?: string;
  sendToEmail?: string;
  saveToFirebase?: boolean;
  fileUploadFields?: string[];
  termsText?: string;
}

const defaultSections: FormSection[] = [
  {
    sectionTitle: 'Personal Information',
    fields: [
      { label: 'Full Name', type: 'text', placeholder: 'Enter your full name', required: true },
      { label: 'Date of Birth', type: 'date', required: true },
      { label: 'Email', type: 'email', placeholder: 'your@email.com', required: true },
      { label: 'Phone', type: 'phone', placeholder: '+91 XXXXX XXXXX', required: true },
    ],
  },
  {
    sectionTitle: 'Academic Details',
    fields: [
      { label: 'Previous School', type: 'text', placeholder: 'Previous school name', required: true },
      { label: 'Percentage / Grade', type: 'text', placeholder: 'e.g. 85%', required: true },
      { label: 'Applying for Class', type: 'select', required: true, options: ['Class 9', 'Class 10', 'Class 11', 'Class 12'] },
    ],
  },
];

export function AdmissionForm({
  eyebrowLabel, title = 'Admission Application', subtitle,
  sections = defaultSections, submitLabel = 'Submit Application',
  successMessage = 'Your application has been submitted successfully! We will contact you shortly.',
  sendToEmail, saveToFirebase = true, fileUploadFields = [], termsText,
}: AdmissionFormProps) {
  const [values, setValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Record<string, File>>({});
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const getFieldName = (sectionTitle: string, fieldLabel: string) =>
    `${sectionTitle.toLowerCase().replace(/\s+/g, '_')}_${fieldLabel.toLowerCase().replace(/\s+/g, '_')}`;

  const isFileField = (label: string) => fileUploadFields.includes(label);

  // Count filled sections for progress
  const totalFields = sections.reduce((s, sec) => s + sec.fields.filter(f => f.required).length, 0);
  const filledFields = sections.reduce((s, sec) => s + sec.fields.filter(f => {
    if (!f.required) return false;
    const name = getFieldName(sec.sectionTitle, f.label);
    return values[name] && values[name] !== '';
  }).length, 0);
  const progress = totalFields > 0 ? Math.round((filledFields / totalFields) * 100) : 0;

  const validate = () => {
    const errs: Record<string, string> = {};
    sections.forEach(sec => {
      sec.fields.forEach(f => {
        const name = getFieldName(sec.sectionTitle, f.label);
        const val = values[name];
        if (f.required && !isFileField(f.label) && (!val || val === '')) errs[name] = `${f.label} is required`;
        if (f.required && isFileField(f.label) && !files[f.label]) errs[name] = `Please upload ${f.label}`;
      });
    });
    if (termsText && !termsAccepted) errs['terms'] = 'Please accept the terms';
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
          await addDoc(collection(firestore, 'admissionApplications'), {
            ...values, submittedAt: new Date().toISOString(),
          });
        }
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
          <h3 className="text-xl font-bold text-foreground">Application Submitted!</h3>
          <p className="text-muted-foreground">{successMessage}</p>
        </div>
      </div>
    </section>
  );

  return (
    <section className="py-16 px-6">
      <div className="container mx-auto max-w-3xl">
        {(eyebrowLabel || title || subtitle) && (
          <div className="text-center mb-8">
            {eyebrowLabel && <p className="text-accent-color uppercase tracking-widest text-sm font-bold mb-2">{eyebrowLabel}</p>}
            {title && <h2 className="text-4xl font-headline font-bold mb-3">{title}</h2>}
            {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
          </div>
        )}

        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
            <span>Form Progress</span>
            <span className="font-semibold text-primary">{progress}% complete</span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {sections.map((section, si) => (
            <div key={si} className="border border-border rounded-2xl p-6 bg-card">
              <h3 className="text-lg font-bold text-foreground mb-5 flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground text-sm flex items-center justify-center font-bold">{si + 1}</span>
                {section.sectionTitle}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {section.fields.map((f, fi) => {
                  const name = getFieldName(section.sectionTitle, f.label);
                  return (
                    <div key={fi} className={cn('flex flex-col gap-1', f.type === 'textarea' && 'md:col-span-2')}>
                      <label className="text-sm font-semibold text-foreground">
                        {f.label}{f.required && <span className="text-destructive ml-0.5">*</span>}
                      </label>
                      {isFileField(f.label) ? (
                        <div className="border-2 border-dashed border-border rounded-xl p-4 text-center hover:border-primary/50 transition cursor-pointer" onClick={() => document.getElementById(`file-${name}`)?.click()}>
                          <input id={`file-${name}`} type="file" className="hidden" onChange={e => { if (e.target.files?.[0]) setFiles(prev => ({ ...prev, [f.label]: e.target.files![0] })); }} />
                          <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-1" />
                          <p className="text-xs text-muted-foreground">{files[f.label] ? files[f.label].name : 'Click to upload'}</p>
                        </div>
                      ) : f.type === 'textarea' ? (
                        <textarea rows={3} placeholder={f.placeholder} value={values[name] || ''} onChange={e => setValues(v => ({ ...v, [name]: e.target.value }))}
                          className="w-full border border-border rounded-xl px-4 py-2.5 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
                      ) : f.type === 'select' ? (
                        <select value={values[name] || ''} onChange={e => setValues(v => ({ ...v, [name]: e.target.value }))}
                          className="w-full border border-border rounded-xl px-4 py-2.5 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30">
                          <option value="">Select...</option>
                          {f.options?.map((opt, oi) => <option key={oi} value={opt}>{opt}</option>)}
                        </select>
                      ) : (
                        <input type={f.type} placeholder={f.placeholder} value={values[name] || ''} onChange={e => setValues(v => ({ ...v, [name]: e.target.value }))}
                          className="w-full border border-border rounded-xl px-4 py-2.5 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
                      )}
                      {errors[name] && <p className="text-xs text-destructive">{errors[name]}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {termsText && (
            <div className="flex items-start gap-3 p-4 border border-border rounded-xl bg-muted/20">
              <input type="checkbox" id="terms" checked={termsAccepted} onChange={e => setTermsAccepted(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-border" />
              <label htmlFor="terms" className="text-sm text-muted-foreground cursor-pointer">{termsText}</label>
            </div>
          )}
          {errors['terms'] && <p className="text-xs text-destructive -mt-4">{errors['terms']}</p>}

          {status === 'error' && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-destructive/10 text-destructive text-sm">
              <XCircle className="w-4 h-4 flex-shrink-0" /> Something went wrong. Please try again.
            </div>
          )}

          <button type="submit" disabled={submitting} className="w-full flex items-center justify-center gap-2 py-3.5 px-6 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 transition disabled:opacity-60">
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ChevronRight className="w-4 h-4" />}
            {submitLabel}
          </button>
        </form>
      </div>
    </section>
  );
}

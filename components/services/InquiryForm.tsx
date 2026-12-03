'use client';

import React, { useRef, useState } from 'react';
import { FormField } from '@/components/ui/FormField';
import { Checkbox, CheckboxGroup, SelectField } from '@/components/ui/ChoiceFields';
import { readVisitSource } from '@/hooks/useVisitSource';
import { EMAIL_PATTERN } from '@/lib/forms/spam';
import {
  COMPANY_TYPES,
  INTERESTS,
  MESSAGE_MAX,
  MESSAGE_MIN,
  ROLES,
  TIMELINES,
  type InquiryField,
} from '@/lib/forms/inquiry-options';

type Values = Record<Exclude<InquiryField, 'interests'>, string> & { interests: string[]; updates: boolean; website: string };
type Errors = Partial<Record<InquiryField, string>>;

const EMPTY: Values = {
  name: '',
  email: '',
  company: '',
  role: '',
  companyType: '',
  interests: [],
  timeline: '',
  message: '',
  updates: false,
  website: '',
};

/** The same rules as lib/forms/inquiry-schema.ts, without shipping zod to the page. */
export function checkInquiry(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
  if (!EMAIL_PATTERN.test(v.email.trim())) e.email = 'Please enter a valid email address';
  if (!v.company.trim()) e.company = 'Company is required';
  if (!v.role) e.role = 'Choose your role';
  if (!v.companyType) e.companyType = 'Choose your company type';
  if (v.interests.length === 0) e.interests = 'Choose at least one';
  if (!v.timeline) e.timeline = 'Choose a timeline';
  const m = v.message.trim().length;
  if (m < MESSAGE_MIN) e.message = `Message must be at least ${MESSAGE_MIN} characters`;
  else if (m > MESSAGE_MAX) e.message = `Message must not exceed ${MESSAGE_MAX} characters`;
  return e;
}

/**
 * The /construction inquiry form: posts to /api/inquiry with where the visit came from
 * (hooks/useVisitSource.ts). On success it thanks the visitor and, when a booking link is set,
 * offers a call.
 */
export function InquiryForm({ bookingUrl }: { bookingUrl?: string }) {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [renderedAt] = useState(() => new Date().toISOString());
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failure, setFailure] = useState('');
  const thanks = useRef<HTMLDivElement>(null);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key as InquiryField]) setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const blur = (key: InquiryField) => () => {
    const error = checkInquiry(values)[key];
    setErrors((e) => ({ ...e, [key]: values[key].length > 0 ? error : e[key] }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = checkInquiry(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSending(true);
    setFailure('');
    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, timestamp: renderedAt, source: readVisitSource() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (data.field) setErrors({ [data.field]: data.error });
        throw new Error(data.error || 'Failed to send. Please try again later.');
      }
      setSent(true);
      setValues(EMPTY);
      requestAnimationFrame(() => thanks.current?.focus());
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'Failed to send. Please try again later.');
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div ref={thanks} tabIndex={-1} className="inquiry-thanks" role="status">
        <p>Thanks, I&apos;ll reply within one business day.</p>
        {bookingUrl && (
          <p className="services-actions">
            <a className="services-button" href={bookingUrl} target="_blank" rel="noopener noreferrer">
              Book a 20-minute call
            </a>
          </p>
        )}
      </div>
    );
  }

  return (
    <form className="inquiry-form" onSubmit={submit} noValidate>
      {/* Honeypot: hidden from people, filled by bots */}
      <div style={{ position: 'absolute', left: '-9999px', top: 0 }} aria-hidden="true">
        <label htmlFor="inquiry-website">Website (leave blank)</label>
        <input id="inquiry-website" type="text" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => set('website', e.target.value)} />
      </div>

      <div className="inquiry-pair">
        <FormField label="Name" value={values.name} onChange={(v) => set('name', v)} onBlur={blur('name')} error={errors.name} required disabled={sending} />
        <FormField label="Email" type="email" value={values.email} onChange={(v) => set('email', v)} onBlur={blur('email')} error={errors.email} required disabled={sending} />
      </div>
      <FormField label="Company" value={values.company} onChange={(v) => set('company', v)} onBlur={blur('company')} error={errors.company} required disabled={sending} autoComplete="organization" />
      <div className="inquiry-pair">
        <SelectField label="Your role" value={values.role} options={ROLES} onChange={(v) => set('role', v)} error={errors.role} required disabled={sending} />
        <SelectField label="Company type" value={values.companyType} options={COMPANY_TYPES} onChange={(v) => set('companyType', v)} error={errors.companyType} required disabled={sending} />
      </div>
      {/* copy-lint-ignore 7: a fieldset's legend, not a button */}
      <CheckboxGroup label="What are you interested in?" hint="Choose all that apply." values={values.interests} options={INTERESTS} onChange={(v) => set('interests', v)} error={errors.interests} required disabled={sending} />
      <SelectField label="Timeline" value={values.timeline} options={TIMELINES} onChange={(v) => set('timeline', v)} error={errors.timeline} required disabled={sending} />
      <FormField label="Message" type="textarea" value={values.message} onChange={(v) => set('message', v)} onBlur={blur('message')} error={errors.message} required rows={5} maxLength={MESSAGE_MAX} showCharCount disabled={sending} placeholder="Your projects, your team, what's slowing you down" />
      {/* copy-lint-ignore 7: a checkbox's label, not a button */}
      <Checkbox label="Email me about tutorials and releases" checked={values.updates} onChange={(v) => set('updates', v)} disabled={sending} />

      <p className="services-actions">
        <button type="submit" className="services-button" disabled={sending} aria-disabled={sending}>
          {sending ? 'Sending…' : 'Send'}
        </button>
      </p>
      {failure && (
        <p className="choice-error" role="alert">
          {failure}
        </p>
      )}
    </form>
  );
}

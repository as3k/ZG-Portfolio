/**
 * Consulting intake form island. Ports the old Next
 * `src/components/forms/ConsultingForm.js` (payload
 * `{ ...formData, type: 'consulting' }` → `POST /api/contact`).
 */
import { type ChangeEvent, type FormEvent, useState } from 'react';
import { trackContactFormSubmit } from '@/lib/rybbit';
import { Input, RadioGroup, Select, SubmitButton, Textarea } from './fields';

const EMPTY = {
  name: '',
  email: '',
  companyUrl: '',
  teamSize: '',
  stalling: '',
  offerInterest: '',
  timeline: '',
  website: '',
};

const TEAM_SIZES = [
  { value: 'solo', label: 'Solo' },
  { value: '2-5', label: '2–5' },
  { value: '6-15', label: '6–15' },
  { value: '16-50', label: '16–50' },
  { value: '50+', label: '50+' },
];

const OFFER_OPTIONS = [
  { value: 'diagnosis', label: 'The Diagnosis' },
  { value: 'rewire', label: 'The Rewire' },
  { value: 'embedded', label: 'Embedded' },
  { value: 'unsure', label: 'Not sure yet' },
];

const TIMELINES = [
  { value: 'asap', label: 'ASAP' },
  { value: '1-3mo', label: '1–3 months' },
  { value: 'exploring', label: 'Just exploring' },
];

export default function ConsultingForm() {
  const [formData, setFormData] = useState(EMPTY);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'success' | 'error' | null>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, type: 'consulting' }),
      });
      const result = await response.json();
      if (result.success) {
        setSubmitStatus('success');
        setFormData(EMPTY);
        trackContactFormSubmit('consulting', 'success');
      } else {
        setSubmitStatus('error');
        trackContactFormSubmit('consulting', 'error');
      }
    } catch {
      setSubmitStatus('error');
      trackContactFormSubmit('consulting', 'error', 'exception');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="flex flex-col gap-5 p-6 bg-zg-dark-0 rounded-md" onSubmit={handleSubmit}>
      <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" value={formData.website} onChange={handleChange} tabIndex={-1} autoComplete="off" />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Input label="Name" id="name" value={formData.name} onChange={handleChange} disabled={isSubmitting} autoComplete="name" maxLength={120} required />
        <Input label="Email" type="email" id="email" value={formData.email} onChange={handleChange} disabled={isSubmitting} autoComplete="email" maxLength={254} required />
      </div>
      <Input label="Company / product URL" type="url" id="companyUrl" value={formData.companyUrl} onChange={handleChange} disabled={isSubmitting} placeholder="https://" />
      <Select label="Team size" id="teamSize" value={formData.teamSize} onChange={handleChange} disabled={isSubmitting} options={TEAM_SIZES} />
      <Textarea label="What's stalling?" id="stalling" value={formData.stalling} onChange={handleChange} disabled={isSubmitting} placeholder="What's the thing you can't seem to ship?" maxLength={5000} required />
      <RadioGroup label="Which offer interests you?" id="offerInterest" value={formData.offerInterest} onChange={handleChange} disabled={isSubmitting} options={OFFER_OPTIONS} />
      <Select label="Timeline" id="timeline" value={formData.timeline} onChange={handleChange} disabled={isSubmitting} options={TIMELINES} />
      <div className="flex flex-col gap-3">
        <SubmitButton isSubmitting={isSubmitting}>Start the conversation</SubmitButton>
        {submitStatus === 'success' && (
          <div role="alert" className="p-3 bg-green-500/10 border border-green-500/30 rounded-md text-green-400 text-body-1 animate-in fade-in slide-in-from-top-2 duration-300">
            Got it. I'll be in touch within 24 hours on weekdays.
          </div>
        )}
        {submitStatus === 'error' && (
          <div role="alert" className="p-3 bg-red-500/10 border border-red-500/30 rounded-md text-red-400 text-body-1 animate-in fade-in slide-in-from-top-2 duration-300">
            Something went wrong. Please try again or email me directly at zack@zkg.io.
          </div>
        )}
        <span className="text-microcopy-1 text-gray-400">No spam. I'll only use this to follow up.</span>
      </div>
    </form>
  );
}

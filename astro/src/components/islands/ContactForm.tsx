/**
 * Contact form island. Ports the old Next `src/components/forms/ContactForm.js`
 * (payload `{ ...formData, type: 'general' }` → `POST /api/contact`).
 */
import { useState, type FormEvent } from 'react';
import { trackContactFormSubmit } from '@/lib/rybbit';
import { Input, SubmitButton, Textarea, type FieldChangeEvent } from './fields';

const EMPTY = { name: '', email: '', message: '', website: '' };

export default function ContactForm() {
  const [formData, setFormData] = useState(EMPTY);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'success' | 'error' | null>(null);

  const handleChange = (e: FieldChangeEvent) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const response = await fetch(`/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...formData, type: 'general' }),
      });

      const result = await response.json();

      if (result.success) {
        setSubmitStatus('success');
        setFormData(EMPTY);
        trackContactFormSubmit('general', 'success');
      } else {
        setSubmitStatus('error');
        trackContactFormSubmit('general', 'error');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      setSubmitStatus('error');
      trackContactFormSubmit('general', 'error', 'exception');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="flex flex-col gap-4 p-6 bg-zg-dark-0 rounded-md" onSubmit={handleSubmit}>
      <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" value={formData.website} onChange={handleChange} tabIndex={-1} autoComplete="off" />
      </div>
      <Input label="Name" type="text" id="name" value={formData.name} onChange={handleChange} disabled={isSubmitting} autoComplete="name" maxLength={120} required />
      <Input label="Email" type="email" id="email" value={formData.email} onChange={handleChange} disabled={isSubmitting} autoComplete="email" maxLength={254} required />
      <Textarea label="Message" id="message" value={formData.message} onChange={handleChange} disabled={isSubmitting} maxLength={5000} required />
      <div className="button-wrapper flex flex-col gap-3">
        <SubmitButton isSubmitting={isSubmitting}>Send it!</SubmitButton>

        {submitStatus === 'success' && (
          <div role="alert" className="p-3 bg-green-500/10 border border-green-500/30 rounded-md text-green-400 text-body-1 animate-in fade-in slide-in-from-top-2 duration-300">
            Message sent successfully! I'll get back to you soon.
          </div>
        )}

        {submitStatus === 'error' && (
          <div role="alert" className="p-3 bg-red-500/10 border border-red-500/30 rounded-md text-red-400 text-body-1 animate-in fade-in slide-in-from-top-2 duration-300">
            Something went wrong. Please try again or email me directly.
          </div>
        )}

        <span className="text-microcopy-1 text-gray-400">
          I'll only use your info to get in touch. No spam, ever, I promise!
        </span>
      </div>
    </form>
  );
}

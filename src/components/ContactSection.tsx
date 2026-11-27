import { useState } from 'react';
import { Check, Copy, Mail, MessageCircle, Phone } from 'lucide-react';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  DISPLAY_PHONE,
  validateContactForm,
  type ContactFormValues,
  type ContactValidationErrors,
} from '../utils/paintingUtils';

const PROJECT_TYPES = [
  'Full Interior Painting',
  'Accent Wall & Specialty Texture',
  'Trim, Doors & Baseboards',
  'Color Consultation & Prep',
];

export function ContactSection() {
  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    projectType: PROJECT_TYPES[0],
    message: '',
  });
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [statusMessage, setStatusMessage] = useState<{
    channel: 'whatsapp' | 'email';
    whatsappUrl: string;
    mailtoUrl: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleFieldChange = (field: keyof ContactFormValues, nextValue: string) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleDispatch = (channel: 'whatsapp' | 'email') => {
    const nextErrors = validateContactForm(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatusMessage(null);
      return;
    }

    const whatsappUrl = buildWhatsAppUrl(values);
    const mailtoUrl = buildMailtoUrl(values);
    setErrors({});
    setStatusMessage({ channel, whatsappUrl, mailtoUrl });

    // Trigger direct link navigation in browser without popup blocker issues
    const link = document.createElement('a');
    link.href = channel === 'whatsapp' ? whatsappUrl : mailtoUrl;
    if (channel === 'whatsapp') {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopySummary = async () => {
    const summaryText = `Color Theory Painting Co. Estimate Request\nName: ${values.name}\nEmail: ${values.email}\nService: ${values.projectType}\nMessage: ${values.message}`;
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="contact" className="py-16 lg:py-24 bg-[#071734] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left column: Direct contact info (strictly phone/WhatsApp only — no invented address or map) */}
          <div data-aos="fade-up" className="lg:col-span-5 space-y-6">
            <p className="text-xs font-semibold text-[#1D9BF0]">Request Your Estimate</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              Ready to transform your rooms?
            </h2>
            <p className="text-base text-slate-300 leading-relaxed">
              Share your project scope, room count, or color ideas below. Send your inquiry
              directly via WhatsApp for the fastest response or draft an email from your device.
            </p>

            <div className="pt-4 border-t border-white/15 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-[#0B3D91] border border-[#1D9BF0]/40 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-[#1D9BF0]" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Direct Phone &amp; WhatsApp</p>
                  <a
                    href="tel:+15618272483"
                    className="font-mono text-base font-semibold text-white hover:text-[#1D9BF0] transition-colors tabular-nums"
                  >
                    {DISPLAY_PHONE}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-[#0B3D91] border border-[#1D9BF0]/40 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4 text-[#1D9BF0]" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Quick WhatsApp Chat</p>
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-[#1D9BF0] hover:underline"
                  >
                    Message Color Theory Painting Co.
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Validated static contact form */}
          <div
            data-aos="fade-up"
            data-aos-delay="100"
            className="lg:col-span-7 bg-white text-slate-900 rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleDispatch('whatsapp');
              }}
              noValidate
              className="space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-semibold text-slate-800 mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={values.name}
                    onChange={(e) => handleFieldChange('name', e.target.value)}
                    placeholder="e.g. Jordan Taylor"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-slate-900 bg-white transition-colors ${
                      errors.name
                        ? 'border-red-600 focus:border-red-600'
                        : 'border-slate-300 focus:border-[#0B3D91]'
                    }`}
                  />
                  {errors.name && (
                    <p id="contact-name-error" className="text-xs font-medium text-red-600 mt-1.5">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-semibold text-slate-800 mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={values.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-slate-900 bg-white transition-colors ${
                      errors.email
                        ? 'border-red-600 focus:border-red-600'
                        : 'border-slate-300 focus:border-[#0B3D91]'
                    }`}
                  />
                  {errors.email && (
                    <p id="contact-email-error" className="text-xs font-medium text-red-600 mt-1.5">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-project-type"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Service Needed
                </label>
                <select
                  id="contact-project-type"
                  name="projectType"
                  value={values.projectType}
                  onChange={(e) => handleFieldChange('projectType', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:border-[#0B3D91]"
                >
                  {PROJECT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Project Details
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  value={values.message}
                  onChange={(e) => handleFieldChange('message', e.target.value)}
                  placeholder="Tell us about the rooms, wall condition, preferred colors, or target timeline..."
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-slate-900 bg-white transition-colors ${
                    errors.message
                      ? 'border-red-600 focus:border-red-600'
                      : 'border-slate-300 focus:border-[#0B3D91]'
                  }`}
                />
                {errors.message && (
                  <p id="contact-message-error" className="text-xs font-medium text-red-600 mt-1.5">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0B3D91] hover:bg-[#093278] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-[#1D9BF0]" aria-hidden="true" />
                  Send via WhatsApp
                </button>

                <button
                  type="button"
                  onClick={() => handleDispatch('email')}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B3D91] bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  Send via Email
                </button>
              </div>

              {statusMessage && (
                <div
                  role="status"
                  data-testid="contact-confirmation"
                  className="p-4 rounded-xl bg-slate-50 border border-[#1D9BF0]/40 text-sm text-slate-800 space-y-2"
                >
                  <div className="flex items-center gap-2 font-semibold text-[#0B3D91]">
                    <Check className="w-4 h-4 text-[#1D9BF0]" aria-hidden="true" />
                    <span>
                      {statusMessage.channel === 'whatsapp'
                        ? 'Your WhatsApp estimate message is ready.'
                        : 'Your email draft is ready.'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    If your messaging or mail app did not open automatically, use the direct link
                    below or copy your inquiry summary.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-semibold">
                    <a
                      href={statusMessage.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0B3D91] underline underline-offset-4 hover:text-[#1D9BF0]"
                    >
                      Open WhatsApp Link
                    </a>
                    <a
                      href={statusMessage.mailtoUrl}
                      className="text-[#0B3D91] underline underline-offset-4 hover:text-[#1D9BF0]"
                    >
                      Open Email Client
                    </a>
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="inline-flex items-center gap-1 text-slate-700 hover:text-[#0B3D91] cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      {copied ? 'Copied Summary' : 'Copy Summary'}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2, Compass, FolderKanban, RotateCcw } from 'lucide-react';
import {
  DEFAULT_PHONE_COUNTRY,
  PHONE_COUNTRIES,
} from '@/lib/contact/phone';
import {
  CONTACT_DESCRIPTION_MAX,
  CONTACT_DESCRIPTION_MIN,
  contactBudgetOptions,
  contactInquirySchema,
  contactServiceOptions,
  contactTimelineOptions,
  getServiceLabel,
  resolvePreselectedService,
  type ContactBudgetValue,
  type ContactServiceValue,
  type ContactTimelineValue,
} from '@/lib/contact/schema';
import { publicEnv } from '@/lib/env';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        },
      ) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

interface FieldErrors {
  name?: string;
  email?: string;
  phone?: string;
  service?: string;
  description?: string;
  budget?: string;
  timeline?: string;
}

interface SubmissionSuccess {
  referenceId: string;
  firstName: string;
  service: ContactServiceValue;
}

function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `inq-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function ContactForm() {
  const searchParams = useSearchParams();
  const queryService = searchParams.get('service');
  const utmSource = searchParams.get('utm_source') ?? undefined;
  const utmMedium = searchParams.get('utm_medium') ?? undefined;
  const utmCampaign = searchParams.get('utm_campaign') ?? undefined;

  const phoneCountryId = useId();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneCountry, setPhoneCountry] = useState<string>(DEFAULT_PHONE_COUNTRY);
  const [phone, setPhone] = useState('');
  const [service, setService] = useState<ContactServiceValue>(() =>
    resolvePreselectedService(queryService),
  );
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState<ContactBudgetValue>('not-decided');
  const [timeline, setTimeline] = useState<ContactTimelineValue>('not-decided');
  const [website, setWebsite] = useState(''); // Honeypot
  const [turnstileToken, setTurnstileToken] = useState<string>('');
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() =>
    createIdempotencyKey(),
  );

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmissionSuccess | null>(null);

  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | undefined>(undefined);
  const errorAlertRef = useRef<HTMLDivElement | null>(null);
  const turnstileSiteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
    publicEnv.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (queryService) {
      setService(resolvePreselectedService(queryService));
    }
  }, [queryService]);

  useEffect(() => {
    if (!turnstileSiteKey || !turnstileRef.current) return;

    const renderWidget = () => {
      if (window.turnstile && turnstileRef.current && !widgetIdRef.current) {
        widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
          sitekey: turnstileSiteKey,
          callback: (token) => setTurnstileToken(token),
          'expired-callback': () => setTurnstileToken(''),
          'error-callback': () => setTurnstileToken(''),
        });
      }
    };

    if (window.turnstile) {
      renderWidget();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.onload = renderWidget;
    document.head.appendChild(script);
  }, [turnstileSiteKey]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setFormError(null);
    setFieldErrors({});

    const payload = {
      name,
      email,
      phone,
      phoneCountry,
      service,
      description,
      budget,
      timeline,
      website,
      idempotencyKey,
      source: 'website_contact',
      sourcePage: '/contact',
      ...(utmSource ? { utmSource } : {}),
      ...(utmMedium ? { utmMedium } : {}),
      ...(utmCampaign ? { utmCampaign } : {}),
      ...(turnstileToken ? { turnstileToken } : {}),
    };

    const parsed = contactInquirySchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      setFormError('Please review the highlighted fields before submitting.');
      requestAnimationFrame(() => errorAlertRef.current?.focus());
      return;
    }

    if (turnstileSiteKey && !turnstileToken) {
      setFormError('Please complete the verification check before submitting.');
      requestAnimationFrame(() => errorAlertRef.current?.focus());
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const body = (await response.json().catch(() => null)) as
        | {
            ok: true;
            data: {
              submitted: boolean;
              referenceId: string;
              service: ContactServiceValue;
            };
          }
        | {
            ok: false;
            error: {
              code: string;
              message: string;
              fieldErrors?: Record<string, string[]>;
            };
          }
        | null;

      if (!response.ok || !body || !body.ok) {
        if (body && !body.ok && body.error.fieldErrors) {
          const serverFieldErrors: FieldErrors = {};
          for (const [key, messages] of Object.entries(body.error.fieldErrors)) {
            if (messages[0]) {
              serverFieldErrors[key as keyof FieldErrors] = messages[0];
            }
          }
          setFieldErrors(serverFieldErrors);
        }
        setFormError(
          body && !body.ok
            ? body.error.message
            : 'Unable to submit your inquiry right now. Please try again.',
        );
        if (window.turnstile && widgetIdRef.current) {
          window.turnstile.reset(widgetIdRef.current);
          setTurnstileToken('');
        }
        requestAnimationFrame(() => errorAlertRef.current?.focus());
        return;
      }

      const firstName = parsed.data.name.split(/\s+/)[0] || parsed.data.name;
      setSubmitted({
        referenceId: body.data.referenceId,
        firstName,
        service: body.data.service,
      });
    } catch {
      setFormError(
        'Network error while submitting your inquiry. Your message has been preserved—please try again.',
      );
      requestAnimationFrame(() => errorAlertRef.current?.focus());
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-[var(--radius-lg)] border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] p-6 sm:p-8"
      >
        <div className="flex items-start gap-3.5">
          <CheckCircle2
            className="mt-0.5 h-6 w-6 shrink-0 text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <h2 className="text-heading-sm text-[var(--color-charcoal)]">
              Thank you, {submitted.firstName}!
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-charcoal)]">
              Your inquiry regarding{' '}
              <strong>{getServiceLabel(submitted.service)}</strong> has been
              received successfully. I&apos;ll review your requirements and get
              back to you soon.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-success-border)] bg-white px-3 py-1.5 text-xs text-[var(--color-charcoal)]">
              <span className="text-[var(--color-slate)]">Reference ID:</span>
              <span className="font-mono font-semibold text-[var(--color-primary)]">
                {submitted.referenceId}
              </span>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSubmitted(null);
                  setName('');
                  setEmail('');
                  setPhone('');
                  setPhoneCountry(DEFAULT_PHONE_COUNTRY);
                  setDescription('');
                  setBudget('not-decided');
                  setTimeline('not-decided');
                  setFieldErrors({});
                  setFormError(null);
                  setIdempotencyKey(createIdempotencyKey());
                  if (window.turnstile && widgetIdRef.current) {
                    window.turnstile.reset(widgetIdRef.current);
                    setTurnstileToken('');
                  }
                }}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--color-primary)] bg-white px-4 text-xs font-medium text-[var(--color-primary)] hover:bg-[var(--color-primary-light)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Submit Another Inquiry</span>
              </button>

              <Link
                href="/services"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white px-4 text-xs font-medium text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
              >
                <Compass className="h-3.5 w-3.5 text-[var(--color-slate)]" aria-hidden="true" />
                <span>Explore Services</span>
              </Link>

              <Link
                href="/work"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white px-4 text-xs font-medium text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
              >
                <FolderKanban className="h-3.5 w-3.5 text-[var(--color-slate)]" aria-hidden="true" />
                <span>View My Work</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8"
    >
      {formError && (
        <div
          ref={errorAlertRef}
          tabIndex={-1}
          role="alert"
          aria-live="polite"
          className="rounded-[var(--radius-xs)] border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-4 py-3 text-sm text-[var(--color-danger)] focus:outline-none"
        >
          {formError}
        </div>
      )}

      {/* Honeypot field — visually hidden from real users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {/* Row 1: Full Name* | Email Address* */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormField
          id="contact-name"
          label="Full Name"
          required
          error={fieldErrors.name}
        >
          <Input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            maxLength={100}
            value={name}
            hasError={Boolean(fieldErrors.name)}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </FormField>

        <FormField
          id="contact-email"
          label="Email Address"
          required
          error={fieldErrors.email}
        >
          <Input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            maxLength={254}
            value={email}
            hasError={Boolean(fieldErrors.email)}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </FormField>
      </div>

      {/* Row 2: Phone Number (Optional) | Service Required* */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormField
          id="contact-phone"
          label="Phone Number (Optional)"
          error={fieldErrors.phone}
          helperText="Optional. Include if you prefer a phone call."
        >
          <div className="flex gap-2">
            <div className="w-[128px] shrink-0">
              <label htmlFor={phoneCountryId} className="sr-only">
                Country calling code
              </label>
              <select
                id={phoneCountryId}
                name="phoneCountry"
                aria-label="Country calling code"
                value={phoneCountry}
                onChange={(e) => setPhoneCountry(e.target.value)}
                className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-2.5 text-sm text-[var(--color-charcoal)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
              >
                {PHONE_COUNTRIES.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.code === 'INTL'
                      ? 'Other (+)'
                      : `${country.code} (${country.dialCode})`}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-0 flex-1">
              <Input
                id="contact-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="98765 43210"
                maxLength={32}
                value={phone}
                hasError={Boolean(fieldErrors.phone)}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>
        </FormField>

        <FormField
          id="contact-service"
          label="Service Required"
          required
          error={fieldErrors.service}
        >
          <Select
            id="contact-service"
            name="service"
            options={contactServiceOptions}
            value={service}
            hasError={Boolean(fieldErrors.service)}
            onChange={(e) => setService(e.target.value as ContactServiceValue)}
            required
          />
        </FormField>
      </div>

      {/* Row 3: Project Description* — Full width */}
      <FormField
        id="contact-description"
        label="Project Description"
        required
        error={fieldErrors.description}
        helperText={`Describe what you want to build, the problem it solves, key features, and any existing systems (${description.trim().length}/${CONTACT_DESCRIPTION_MAX} characters, min ${CONTACT_DESCRIPTION_MIN}).`}
      >
        <Textarea
          id="contact-description"
          name="description"
          rows={5}
          maxLength={CONTACT_DESCRIPTION_MAX}
          placeholder="Tell us what you are building, what problem it addresses, and any existing tools or integrations involved..."
          value={description}
          hasError={Boolean(fieldErrors.description)}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </FormField>

      {/* Row 4: Budget Range (Optional) | Expected Timeline (Optional) */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormField
          id="contact-budget"
          label="Budget Range (Optional)"
          error={fieldErrors.budget}
        >
          <Select
            id="contact-budget"
            name="budget"
            options={contactBudgetOptions}
            value={budget}
            hasError={Boolean(fieldErrors.budget)}
            onChange={(e) => setBudget(e.target.value as ContactBudgetValue)}
          />
        </FormField>

        <FormField
          id="contact-timeline"
          label="Expected Timeline (Optional)"
          error={fieldErrors.timeline}
        >
          <Select
            id="contact-timeline"
            name="timeline"
            options={contactTimelineOptions}
            value={timeline}
            hasError={Boolean(fieldErrors.timeline)}
            onChange={(e) =>
              setTimeline(e.target.value as ContactTimelineValue)
            }
          />
        </FormField>
      </div>

      {turnstileSiteKey && (
        <div className="pt-1">
          <div ref={turnstileRef} />
        </div>
      )}

      {/* Row 5: Privacy information | Submit Inquiry */}
      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[var(--color-slate)]">
          We store only the details needed to review and respond to your
          inquiry. See our{' '}
          <Link
            href="/privacy-policy"
            className="font-medium text-[var(--color-primary)] underline-offset-2 hover:underline"
          >
            Privacy Policy
          </Link>
          .
        </p>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isSubmitting}
          disabled={isSubmitting}
          className="w-full sm:w-auto"
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Inquiry'}
        </Button>
      </div>
    </form>
  );
}

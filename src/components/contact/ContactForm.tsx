'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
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
  service?: string;
  description?: string;
  budget?: string;
  timeline?: string;
}

export function ContactForm() {
  const searchParams = useSearchParams();
  const queryService = searchParams.get('service');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState<ContactServiceValue>(() =>
    resolvePreselectedService(queryService),
  );
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState<ContactBudgetValue>('not-decided');
  const [timeline, setTimeline] = useState<ContactTimelineValue>('not-decided');
  const [website, setWebsite] = useState(''); // Honeypot
  const [turnstileToken, setTurnstileToken] = useState<string>('');

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedService, setSubmittedService] =
    useState<ContactServiceValue | null>(null);

  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | undefined>(undefined);
  const turnstileSiteKey = publicEnv.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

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
      service,
      description,
      budget,
      timeline,
      website,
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
      return;
    }

    if (turnstileSiteKey && !turnstileToken) {
      setFormError('Please complete the verification check before submitting.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });

      const body = (await response.json().catch(() => null)) as
        | {
            ok: true;
            data: { submitted: boolean; service: ContactServiceValue };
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
        return;
      }

      setSubmittedService(body.data.service);
    } catch {
      setFormError(
        'Network error while submitting your inquiry. Your message has been preserved—please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedService) {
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
          <div>
            <h2 className="text-heading-sm text-[var(--color-charcoal)]">
              Inquiry received
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-charcoal)]">
              Thank you, {name.trim()}. Your project inquiry regarding{' '}
              <strong>{getServiceLabel(submittedService)}</strong> has been
              delivered to the ARRRY team.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmittedService(null);
                setName('');
                setEmail('');
                setDescription('');
                setBudget('not-decided');
                setTimeline('not-decided');
                setFieldErrors({});
                setFormError(null);
              }}
              className="mt-5 inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--color-primary)] bg-white px-4 text-xs font-medium text-[var(--color-primary)] cursor-pointer hover:bg-[var(--color-primary-light)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Send Another Inquiry</span>
            </button>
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
          role="alert"
          aria-live="polite"
          className="rounded-[var(--radius-xs)] border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-4 py-3 text-sm text-[var(--color-danger)]"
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
            maxLength={160}
            value={email}
            hasError={Boolean(fieldErrors.email)}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </FormField>
      </div>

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

      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[var(--color-slate)]">
          We only collect details needed to review your inquiry. See our{' '}
          <a
            href="/privacy-policy"
            className="font-medium text-[var(--color-primary)] underline-offset-2 hover:underline"
          >
            Privacy Policy
          </a>
          .
        </p>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isSubmitting}
          disabled={isSubmitting}
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Inquiry'}
        </Button>
      </div>
    </form>
  );
}

import {
  getBudgetLabel,
  getServiceLabel,
  getTimelineLabel,
  type ValidatedContactInquiry,
} from '@/lib/contact/schema';
import { getServerEnv } from '@/lib/env';
import { AppError, ConfigurationError } from '@/lib/errors';

export interface EmailMessage {
  replyTo: string;
  subject: string;
  text: string;
  html?: string;
}

export interface EmailDeliveryResult {
  delivered: boolean;
  provider: 'resend' | 'unconfigured';
  messageId?: string;
}

export interface EmailProvider {
  isConfigured(): boolean;
  send(message: EmailMessage): Promise<EmailDeliveryResult>;
}

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(input: string): string {
  return input.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] ?? char);
}

export function buildInquiryEmailMessage(
  inquiry: ValidatedContactInquiry,
): EmailMessage {
  const serviceLabel = getServiceLabel(inquiry.service);
  const budgetLabel = getBudgetLabel(inquiry.budget);
  const timelineLabel = getTimelineLabel(inquiry.timeline);

  const subject = `[ARRRY Inquiry] ${serviceLabel} — ${inquiry.name}`;
  const text = [
    'New Project Inquiry via ARRRY Website',
    '-------------------------------------',
    `Name: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    `Service: ${serviceLabel}`,
    `Budget: ${budgetLabel}`,
    `Timeline: ${timelineLabel}`,
    '',
    'Project Description:',
    inquiry.description,
  ].join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif; color: #2C313B; line-height: 1.5;">
      <h2 style="margin: 0 0 12px; color: #1C222B;">New Project Inquiry</h2>
      <table style="border-collapse: collapse; width: 100%; max-width: 600px; margin-bottom: 16px;">
        <tr><td style="padding: 6px 0; color: #5E6873; width: 120px;">Name</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(inquiry.name)}</td></tr>
        <tr><td style="padding: 6px 0; color: #5E6873;">Email</td><td style="padding: 6px 0;">${escapeHtml(inquiry.email)}</td></tr>
        <tr><td style="padding: 6px 0; color: #5E6873;">Service</td><td style="padding: 6px 0;">${escapeHtml(serviceLabel)}</td></tr>
        <tr><td style="padding: 6px 0; color: #5E6873;">Budget</td><td style="padding: 6px 0;">${escapeHtml(budgetLabel)}</td></tr>
        <tr><td style="padding: 6px 0; color: #5E6873;">Timeline</td><td style="padding: 6px 0;">${escapeHtml(timelineLabel)}</td></tr>
      </table>
      <div style="padding: 12px 14px; background: #F5F7F7; border: 1px solid #E5E9E8; border-radius: 6px;">
        <p style="margin: 0 0 6px; font-size: 12px; color: #5E6873; text-transform: uppercase;">Project Description</p>
        <p style="margin: 0; white-space: pre-wrap;">${escapeHtml(inquiry.description)}</p>
      </div>
    </div>
  `.trim();

  return {
    replyTo: inquiry.email,
    subject,
    text,
    html,
  };
}

export function createEmailProvider(
  fetchImpl: typeof fetch = fetch,
): EmailProvider {
  const env = getServerEnv();
  const apiKey = env.RESEND_API_KEY;
  const recipient = env.CONTACT_RECIPIENT_EMAIL;
  const configured = Boolean(apiKey && recipient);
  const fromAddress =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    'ARRRY Website <onboarding@resend.dev>';

  return {
    isConfigured: () => configured,
    async send(message: EmailMessage): Promise<EmailDeliveryResult> {
      if (!configured || !apiKey || !recipient) {
        throw new ConfigurationError(
          'RESEND_API_KEY and CONTACT_RECIPIENT_EMAIL must be configured before sending email.',
        );
      }

      let response: Response;
      try {
        response = await fetchImpl('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromAddress,
            to: [recipient],
            reply_to: message.replyTo,
            subject: message.subject,
            text: message.text,
            ...(message.html ? { html: message.html } : {}),
          }),
          signal: AbortSignal.timeout(8000),
        });
      } catch {
        throw new AppError(
          'INTERNAL_ERROR',
          'Unable to reach the inquiry delivery service. Please try again shortly.',
          502,
          'Resend API network/timeout error',
        );
      }

      if (!response.ok) {
        throw new AppError(
          'INTERNAL_ERROR',
          'We could not deliver your inquiry right now. Please try again shortly.',
          502,
          `Resend API returned status ${response.status}`,
        );
      }

      const data = (await response.json().catch(() => ({}))) as { id?: string };
      return {
        delivered: true,
        provider: 'resend',
        messageId: data.id,
      };
    },
  };
}

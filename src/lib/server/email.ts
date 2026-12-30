import {
  getBudgetLabel,
  getServiceLabel,
  getTimelineLabel,
  type ValidatedContactInquiry,
} from '@/lib/contact/schema';
import { toSafeTelUri } from '@/lib/contact/phone';
import { getPublicEnv, getServerEnv } from '@/lib/env';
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

export interface ContactEmailSenderConfig {
  apiKey: string;
  ownerEmail: string;
  fromEmail: string;
  fromName: string;
  replyToEmail: string;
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

export function stripHeaderInjection(input: string): string {
  return input.replace(/[\r\n\0]+/g, ' ').trim();
}

export function formatIstTimestamp(date: Date = new Date()): string {
  const formatted = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(date);
  return `${formatted} IST`;
}

export function getContactEmailConfig(
  source: Record<string, string | undefined> = process.env,
): ContactEmailSenderConfig | null {
  const env = getServerEnv(source);
  const apiKey = env.RESEND_API_KEY;
  const ownerEmail = env.CONTACT_OWNER_EMAIL ?? env.CONTACT_RECIPIENT_EMAIL;
  if (!apiKey || !ownerEmail) {
    return null;
  }

  const fromEmail = env.CONTACT_FROM_EMAIL ?? 'contact@arrry.in';
  const fromName = stripHeaderInjection(env.CONTACT_FROM_NAME ?? 'ARRRY');
  const replyToEmail = env.CONTACT_REPLY_TO_EMAIL ?? fromEmail;

  return {
    apiKey,
    ownerEmail,
    fromEmail,
    fromName,
    replyToEmail,
  };
}

export function formatFromHeader(fromName: string, fromEmail: string): string {
  return `${stripHeaderInjection(fromName)} <${stripHeaderInjection(fromEmail)}>`;
}

export interface OwnerNotificationParams {
  inquiry: ValidatedContactInquiry;
  referenceId: string;
  queryId: string;
  receivedAt?: Date;
  siteUrl?: string;
}

export function buildOwnerNotificationEmail(
  params: OwnerNotificationParams,
): EmailMessage {
  const { inquiry, referenceId, queryId } = params;
  const receivedAt = params.receivedAt ?? new Date();
  const baseUrl = (params.siteUrl ?? getPublicEnv().NEXT_PUBLIC_SITE_URL).replace(
    /\/+$/,
    '',
  );

  const serviceLabel = getServiceLabel(inquiry.service);
  const budgetLabel = getBudgetLabel(inquiry.budget);
  const timelineLabel = getTimelineLabel(inquiry.timeline);
  const istTime = formatIstTimestamp(receivedAt);
  const telUri = toSafeTelUri(inquiry.phoneE164);

  const viewUrl = `${baseUrl}/admin/queries/${queryId}`;
  const replyUrl = `${baseUrl}/admin/queries/${queryId}?compose=reply`;

  const subject = stripHeaderInjection(
    `New Project Inquiry — ${serviceLabel} | ${inquiry.name} | ${referenceId}`,
  );

  const textLines = [
    'ARRRY — New Project Inquiry',
    'You have received a new inquiry through arrry.in.',
    '',
    `Reference ID: ${referenceId}`,
    `Received: ${istTime}`,
    '',
    'CLIENT DETAILS',
    `Full Name: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    `Phone: ${inquiry.phoneE164 ?? 'Not provided'}`,
    `Service Required: ${serviceLabel}`,
    `Budget: ${budgetLabel}`,
    `Expected Timeline: ${timelineLabel}`,
    '',
    'PROJECT DESCRIPTION',
    inquiry.description,
    '',
    `View Inquiry: ${viewUrl}`,
    `Reply from Dashboard: ${replyUrl}`,
  ];
  if (telUri) {
    textLines.push(`Call Client: ${telUri}`);
  }

  const callButtonHtml = telUri
    ? `<a href="${escapeHtml(telUri)}" style="display:inline-block;padding:10px 16px;border-radius:6px;border:1px solid #E5E9E8;background:#FFFFFF;color:#1C222B;font-size:13px;font-weight:600;text-decoration:none;">Call Client</a>`
    : '';

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="margin:0;padding:24px 16px;background:#F5F7F7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#2C313B;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E9E8;border-radius:10px;overflow:hidden;">
    <tr>
      <td style="padding:24px 28px;border-bottom:1px solid #E5E9E8;background:#1C222B;color:#FFFFFF;">
        <div style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#34D399;font-weight:700;">ARRRY</div>
        <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;font-weight:700;color:#FFFFFF;">New Project Inquiry</h1>
        <p style="margin:6px 0 0;font-size:13px;color:#CBD5E1;">You have received a new inquiry through arrry.in.</p>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 28px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:20px;background:#F5F7F7;border:1px solid #E5E9E8;border-radius:8px;">
          <tr>
            <td style="padding:12px 16px;width:50%;">
              <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#656F7A;">Reference ID</div>
              <div style="margin-top:4px;font-family:'JetBrains Mono',monospace;font-size:14px;font-weight:700;color:#007862;">${escapeHtml(referenceId)}</div>
            </td>
            <td style="padding:12px 16px;width:50%;">
              <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#656F7A;">Received</div>
              <div style="margin-top:4px;font-size:13px;font-weight:600;color:#1C222B;">${escapeHtml(istTime)}</div>
            </td>
          </tr>
        </table>

        <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#5E6873;margin-bottom:10px;">Client Details</div>
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;margin-bottom:22px;font-size:14px;">
          <tr><td style="padding:8px 0;border-bottom:1px solid #E5E9E8;color:#5E6873;width:140px;">Full Name</td><td style="padding:8px 0;border-bottom:1px solid #E5E9E8;font-weight:600;color:#1C222B;">${escapeHtml(inquiry.name)}</td></tr>
          <tr><td style="padding:8px 0;border-bottom:1px solid #E5E9E8;color:#5E6873;">Email</td><td style="padding:8px 0;border-bottom:1px solid #E5E9E8;color:#1C222B;">${escapeHtml(inquiry.email)}</td></tr>
          <tr><td style="padding:8px 0;border-bottom:1px solid #E5E9E8;color:#5E6873;">Phone</td><td style="padding:8px 0;border-bottom:1px solid #E5E9E8;color:#1C222B;">${escapeHtml(inquiry.phoneE164 ?? 'Not provided')}</td></tr>
          <tr><td style="padding:8px 0;border-bottom:1px solid #E5E9E8;color:#5E6873;">Service Required</td><td style="padding:8px 0;border-bottom:1px solid #E5E9E8;font-weight:600;color:#1C222B;">${escapeHtml(serviceLabel)}</td></tr>
          <tr><td style="padding:8px 0;border-bottom:1px solid #E5E9E8;color:#5E6873;">Budget</td><td style="padding:8px 0;border-bottom:1px solid #E5E9E8;color:#1C222B;">${escapeHtml(budgetLabel)}</td></tr>
          <tr><td style="padding:8px 0;border-bottom:1px solid #E5E9E8;color:#5E6873;">Expected Timeline</td><td style="padding:8px 0;border-bottom:1px solid #E5E9E8;color:#1C222B;">${escapeHtml(timelineLabel)}</td></tr>
        </table>

        <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#5E6873;margin-bottom:8px;">Project Description</div>
        <div style="padding:14px 16px;background:#F5F7F7;border:1px solid #E5E9E8;border-radius:8px;font-size:14px;line-height:1.6;color:#1C222B;white-space:pre-wrap;">${escapeHtml(inquiry.description)}</div>

        <div style="margin-top:24px;">
          <a href="${escapeHtml(viewUrl)}" style="display:inline-block;padding:10px 18px;border-radius:6px;background:#007862;color:#FFFFFF;font-size:13px;font-weight:600;text-decoration:none;margin-right:8px;">View Inquiry</a>
          <a href="${escapeHtml(replyUrl)}" style="display:inline-block;padding:10px 16px;border-radius:6px;border:1px solid #007862;background:#FFFFFF;color:#007862;font-size:13px;font-weight:600;text-decoration:none;margin-right:8px;">Reply from Dashboard</a>
          ${callButtonHtml}
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding:16px 28px;border-top:1px solid #E5E9E8;background:#F5F7F7;font-size:12px;color:#656F7A;">
        ARRRY · Project Inquiry Management
      </td>
    </tr>
  </table>
</body>
</html>`.trim();

  return {
    replyTo: inquiry.email,
    subject,
    text: textLines.join('\n'),
    html,
  };
}

/**
 * Legacy helper preserved for backwards compatibility in tests.
 */
export function buildInquiryEmailMessage(
  inquiry: ValidatedContactInquiry,
): EmailMessage {
  return buildOwnerNotificationEmail({
    inquiry,
    referenceId: 'ARQ-PREVIEW-000001',
    queryId: '00000000-0000-0000-0000-000000000000',
  });
}

/**
 * Strict allowlist sanitizer for owner-composed reply HTML.
 * Converts plain text paragraphs/line breaks or safe inline formatting into
 * sanitized HTML without scripts, event handlers, or unsafe URLs.
 */
export function sanitizeReplyTextToHtml(bodyText: string): string {
  const paragraphs = bodyText
    .replace(/\r\n/g, '\n')
    .trim()
    .split(/\n{2,}/);

  return paragraphs
    .map((para) => {
      const escaped = escapeHtml(para)
        // Allow simple markdown-like bold **text** and italic *text*
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>')
        // Convert safe https:// or http:// URLs into clickable links
        .replace(
          /(https?:\/\/[^\s<>"']+)/g,
          (url) =>
            `<a href="${url}" style="color:#007862;text-decoration:underline;" target="_blank" rel="noopener noreferrer">${url}</a>`,
        )
        .replace(/\n/g, '<br />');
      return `<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#2C313B;">${escaped}</p>`;
    })
    .join('\n');
}

export interface CustomerReplyEmailParams {
  referenceId: string;
  subject: string;
  bodyText: string;
  sanitizedBodyHtml?: string;
  websiteUrl?: string;
}

export function buildCustomerReplyEmail(
  params: CustomerReplyEmailParams,
): { subject: string; text: string; html: string } {
  const siteUrl = (params.websiteUrl ?? 'https://arrry.in').replace(/\/+$/, '');
  const cleanSubject = stripHeaderInjection(params.subject);
  const bodyHtml =
    params.sanitizedBodyHtml ?? sanitizeReplyTextToHtml(params.bodyText);

  const text = `${params.bodyText.trim()}\n\n--\nReference: ${params.referenceId}\nARRRY · ${siteUrl}`;

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="margin:0;padding:28px 16px;background:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#2C313B;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:0 auto;background:#FFFFFF;">
    <tr>
      <td style="padding:0 0 18px;border-bottom:2px solid #007862;">
        <span style="font-size:15px;font-weight:800;letter-spacing:0.12em;color:#1C222B;">ARRRY</span>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 0 12px;">
        ${bodyHtml}
      </td>
    </tr>
    <tr>
      <td style="padding:18px 0 0;border-top:1px solid #E5E9E8;font-size:12px;line-height:1.5;color:#656F7A;">
        <div>ARRRY · <a href="${escapeHtml(siteUrl)}" style="color:#007862;text-decoration:none;">${escapeHtml(siteUrl.replace(/^https?:\/\//, ''))}</a> · contact@arrry.in</div>
        <div style="margin-top:4px;font-family:'JetBrains Mono',monospace;font-size:11px;color:#656F7A;">Ref: ${escapeHtml(params.referenceId)}</div>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();

  return {
    subject: cleanSubject,
    text,
    html,
  };
}

export function renderReplyTemplate(
  template: string,
  vars: {
    clientName: string;
    firstName: string;
    serviceName: string;
    queryReference: string;
    ownerName?: string;
    websiteUrl?: string;
  },
): string {
  const map: Record<string, string> = {
    '{{client_name}}': vars.clientName,
    '{{first_name}}': vars.firstName,
    '{{service_name}}': vars.serviceName,
    '{{query_reference}}': vars.queryReference,
    '{{owner_name}}': vars.ownerName ?? 'Mohd Arif Ansari',
    '{{website_url}}': vars.websiteUrl ?? 'https://arrry.in',
  };
  let output = template;
  for (const [token, value] of Object.entries(map)) {
    output = output.split(token).join(value);
  }
  return output;
}

export interface ResendSendParams {
  apiKey: string;
  from: string;
  to: string[];
  replyTo?: string;
  subject: string;
  text: string;
  html?: string;
  idempotencyKey?: string;
  headers?: Record<string, string>;
}

export async function sendViaResend(
  params: ResendSendParams,
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: boolean; messageId?: string; status: number; error?: string }> {
  try {
    const response = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        'Content-Type': 'application/json',
        ...(params.idempotencyKey
          ? { 'Idempotency-Key': params.idempotencyKey }
          : {}),
      },
      body: JSON.stringify({
        from: params.from,
        to: params.to,
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
        subject: stripHeaderInjection(params.subject),
        text: params.text,
        ...(params.html ? { html: params.html } : {}),
        ...(params.headers ? { headers: params.headers } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      return {
        ok: false,
        status: response.status,
        error: `Resend API returned HTTP ${response.status}${errBody ? `: ${errBody.slice(0, 200)}` : ''}`,
      };
    }

    const data = (await response.json().catch(() => ({}))) as { id?: string };
    return {
      ok: true,
      status: response.status,
      messageId: data.id,
    };
  } catch (err) {
    return {
      ok: false,
      status: 502,
      error: err instanceof Error ? err.message : 'Resend network/timeout error',
    };
  }
}

export function createEmailProvider(
  fetchImpl: typeof fetch = fetch,
): EmailProvider {
  const env = getServerEnv();
  const apiKey = env.RESEND_API_KEY;
  const recipient = env.CONTACT_OWNER_EMAIL ?? env.CONTACT_RECIPIENT_EMAIL;
  const configured = Boolean(apiKey && recipient);
  const fromEmail = env.CONTACT_FROM_EMAIL ?? 'contact@arrry.in';
  const fromName = env.CONTACT_FROM_NAME ?? 'ARRRY';
  const fromAddress =
    env.RESEND_FROM_EMAIL || formatFromHeader(fromName, fromEmail);

  return {
    isConfigured: () => configured,
    async send(message: EmailMessage): Promise<EmailDeliveryResult> {
      if (!configured || !apiKey || !recipient) {
        throw new ConfigurationError(
          'RESEND_API_KEY and CONTACT_OWNER_EMAIL must be configured before sending email.',
        );
      }

      const result = await sendViaResend(
        {
          apiKey,
          from: fromAddress,
          to: [recipient],
          replyTo: message.replyTo,
          subject: message.subject,
          text: message.text,
          html: message.html,
        },
        fetchImpl,
      );

      if (!result.ok) {
        throw new AppError(
          'INTERNAL_ERROR',
          'We could not deliver your inquiry right now. Please try again shortly.',
          502,
          result.error ?? `Resend API returned status ${result.status}`,
        );
      }

      return {
        delivered: true,
        provider: 'resend',
        messageId: result.messageId,
      };
    },
  };
}

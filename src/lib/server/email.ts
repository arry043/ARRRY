import { getServerEnv } from '@/lib/env';
import { ConfigurationError } from '@/lib/errors';

export interface EmailMessage {
  replyTo: string;
  subject: string;
  text: string;
}

export interface EmailDeliveryResult {
  delivered: boolean;
  provider: 'resend' | 'unconfigured';
}

export interface EmailProvider {
  isConfigured(): boolean;
  send(message: EmailMessage): Promise<EmailDeliveryResult>;
}

export function createEmailProvider(): EmailProvider {
  const env = getServerEnv();
  const configured = Boolean(env.RESEND_API_KEY && env.CONTACT_RECIPIENT_EMAIL);

  return {
    isConfigured: () => configured,
    async send() {
      if (!configured) {
        throw new ConfigurationError(
          'RESEND_API_KEY and CONTACT_RECIPIENT_EMAIL must be configured before sending email.',
        );
      }
      // Actual provider SDK integration is deferred to Phase 09 (Contact & Lead Management).
      return { delivered: false, provider: 'unconfigured' };
    },
  };
}

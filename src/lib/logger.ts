const REDACTED_KEY_PATTERN = /(secret|token|password|api_?key|authorization|cookie)/i;

function sanitizeMeta(meta?: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!meta) return undefined;
  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(meta)) {
    if (REDACTED_KEY_PATTERN.test(key)) {
      sanitized[key] = '[REDACTED]';
    } else if (value instanceof Error) {
      sanitized[key] = { name: value.name, message: value.message };
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

export const logger = {
  info(message: string, meta?: Record<string, unknown>) {
    console.info(JSON.stringify({ level: 'info', message, ...sanitizeMeta(meta) }));
  },
  warn(message: string, meta?: Record<string, unknown>) {
    console.warn(JSON.stringify({ level: 'warn', message, ...sanitizeMeta(meta) }));
  },
  error(message: string, meta?: Record<string, unknown>) {
    console.error(JSON.stringify({ level: 'error', message, ...sanitizeMeta(meta) }));
  },
};

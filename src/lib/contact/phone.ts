export interface PhoneCountryOption {
  code: string;
  name: string;
  dialCode: string;
}

export const PHONE_COUNTRIES: readonly PhoneCountryOption[] = [
  { code: 'IN', name: 'India', dialCode: '+91' },
  { code: 'US', name: 'United States', dialCode: '+1' },
  { code: 'GB', name: 'United Kingdom', dialCode: '+44' },
  { code: 'AE', name: 'United Arab Emirates', dialCode: '+971' },
  { code: 'SG', name: 'Singapore', dialCode: '+65' },
  { code: 'AU', name: 'Australia', dialCode: '+61' },
  { code: 'CA', name: 'Canada', dialCode: '+1' },
  { code: 'DE', name: 'Germany', dialCode: '+49' },
  { code: 'FR', name: 'France', dialCode: '+33' },
  { code: 'NL', name: 'Netherlands', dialCode: '+31' },
  { code: 'SA', name: 'Saudi Arabia', dialCode: '+966' },
  { code: 'QA', name: 'Qatar', dialCode: '+974' },
  { code: 'JP', name: 'Japan', dialCode: '+81' },
  { code: 'MY', name: 'Malaysia', dialCode: '+60' },
  { code: 'ID', name: 'Indonesia', dialCode: '+62' },
  { code: 'INTL', name: 'Other (International +)', dialCode: '+' },
] as const;

export const DEFAULT_PHONE_COUNTRY = 'IN';

const DIAL_CODE_BY_COUNTRY = new Map(
  PHONE_COUNTRIES.map((c) => [c.code, c.dialCode]),
);

const E164_REGEX = /^\+[1-9][0-9]{6,14}$/;

export interface NormalizedPhoneResult {
  valid: boolean;
  e164: string | null;
  country: string | null;
  error?: string;
}

/**
 * Normalizes an optional phone number + country code into E.164 format.
 * - Empty input or standalone dial code (e.g. "+91") returns `{ valid: true, e164: null, country: null }`.
 * - Accepts spaces, hyphens, parentheses, and dots.
 * - Strips leading trunk zero when combining with a country dial code (e.g. 09876543210 + IN -> +919876543210).
 */
export function normalizeOptionalPhone(
  rawPhone: string | null | undefined,
  rawCountry: string | null | undefined = DEFAULT_PHONE_COUNTRY,
): NormalizedPhoneResult {
  const trimmed = (rawPhone ?? '').trim();
  if (!trimmed) {
    return { valid: true, e164: null, country: null };
  }

  const country = (rawCountry ?? DEFAULT_PHONE_COUNTRY).trim().toUpperCase();
  const dialCode = DIAL_CODE_BY_COUNTRY.get(country) ?? '+91';

  // Strip common formatting characters: spaces, hyphens, parentheses, dots
  const cleaned = trimmed.replace(/[\s\-().]/g, '');

  // If user only typed "+" or the standalone dial code (e.g. "+91"), treat as empty
  if (cleaned === '+' || cleaned === dialCode || (dialCode !== '+' && cleaned === dialCode.slice(1))) {
    return { valid: true, e164: null, country: null };
  }

  let candidate: string;
  if (cleaned.startsWith('+')) {
    candidate = cleaned;
  } else if (cleaned.startsWith('00') && cleaned.length > 4) {
    candidate = `+${cleaned.slice(2)}`;
  } else {
    const digitsOnly = cleaned.replace(/^0+/, '');
    if (!/^[0-9]+$/.test(digitsOnly)) {
      return {
        valid: false,
        e164: null,
        country: null,
        error: 'Please enter a valid phone number using digits only.',
      };
    }

    if (dialCode === '+') {
      candidate = `+${digitsOnly}`;
    } else {
      const dialDigits = dialCode.slice(1);
      // If user pasted full number including country code without '+' (e.g. 919876543210 for IN)
      if (
        country === 'IN' &&
        digitsOnly.length === 12 &&
        digitsOnly.startsWith('91')
      ) {
        candidate = `+${digitsOnly}`;
      } else {
        candidate = `+${dialDigits}${digitsOnly}`;
      }
    }
  }

  if (!E164_REGEX.test(candidate)) {
    return {
      valid: false,
      e164: null,
      country: null,
      error: 'Please enter a valid international phone number (7–15 digits).',
    };
  }

  // Country-specific length check for India (+91 requires 10-digit subscriber number)
  if (candidate.startsWith('+91') && candidate.length !== 13) {
    return {
      valid: false,
      e164: null,
      country: null,
      error: 'Indian mobile/phone numbers must have 10 digits after +91.',
    };
  }

  return {
    valid: true,
    e164: candidate,
    country: country === 'INTL' ? 'INTL' : country,
  };
}

/**
 * Formats an E.164 number into a safe `tel:` URI or returns null if invalid.
 */
export function toSafeTelUri(phoneE164: string | null | undefined): string | null {
  if (!phoneE164) return null;
  const trimmed = phoneE164.trim();
  if (!E164_REGEX.test(trimmed)) return null;
  return `tel:${trimmed}`;
}

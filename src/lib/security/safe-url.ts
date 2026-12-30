import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

function isPrivateOrReservedIpv6(ip: string): boolean {
  const lower = ip.toLowerCase();
  if (lower === '::1' || lower === '::') return true;
  if (lower.startsWith('fc') || lower.startsWith('fd')) return true; // ULA
  if (lower.startsWith('fe80')) return true; // link-local
  if (lower.startsWith('::ffff:')) {
    return isPrivateOrReservedIpv4(lower.slice(7));
  }
  return false;
}

export async function validateSafePublicHttpsUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error('Invalid URL format');
  }

  if (parsed.protocol !== 'https:') {
    throw new Error('Only HTTPS destinations are permitted');
  }

  if (parsed.port && parsed.port !== '443') {
    throw new Error('Non-standard ports are blocked');
  }

  if (parsed.username || parsed.password) {
    throw new Error('Embedded URL credentials are not permitted');
  }

  const host = parsed.hostname.toLowerCase();
  if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new Error('Local and internal hostnames are blocked');
  }

  if (isIP(host)) {
    throw new Error('Direct IP literal URLs are blocked');
  }

  const resolved = await lookup(host, { all: true });
  if (!resolved.length) {
    throw new Error('DNS resolution returned no addresses');
  }

  for (const addr of resolved) {
    if (addr.family === 4 && isPrivateOrReservedIpv4(addr.address)) {
      throw new Error('Resolved IPv4 address is private or reserved');
    }
    if (addr.family === 6 && isPrivateOrReservedIpv6(addr.address)) {
      throw new Error('Resolved IPv6 address is private or reserved');
    }
  }

  return parsed;
}

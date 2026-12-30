import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import {
  adminNavigation,
  isAdminNavItemActive,
} from '@/config/admin-navigation';
import { tokens } from '@/config/tokens';
import {
  deriveOwnerInitials,
  formatAdminActionLabel,
} from '@/lib/server/admin-dashboard';

describe('Phase-04 Admin Navigation & Dashboard Helpers', () => {
  it('keeps tokens.ts muted color aligned with tokens.css (#656F7A)', () => {
    expect(tokens.colors.muted).toBe('#656F7A');
  });

  it('enables all V2 dashboard routes including collections, offers, earnings, and payouts', () => {
    const enabled = adminNavigation.filter((i) => i.enabled);
    expect(enabled.map((i) => i.id)).toContain('dashboard');
    expect(enabled.map((i) => i.id)).toContain('resources');
    expect(enabled.map((i) => i.id)).toContain('categories');
    expect(enabled.map((i) => i.id)).toContain('collections');
    expect(enabled.map((i) => i.id)).toContain('offers');
    expect(enabled.map((i) => i.id)).toContain('earnings');
    expect(enabled.map((i) => i.id)).toContain('payouts');
  });

  it('matches active admin routes accurately', () => {
    const dashboard = adminNavigation.find((i) => i.id === 'dashboard')!;
    const resources = adminNavigation.find((i) => i.id === 'resources')!;
    const collections = adminNavigation.find((i) => i.id === 'collections')!;
    expect(isAdminNavItemActive('/admin', dashboard)).toBe(true);
    expect(isAdminNavItemActive('/admin/resources', dashboard)).toBe(false);
    expect(isAdminNavItemActive('/admin/resources', resources)).toBe(true);
    expect(isAdminNavItemActive('/admin/collections', collections)).toBe(true);
    expect(isAdminNavItemActive('/admin/resources', collections)).toBe(false);
  });

  it('formats recognized and fallback audit log labels safely', () => {
    expect(formatAdminActionLabel('resource.insert', 'resource')).toBe('Resource created');
    expect(formatAdminActionLabel('affiliate_program.update', 'affiliate_program')).toBe(
      'Affiliate programme updated',
    );
    expect(formatAdminActionLabel('custom.op', 'custom_entity')).toBe(
      'Custom entity updated',
    );
  });

  it('derives owner initials from email safely', () => {
    expect(deriveOwnerInitials('arif.ansari@arrry.in')).toBe('AA');
    expect(deriveOwnerInitials('owner@arrry.local')).toBe('OW');
    expect(deriveOwnerInitials(null)).toBe('AR');
  });
});

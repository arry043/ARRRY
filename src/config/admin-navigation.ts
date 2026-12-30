export type AdminNavGroupId =
  | 'overview'
  | 'queries'
  | 'content'
  | 'monetization'
  | 'insights'
  | 'system';

export type AdminNavIconName =
  | 'LayoutDashboard'
  | 'Inbox'
  | 'CalendarClock'
  | 'Boxes'
  | 'FolderTree'
  | 'Layers3'
  | 'Handshake'
  | 'Tags'
  | 'Wallet'
  | 'Landmark'
  | 'ChartNoAxesCombined'
  | 'Megaphone'
  | 'HeartPulse'
  | 'History'
  | 'Settings';

export interface AdminNavItem {
  id: string;
  label: string;
  href: string;
  icon: AdminNavIconName;
  group: AdminNavGroupId;
  enabled: boolean;
  implementationPhase: string;
  match: 'exact' | 'prefix';
}

export const adminNavGroupLabels: Record<AdminNavGroupId, string> = {
  overview: 'Overview',
  queries: 'Queries',
  content: 'Content',
  monetization: 'Monetization',
  insights: 'Growth',
  system: 'System',
};

export const adminNavigation: readonly AdminNavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '/admin',
    icon: 'LayoutDashboard',
    group: 'overview',
    enabled: true,
    implementationPhase: 'Phase-04',
    match: 'exact',
  },
  {
    id: 'queries',
    label: 'Queries',
    href: '/admin/queries',
    icon: 'Inbox',
    group: 'queries',
    enabled: true,
    implementationPhase: 'Phase-16',
    match: 'prefix',
  },
  {
    id: 'follow-ups',
    label: 'Follow-ups',
    href: '/admin/queries/follow-ups',
    icon: 'CalendarClock',
    group: 'queries',
    enabled: true,
    implementationPhase: 'Phase-16',
    match: 'prefix',
  },
  {
    id: 'resources',
    label: 'Resources',
    href: '/admin/resources',
    icon: 'Boxes',
    group: 'content',
    enabled: true,
    implementationPhase: 'Phase-05',
    match: 'prefix',
  },
  {
    id: 'categories',
    label: 'Categories',
    href: '/admin/categories',
    icon: 'FolderTree',
    group: 'content',
    enabled: true,
    implementationPhase: 'Phase-05',
    match: 'prefix',
  },
  {
    id: 'collections',
    label: 'Collections',
    href: '/admin/collections',
    icon: 'Layers3',
    group: 'content',
    enabled: true,
    implementationPhase: 'Phase-15',
    match: 'prefix',
  },
  {
    id: 'offers',
    label: 'Offers',
    href: '/admin/offers',
    icon: 'Tags',
    group: 'content',
    enabled: true,
    implementationPhase: 'Phase-15',
    match: 'prefix',
  },
  {
    id: 'affiliate-programs',
    label: 'Affiliate Programs',
    href: '/admin/affiliates',
    icon: 'Handshake',
    group: 'monetization',
    enabled: true,
    implementationPhase: 'Phase-06',
    match: 'prefix',
  },
  {
    id: 'earnings',
    label: 'Earnings',
    href: '/admin/earnings',
    icon: 'Wallet',
    group: 'monetization',
    enabled: true,
    implementationPhase: 'Phase-15',
    match: 'prefix',
  },
  {
    id: 'payouts',
    label: 'Payouts',
    href: '/admin/payouts',
    icon: 'Landmark',
    group: 'monetization',
    enabled: true,
    implementationPhase: 'Phase-15',
    match: 'prefix',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    href: '/admin/analytics',
    icon: 'ChartNoAxesCombined',
    group: 'insights',
    enabled: true,
    implementationPhase: 'Phase-10',
    match: 'prefix',
  },
  {
    id: 'campaigns',
    label: 'Campaigns',
    href: '/admin/campaigns',
    icon: 'Megaphone',
    group: 'insights',
    enabled: true,
    implementationPhase: 'Phase-15',
    match: 'prefix',
  },
  {
    id: 'link-health',
    label: 'Link Health',
    href: '/admin/link-health',
    icon: 'HeartPulse',
    group: 'insights',
    enabled: true,
    implementationPhase: 'Phase-15',
    match: 'prefix',
  },
  {
    id: 'audit-logs',
    label: 'Audit Logs',
    href: '/admin/audit-logs',
    icon: 'History',
    group: 'system',
    enabled: true,
    implementationPhase: 'Phase-15',
    match: 'prefix',
  },
  {
    id: 'settings',
    label: 'Settings',
    href: '/admin/settings',
    icon: 'Settings',
    group: 'system',
    enabled: true,
    implementationPhase: 'Phase-15',
    match: 'prefix',
  },
] as const;

export function isAdminNavItemActive(pathname: string, item: AdminNavItem): boolean {
  if (!item.enabled) return false;
  if (item.id === 'queries') {
    return (
      pathname === '/admin/queries' ||
      (pathname.startsWith('/admin/queries/') &&
        !pathname.startsWith('/admin/queries/follow-ups'))
    );
  }
  if (item.match === 'exact') return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

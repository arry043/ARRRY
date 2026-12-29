export type AdminNavGroupId =
  | 'overview'
  | 'content'
  | 'monetization'
  | 'insights'
  | 'system';

export type AdminNavIconName =
  | 'LayoutDashboard'
  | 'Boxes'
  | 'FolderTree'
  | 'Layers3'
  | 'Handshake'
  | 'Tags'
  | 'Wallet'
  | 'ChartNoAxesCombined'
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
  content: 'Content',
  monetization: 'Monetization',
  insights: 'Insights',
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
    enabled: false,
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
    id: 'offers',
    label: 'Offers',
    href: '/admin/offers',
    icon: 'Tags',
    group: 'monetization',
    enabled: false,
    implementationPhase: 'Phase-15',
    match: 'prefix',
  },
  {
    id: 'earnings',
    label: 'Earnings',
    href: '/admin/earnings',
    icon: 'Wallet',
    group: 'monetization',
    enabled: false,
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
    id: 'activity-log',
    label: 'Activity Log',
    href: '/admin/activity',
    icon: 'History',
    group: 'insights',
    enabled: false,
    implementationPhase: 'Phase-05',
    match: 'prefix',
  },
  {
    id: 'settings',
    label: 'Settings',
    href: '/admin/settings',
    icon: 'Settings',
    group: 'system',
    enabled: false,
    implementationPhase: 'Phase-14',
    match: 'prefix',
  },
] as const;

export function isAdminNavItemActive(pathname: string, item: AdminNavItem): boolean {
  if (!item.enabled) return false;
  if (item.match === 'exact') return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

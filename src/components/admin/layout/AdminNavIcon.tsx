import {
  Boxes,
  CalendarClock,
  ChartNoAxesCombined,
  FolderTree,
  Handshake,
  HeartPulse,
  History,
  Inbox,
  Landmark,
  Layers3,
  LayoutDashboard,
  Megaphone,
  Settings,
  Tags,
  Wallet,
} from 'lucide-react';
import type { AdminNavIconName } from '@/config/admin-navigation';

const ICON_MAP = {
  LayoutDashboard,
  Inbox,
  CalendarClock,
  Boxes,
  FolderTree,
  Layers3,
  Handshake,
  Tags,
  Wallet,
  Landmark,
  ChartNoAxesCombined,
  Megaphone,
  HeartPulse,
  History,
  Settings,
} as const;

export function AdminNavIcon({
  name,
  className = 'h-4 w-4 shrink-0',
}: {
  name: AdminNavIconName;
  className?: string;
}) {
  const Icon = ICON_MAP[name];
  return <Icon className={className} aria-hidden="true" />;
}

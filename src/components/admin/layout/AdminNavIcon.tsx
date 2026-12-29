import {
  Boxes,
  ChartNoAxesCombined,
  FolderTree,
  Handshake,
  History,
  Layers3,
  LayoutDashboard,
  Settings,
  Tags,
  Wallet,
} from 'lucide-react';
import type { AdminNavIconName } from '@/config/admin-navigation';

const ICON_MAP = {
  LayoutDashboard,
  Boxes,
  FolderTree,
  Layers3,
  Handshake,
  Tags,
  Wallet,
  ChartNoAxesCombined,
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

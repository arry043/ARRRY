export type MobileScreenId = 'overview' | 'booking' | 'notifications';

export interface MobileNotificationItem {
  id: string;
  title: string;
  detail: string;
}

export const mobileBookingSlots = [
  '10:00 AM',
  '11:30 AM',
  '02:00 PM',
  '04:15 PM',
] as const;

export const initialMobileNotifications: readonly MobileNotificationItem[] = [
  {
    id: 'notif-1',
    title: 'API Sync Complete',
    detail: 'Workspace records refreshed cleanly.',
  },
  {
    id: 'notif-2',
    title: 'Release Checklist Ready',
    detail: '2 items awaiting confirmation.',
  },
] as const;

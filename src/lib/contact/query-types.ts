export const QUERY_STATUSES = [
  'new',
  'reviewing',
  'replied',
  'in_discussion',
  'proposal_sent',
  'won',
  'lost',
  'closed',
  'spam',
  'archived',
] as const;

export type QueryStatus = (typeof QUERY_STATUSES)[number];

export const QUERY_PRIORITIES = ['low', 'normal', 'high', 'urgent'] as const;
export type QueryPriority = (typeof QUERY_PRIORITIES)[number];

export const CALL_OUTCOMES = [
  'connected',
  'no_answer',
  'busy',
  'call_back_later',
  'invalid_number',
] as const;
export type CallOutcome = (typeof CALL_OUTCOMES)[number];

export const QUERY_STATUS_META: Record<
  QueryStatus,
  { label: string; badgeVariant: 'primary' | 'success' | 'warning' | 'danger' | 'neutral' }
> = {
  new: { label: 'New', badgeVariant: 'primary' },
  reviewing: { label: 'Reviewing', badgeVariant: 'neutral' },
  replied: { label: 'Replied', badgeVariant: 'success' },
  in_discussion: { label: 'In Discussion', badgeVariant: 'primary' },
  proposal_sent: { label: 'Proposal Sent', badgeVariant: 'warning' },
  won: { label: 'Won', badgeVariant: 'success' },
  lost: { label: 'Lost', badgeVariant: 'neutral' },
  closed: { label: 'Closed', badgeVariant: 'neutral' },
  spam: { label: 'Spam', badgeVariant: 'danger' },
  archived: { label: 'Archived', badgeVariant: 'neutral' },
};

export const QUERY_PRIORITY_META: Record<
  QueryPriority,
  { label: string; badgeVariant: 'primary' | 'success' | 'warning' | 'danger' | 'neutral' }
> = {
  low: { label: 'Low', badgeVariant: 'neutral' },
  normal: { label: 'Normal', badgeVariant: 'neutral' },
  high: { label: 'High', badgeVariant: 'warning' },
  urgent: { label: 'Urgent', badgeVariant: 'danger' },
};

export const CALL_OUTCOME_LABELS: Record<CallOutcome, string> = {
  connected: 'Connected',
  no_answer: 'No Answer',
  busy: 'Busy',
  call_back_later: 'Call Back Later',
  invalid_number: 'Invalid Number',
};

export interface ContactQuerySummaryStats {
  totalQueries: number;
  unreadQueries: number;
  newQueries: number;
  awaitingReply: number;
  inDiscussion: number;
  convertedProjects: number;
  closedQueries: number;
  followupsDue: number;
  todayQueries: number;
  weekQueries: number;
  monthQueries: number;
  avgFirstResponseMinutes: number | null;
  eligibleCount: number;
}

export const EMPTY_QUERY_SUMMARY: ContactQuerySummaryStats = {
  totalQueries: 0,
  unreadQueries: 0,
  newQueries: 0,
  awaitingReply: 0,
  inDiscussion: 0,
  convertedProjects: 0,
  closedQueries: 0,
  followupsDue: 0,
  todayQueries: 0,
  weekQueries: 0,
  monthQueries: 0,
  avgFirstResponseMinutes: null,
  eligibleCount: 0,
};

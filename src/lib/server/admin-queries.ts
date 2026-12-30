import 'server-only';
import {
  EMPTY_QUERY_SUMMARY,
  type ContactQuerySummaryStats,
  type QueryPriority,
  type QueryStatus,
} from '@/lib/contact/query-types';
import { logger } from '@/lib/logger';
import { requireAdmin } from '@/lib/server/admin-auth';
import type { Database } from '@/types/database.generated';

export type ContactQueryRow = Database['public']['Tables']['contact_queries']['Row'];
export type ContactQueryMessageRow = Database['public']['Tables']['contact_query_messages']['Row'];
export type ContactQueryNoteRow = Database['public']['Tables']['contact_query_notes']['Row'];
export type ContactQueryActivityRow = Database['public']['Tables']['contact_query_activity']['Row'];
export type ContactQueryFollowupRow = Database['public']['Tables']['contact_query_followups']['Row'];
export type ContactEmailOutboxRow = Database['public']['Tables']['contact_email_outbox']['Row'];
export type ContactReplyTemplateRow = Database['public']['Tables']['contact_reply_templates']['Row'];

export interface QueriesListFilters {
  q?: string;
  service?: string;
  status?: string;
  priority?: string;
  unreadOnly?: boolean;
  starredOnly?: boolean;
  followup?: 'due' | 'overdue' | '';
  includeArchived?: boolean;
  includeTest?: boolean;
  sort?: 'newest' | 'oldest';
  page?: number;
  pageSize?: 10 | 25 | 50;
}

export async function getContactDashboardSummary(): Promise<{
  summary: ContactQuerySummaryStats;
  error: boolean;
}> {
  const { supabase } = await requireAdmin();
  try {
    const { data, error } = await supabase.rpc('get_contact_dashboard_summary');
    if (error || !data || typeof data !== 'object') {
      logger.warn('Failed to load contact dashboard summary', {
        code: error?.code ?? 'EMPTY',
      });
      return { summary: EMPTY_QUERY_SUMMARY, error: true };
    }
    const raw = data as Record<string, unknown>;
    return {
      summary: {
        totalQueries: Number(raw.totalQueries ?? 0),
        unreadQueries: Number(raw.unreadQueries ?? 0),
        newQueries: Number(raw.newQueries ?? 0),
        awaitingReply: Number(raw.awaitingReply ?? 0),
        inDiscussion: Number(raw.inDiscussion ?? 0),
        convertedProjects: Number(raw.convertedProjects ?? 0),
        closedQueries: Number(raw.closedQueries ?? 0),
        followupsDue: Number(raw.followupsDue ?? 0),
        todayQueries: Number(raw.todayQueries ?? 0),
        weekQueries: Number(raw.weekQueries ?? 0),
        monthQueries: Number(raw.monthQueries ?? 0),
        avgFirstResponseMinutes:
          raw.avgFirstResponseMinutes === null || raw.avgFirstResponseMinutes === undefined
            ? null
            : Number(raw.avgFirstResponseMinutes),
        eligibleCount: Number(raw.eligibleCount ?? 0),
      },
      error: false,
    };
  } catch (err) {
    logger.error('getContactDashboardSummary threw', { error: err });
    return { summary: EMPTY_QUERY_SUMMARY, error: true };
  }
}

export async function getQueriesList(filters: QueriesListFilters = {}) {
  const { supabase } = await requireAdmin();
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = filters.pageSize ?? 25;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('contact_queries')
    .select('*', { count: 'exact' });

  if (!filters.includeTest) {
    query = query.eq('is_test', false);
  }

  if (filters.status && filters.status !== 'all') {
    query = query.eq('status', filters.status as QueryStatus);
  } else if (!filters.includeArchived) {
    query = query.not('status', 'in', '("archived","spam")');
  }

  if (filters.priority && filters.priority !== 'all') {
    query = query.eq('priority', filters.priority as QueryPriority);
  }

  if (filters.service && filters.service !== 'all') {
    query = query.eq('service_id', filters.service);
  }

  if (filters.unreadOnly) {
    query = query.eq('is_read', false);
  }

  if (filters.starredOnly) {
    query = query.eq('is_starred', true);
  }

  if (filters.followup === 'overdue') {
    query = query.not('follow_up_at', 'is', null).lt('follow_up_at', new Date().toISOString());
  } else if (filters.followup === 'due') {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    query = query.not('follow_up_at', 'is', null).lte('follow_up_at', tomorrow);
  }

  const search = filters.q?.trim();
  if (search) {
    // Escape commas/parentheses for PostgREST .or() filter safety
    const safe = search.replace(/[,()]/g, ' ').trim();
    if (safe) {
      query = query.or(
        `full_name.ilike.%${safe}%,email.ilike.%${safe}%,phone_e164.ilike.%${safe}%,reference_id.ilike.%${safe}%`,
      );
    }
  }

  query = query
    .order('created_at', { ascending: filters.sort === 'oldest' })
    .range(from, to);

  const [{ data, count, error }, summaryRes] = await Promise.all([
    query,
    getContactDashboardSummary(),
  ]);

  if (error) {
    logger.error('Failed to list contact_queries', { code: error.code });
  }

  return {
    items: (data ?? []) as ContactQueryRow[],
    total: count ?? 0,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil((count ?? 0) / pageSize)),
    summary: summaryRes.summary,
    error: Boolean(error),
  };
}

export async function getQueryDetail(queryId: string) {
  const { supabase, user } = await requireAdmin();

  const { data: query, error } = await supabase
    .from('contact_queries')
    .select('*')
    .eq('id', queryId)
    .maybeSingle();

  if (error || !query) {
    return null;
  }

  // Mark as read on first open
  if (!query.is_read) {
    const nowIso = new Date().toISOString();
    await supabase
      .from('contact_queries')
      .update({
        is_read: true,
        first_read_at: query.first_read_at ?? nowIso,
      })
      .eq('id', queryId);

    await supabase.from('contact_query_activity').insert({
      query_id: queryId,
      actor_type: 'owner',
      actor_id: user.id,
      action: 'inquiry_opened',
      metadata: {},
    });

    query.is_read = true;
    query.first_read_at = query.first_read_at ?? nowIso;
  }

  const [messagesRes, notesRes, activityRes, followupsRes, outboxRes, templatesRes] =
    await Promise.all([
      supabase
        .from('contact_query_messages')
        .select('*')
        .eq('query_id', queryId)
        .order('created_at', { ascending: true }),
      supabase
        .from('contact_query_notes')
        .select('*')
        .eq('query_id', queryId)
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false }),
      supabase
        .from('contact_query_activity')
        .select('*')
        .eq('query_id', queryId)
        .order('created_at', { ascending: false })
        .limit(50),
      supabase
        .from('contact_query_followups')
        .select('*')
        .eq('query_id', queryId)
        .order('scheduled_for', { ascending: true }),
      supabase
        .from('contact_email_outbox')
        .select('*')
        .eq('query_id', queryId)
        .order('created_at', { ascending: false }),
      supabase
        .from('contact_reply_templates')
        .select('*')
        .eq('is_archived', false)
        .order('sort_order', { ascending: true }),
    ]);

  return {
    query: query as ContactQueryRow,
    messages: (messagesRes.data ?? []) as ContactQueryMessageRow[],
    notes: (notesRes.data ?? []) as ContactQueryNoteRow[],
    activity: (activityRes.data ?? []) as ContactQueryActivityRow[],
    followups: (followupsRes.data ?? []) as ContactQueryFollowupRow[],
    outbox: (outboxRes.data ?? []) as ContactEmailOutboxRow[],
    templates: (templatesRes.data ?? []) as ContactReplyTemplateRow[],
  };
}

export async function getFollowupsDashboard() {
  const { supabase } = await requireAdmin();

  const { data: followups } = await supabase
    .from('contact_query_followups')
    .select('*')
    .order('scheduled_for', { ascending: true })
    .limit(200);

  const items = (followups ?? []) as ContactQueryFollowupRow[];
  const queryIds = Array.from(new Set(items.map((f) => f.query_id)));

  let queriesMap = new Map<string, ContactQueryRow>();
  if (queryIds.length > 0) {
    const { data: queries } = await supabase
      .from('contact_queries')
      .select('*')
      .in('id', queryIds);
    queriesMap = new Map(
      ((queries ?? []) as ContactQueryRow[]).map((q) => [q.id, q]),
    );
  }

  const now = Date.now();
  const endOfTodayIst = new Date();
  endOfTodayIst.setUTCHours(18, 29, 59, 999); // ~23:59:59 IST
  const todayCutoff = Math.max(now + 12 * 3600 * 1000, endOfTodayIst.getTime());

  const enriched = items
    .map((f) => ({
      followup: f,
      query: queriesMap.get(f.query_id) ?? null,
    }))
    .filter((row) => row.query !== null && !row.query.is_test);

  return {
    overdue: enriched.filter(
      (r) => r.followup.status === 'pending' && Date.parse(r.followup.scheduled_for) < now,
    ),
    dueToday: enriched.filter(
      (r) =>
        r.followup.status === 'pending' &&
        Date.parse(r.followup.scheduled_for) >= now &&
        Date.parse(r.followup.scheduled_for) <= todayCutoff,
    ),
    upcoming: enriched.filter(
      (r) =>
        r.followup.status === 'pending' &&
        Date.parse(r.followup.scheduled_for) > todayCutoff,
    ),
    completed: enriched
      .filter((r) => r.followup.status === 'completed')
      .slice(0, 30),
  };
}

export async function getRecentQueriesForOverview() {
  const { supabase } = await requireAdmin();

  const [summaryRes, recentRes] = await Promise.all([
    getContactDashboardSummary(),
    supabase
      .from('contact_queries')
      .select('*')
      .eq('is_test', false)
      .not('status', 'in', '("spam","archived")')
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  return {
    summary: summaryRes.summary,
    recent: (recentRes.data ?? []) as ContactQueryRow[],
    error: summaryRes.error || Boolean(recentRes.error),
  };
}

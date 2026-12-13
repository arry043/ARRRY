import type { DemoChartBar } from '@/components/demos/shared/DemoPrimitives';

export type DashboardSectionId = 'overview' | 'operations' | 'releases';
export type DashboardPeriodId = '7d' | '30d';

export interface DashboardMetric {
  label: string;
  value: string;
  note: string;
}

export interface DashboardQueueItem {
  id: string;
  title: string;
  status: 'Active' | 'Review' | 'Synced';
}

export interface DashboardSectionData {
  id: DashboardSectionId;
  label: string;
  heading: string;
  metrics: Record<DashboardPeriodId, readonly DashboardMetric[]>;
  chartTitle: string;
  chartData: Record<DashboardPeriodId, readonly DemoChartBar[]>;
  items: readonly DashboardQueueItem[];
}

export const dashboardSections: readonly DashboardSectionData[] = [
  {
    id: 'overview',
    label: 'Overview',
    heading: 'Product Health Summary (Sample)',
    metrics: {
      '7d': [
        { label: 'Active Modules', value: '14', note: 'Sample count' },
        { label: 'Checks Passing', value: '23/23', note: 'Unit suite' },
        { label: 'Open Tasks', value: '6', note: 'In sprint' },
      ],
      '30d': [
        { label: 'Active Modules', value: '18', note: 'Sample count' },
        { label: 'Checks Passing', value: '96/96', note: 'Monthly runs' },
        { label: 'Open Tasks', value: '11', note: 'Backlog' },
      ],
    },
    chartTitle: 'Weekly Module Throughput',
    chartData: {
      '7d': [
        { label: 'Mon', value: 18, maxValue: 40 },
        { label: 'Tue', value: 27, maxValue: 40 },
        { label: 'Wed', value: 24, maxValue: 40 },
        { label: 'Thu', value: 34, maxValue: 40 },
      ],
      '30d': [
        { label: 'W1', value: 62, maxValue: 100 },
        { label: 'W2', value: 78, maxValue: 100 },
        { label: 'W3', value: 71, maxValue: 100 },
        { label: 'W4', value: 92, maxValue: 100 },
      ],
    },
    items: [
      { id: 'MOD-101', title: 'Customer Portal Auth', status: 'Active' },
      { id: 'MOD-102', title: 'Billing Webhook Sync', status: 'Synced' },
    ],
  },
  {
    id: 'operations',
    label: 'Operations',
    heading: 'Workflow Queue (Sample)',
    metrics: {
      '7d': [
        { label: 'Queued Items', value: '9', note: 'Pending review' },
        { label: 'Processed', value: '42', note: 'Sample jobs' },
        { label: 'Flagged', value: '1', note: 'Needs sign-off' },
      ],
      '30d': [
        { label: 'Queued Items', value: '16', note: 'Pending review' },
        { label: 'Processed', value: '184', note: 'Sample jobs' },
        { label: 'Flagged', value: '3', note: 'Needs sign-off' },
      ],
    },
    chartTitle: 'Queue Resolution Volume',
    chartData: {
      '7d': [
        { label: 'Intake', value: 22, maxValue: 35 },
        { label: 'Check', value: 19, maxValue: 35 },
        { label: 'Route', value: 28, maxValue: 35 },
        { label: 'Done', value: 31, maxValue: 35 },
      ],
      '30d': [
        { label: 'Intake', value: 88, maxValue: 120 },
        { label: 'Check', value: 84, maxValue: 120 },
        { label: 'Route', value: 96, maxValue: 120 },
        { label: 'Done', value: 112, maxValue: 120 },
      ],
    },
    items: [
      { id: 'OPS-204', title: 'Partner Onboarding Review', status: 'Review' },
      { id: 'OPS-205', title: 'Inventory Batch Sync', status: 'Active' },
    ],
  },
  {
    id: 'releases',
    label: 'Releases',
    heading: 'Deployment Cadence (Sample)',
    metrics: {
      '7d': [
        { label: 'Builds', value: '8', note: 'Preview + Prod' },
        { label: 'Lint & Types', value: 'Clean', note: 'Strict mode' },
        { label: 'Rollbacks', value: '0', note: 'Sample period' },
      ],
      '30d': [
        { label: 'Builds', value: '29', note: 'Preview + Prod' },
        { label: 'Lint & Types', value: 'Clean', note: 'Strict mode' },
        { label: 'Rollbacks', value: '1', note: 'Dry-run test' },
      ],
    },
    chartTitle: 'Verified Build Runs',
    chartData: {
      '7d': [
        { label: 'Dev', value: 14, maxValue: 20 },
        { label: 'Stage', value: 10, maxValue: 20 },
        { label: 'QA', value: 8, maxValue: 20 },
        { label: 'Prod', value: 6, maxValue: 20 },
      ],
      '30d': [
        { label: 'Dev', value: 52, maxValue: 60 },
        { label: 'Stage', value: 38, maxValue: 60 },
        { label: 'QA', value: 31, maxValue: 60 },
        { label: 'Prod', value: 24, maxValue: 60 },
      ],
    },
    items: [
      { id: 'REL-06', title: 'Motion System Package', status: 'Active' },
      { id: 'REL-05', title: 'Services Architecture', status: 'Synced' },
    ],
  },
] as const;

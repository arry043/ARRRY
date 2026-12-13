export interface AutomationNode {
  id: string;
  step: number;
  title: string;
  detail: string;
}

export const automationNodes: readonly AutomationNode[] = [
  {
    id: 'trigger',
    step: 1,
    title: 'Trigger Event',
    detail: 'Form / Webhook payload',
  },
  {
    id: 'validate',
    step: 2,
    title: 'Validate Condition',
    detail: 'Schema & duplicate check',
  },
  {
    id: 'action',
    step: 3,
    title: 'Execute Action',
    detail: 'Sync CRM & notify team',
  },
  {
    id: 'record',
    step: 4,
    title: 'Record Result',
    detail: 'Write audit log entry',
  },
] as const;

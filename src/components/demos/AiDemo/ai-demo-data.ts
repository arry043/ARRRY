export interface AiPromptPreset {
  id: string;
  label: string;
  prompt: string;
  retrieval: string;
  reasoning: string;
  response: string;
}

export const aiWorkflowStages = [
  { id: 'input', number: '01', label: 'User Input' },
  { id: 'retrieval', number: '02', label: 'Context Retrieval' },
  { id: 'reasoning', number: '03', label: 'Guarded Reasoning' },
  { id: 'response', number: '04', label: 'Response Generation' },
] as const;

export const aiPromptPresets: readonly AiPromptPreset[] = [
  {
    id: 'knowledge',
    label: 'Knowledge Q&A',
    prompt: 'What is our refund approval flow for annual enterprise plans?',
    retrieval: 'Matched 3 policy chunks in internal handbook (v2.4)',
    reasoning: 'Role check passed · Grounded context verified',
    response:
      'Simulated response: Annual enterprise refunds route through the billing approval queue for account-lead sign-off before ledger confirmation.',
  },
  {
    id: 'extraction',
    label: 'Doc Extraction',
    prompt: 'Extract scope, timeline, and integrations from uploaded PDF brief',
    retrieval: 'Parsed 12 document sections into typed JSON fields',
    reasoning: 'Zod output schema validated · 0 missing required keys',
    response:
      'Simulated response: Extracted scope = Customer Portal + REST Sync; integration targets = Auth & Notifications; queued for human review.',
  },
  {
    id: 'triage',
    label: 'Support Triage',
    prompt: 'Classify incoming customer ticket about webhook signature mismatch',
    retrieval: 'Matched API docs + 2 recent webhook troubleshooting notes',
    reasoning: 'Classified as Backend Integration · Priority: Normal',
    response:
      'Simulated response: Suggested reply includes HMAC header verification steps and links to the webhook retry guide for agent review.',
  },
] as const;

export function resolveSimulatedAiResponse(rawPrompt: string): AiPromptPreset {
  const normalized = rawPrompt.trim().toLowerCase();

  const presetMatch = aiPromptPresets.find(
    (p) =>
      p.prompt.toLowerCase() === normalized ||
      (normalized.includes('refund') && p.id === 'knowledge') ||
      (normalized.includes('pdf') && p.id === 'extraction') ||
      (normalized.includes('webhook') && p.id === 'triage'),
  );

  if (presetMatch) return presetMatch;

  return {
    id: 'custom',
    label: 'Custom Query',
    prompt: rawPrompt.trim() || aiPromptPresets[0].prompt,
    retrieval: 'Queried approved workspace index (3 relevant context snippets)',
    reasoning: 'Applied schema validation & permission boundary checks',
    response: `Simulated response for "${rawPrompt.trim() || aiPromptPresets[0].prompt}": Retrieved relevant workspace context, validated output format, and prepared a source-cited draft for human review.`,
  };
}

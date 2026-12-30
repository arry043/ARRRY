export function archiveQueryActionFallback(currentStatus: string): 'new' | 'archived' {
  return currentStatus === 'archived' ? 'new' : 'archived';
}

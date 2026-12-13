'use client';

import { useEffect, useRef, useState } from 'react';
import { Send, Server } from 'lucide-react';
import { apiDemoEndpoints, type ApiDemoEndpoint } from './api-demo-data';
import {
  DemoCodeBlock,
  DemoContainer,
  DemoStatus,
  DemoToolbar,
} from '@/components/demos/shared/DemoPrimitives';
import { cn } from '@/lib/utils';

export function ApiDemo() {
  const [selectedId, setSelectedId] = useState<string>(apiDemoEndpoints[0].id);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [hasRun, setHasRun] = useState<boolean>(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const current: ApiDemoEndpoint =
    apiDemoEndpoints.find((ep) => ep.id === selectedId) ?? apiDemoEndpoints[0];

  const handleSelectEndpoint = (id: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setSelectedId(id);
    setIsLoading(false);
    setHasRun(false);
  };

  const handleSendRequest = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsLoading(true);
    timerRef.current = setTimeout(() => {
      setIsLoading(false);
      setHasRun(true);
    }, 240);
  };

  return (
    <DemoContainer label="Backend API Interactive Demo" surface="light">
      <DemoToolbar
        title="API Request Visualizer"
        badge="Simulated Demo"
        icon={<Server className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />}
      />

      {/* Endpoint Selector */}
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Sample API endpoints">
        {apiDemoEndpoints.map((ep) => {
          const active = ep.id === current.id;
          return (
            <button
              key={ep.id}
              type="button"
              aria-pressed={active}
              onClick={() => handleSelectEndpoint(ep.id)}
              className={cn(
                'min-h-[32px] rounded-[var(--radius-xs)] border px-2.5 font-mono text-[11px] font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
                active
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                  : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)] hover:text-[var(--color-charcoal)]',
              )}
            >
              {ep.method} {ep.path}
            </button>
          );
        })}
      </div>

      {/* Request Bar */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-2.5">
        <div className="min-w-0">
          <p className="truncate font-mono text-xs font-medium text-[var(--color-charcoal)]">
            <span className="mr-1.5 text-[var(--color-primary)]">{current.method}</span>
            {current.path}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--color-slate)]">
            {current.summary}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSendRequest}
          disabled={isLoading}
          className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-[var(--radius-xs)] bg-[var(--color-primary)] px-3 text-xs font-medium text-white cursor-pointer hover:bg-[var(--color-primary-hover)] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
        >
          <Send className="h-3 w-3" aria-hidden="true" />
          <span>{isLoading ? 'Sending...' : 'Send Request'}</span>
        </button>
      </div>

      {/* Status & Illustrative Latency */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <DemoStatus
          tone={isLoading ? 'running' : hasRun ? 'success' : 'neutral'}
          text={
            isLoading
              ? 'Simulating local request...'
              : hasRun
                ? `${current.statusText} · Deterministic response`
                : 'Click Send Request to inspect response'
          }
        />
        {hasRun && !isLoading && (
          <span className="font-mono text-[11px] text-[var(--color-muted)]">
            {current.sampleLatency}
          </span>
        )}
      </div>

      {/* Payloads */}
      <div className="mt-3 grid grid-cols-1 gap-2.5">
        {current.requestPayload && (
          <DemoCodeBlock
            label="Sample Request Body"
            code={current.requestPayload}
            surface="light"
          />
        )}
        <DemoCodeBlock
          label={
            isLoading
              ? 'Response (Loading...)'
              : hasRun
                ? `Sample Response (${current.statusText})`
                : 'Sample Response Preview'
          }
          code={
            isLoading
              ? '// Simulating deterministic local response...'
              : hasRun
                ? current.responsePayload
                : '// Press "Send Request" to run simulated endpoint'
          }
          surface="dark"
        />
      </div>
    </DemoContainer>
  );
}

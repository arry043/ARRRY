'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Bot, Check, RotateCcw, Send, Sparkles } from 'lucide-react';
import {
  aiPromptPresets,
  aiWorkflowStages,
  resolveSimulatedAiResponse,
  type AiPromptPreset,
} from './ai-demo-data';
import {
  DemoContainer,
  DemoStatus,
  DemoToolbar,
} from '@/components/demos/shared/DemoPrimitives';
import { panelSwitchVariants, resolveTransition, arrryTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';

export interface AiDemoProps {
  surface?: 'light' | 'dark';
}

export function AiDemo({ surface = 'dark' }: AiDemoProps) {
  const prefersReducedMotion = useReducedMotion();
  const isDark = surface === 'dark';

  const [promptInput, setPromptInput] = useState<string>(aiPromptPresets[0].prompt);
  const [activeResult, setActiveResult] = useState<AiPromptPreset>(aiPromptPresets[0]);
  const [activeStage, setActiveStage] = useState<number>(4);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const runSimulation = (rawText: string) => {
    clearTimers();
    const resolved = resolveSimulatedAiResponse(rawText);
    setActiveResult(resolved);

    if (prefersReducedMotion) {
      setActiveStage(4);
      setIsProcessing(false);
      return;
    }

    setIsProcessing(true);
    setActiveStage(1);

    const t1 = setTimeout(() => setActiveStage(2), 180);
    const t2 = setTimeout(() => setActiveStage(3), 380);
    const t3 = setTimeout(() => {
      setActiveStage(4);
      setIsProcessing(false);
    }, 580);

    timersRef.current = [t1, t2, t3];
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runSimulation(promptInput);
  };

  const handlePresetClick = (preset: AiPromptPreset) => {
    setPromptInput(preset.prompt);
    runSimulation(preset.prompt);
  };

  const handleReset = () => {
    clearTimers();
    setPromptInput(aiPromptPresets[0].prompt);
    setActiveResult(aiPromptPresets[0]);
    setActiveStage(4);
    setIsProcessing(false);
  };

  return (
    <DemoContainer label="AI Workflow Interactive Demo" surface={surface}>
      <DemoToolbar
        title="AI Retrieval Pipeline"
        badge="Simulated Demo"
        surface={surface}
        icon={
          <Bot
            className={cn(
              'h-4 w-4',
              isDark ? 'text-[var(--color-primary-on-dark)]' : 'text-[var(--color-primary)]',
            )}
            aria-hidden="true"
          />
        }
        actions={
          <button
            type="button"
            onClick={handleReset}
            className={cn(
              'inline-flex min-h-[30px] items-center gap-1 rounded-[var(--radius-xs)] border px-2.5 text-[11px] font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2',
              isDark
                ? 'border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] text-[var(--color-muted-on-dark)] hover:text-white focus-visible:ring-[var(--color-primary-on-dark)]'
                : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)] hover:text-[var(--color-charcoal)] focus-visible:ring-[var(--color-primary)]',
            )}
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        }
      />

      {/* Suggested Prompts */}
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Suggested AI prompts">
        {aiPromptPresets.map((preset) => {
          const isMatch = activeResult.id === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={isMatch}
              onClick={() => handlePresetClick(preset)}
              className={cn(
                'min-h-[32px] rounded-[var(--radius-xs)] border px-2.5 text-xs font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2',
                isDark
                  ? isMatch
                    ? 'border-[var(--color-primary-on-dark)] bg-[var(--color-charcoal-deep)] text-[var(--color-primary-on-dark)] focus-visible:ring-[var(--color-primary-on-dark)]'
                    : 'border-[var(--color-border-dark)] bg-transparent text-[var(--color-muted-on-dark)] hover:text-white focus-visible:ring-[var(--color-primary-on-dark)]'
                  : isMatch
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary-deep)] focus-visible:ring-[var(--color-primary)]'
                    : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)] hover:text-[var(--color-charcoal)] focus-visible:ring-[var(--color-primary)]',
              )}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Prompt Input Form */}
      <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="ai-demo-prompt-input" className="sr-only">
          Sample AI prompt
        </label>
        <input
          id="ai-demo-prompt-input"
          type="text"
          value={promptInput}
          onChange={(e) => setPromptInput(e.target.value)}
          placeholder="Ask a sample workflow question..."
          className={cn(
            'min-h-[40px] min-w-0 flex-1 rounded-[var(--radius-xs)] border px-3 text-xs focus-visible:outline-none focus-visible:ring-2',
            isDark
              ? 'border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] text-white placeholder:text-[var(--color-muted)] focus-visible:ring-[var(--color-primary-on-dark)]'
              : 'border-[var(--color-border)] bg-white text-[var(--color-charcoal)] placeholder:text-[var(--color-muted)] focus-visible:ring-[var(--color-primary)]',
          )}
        />
        <button
          type="submit"
          disabled={isProcessing}
          className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-xs)] bg-[var(--color-primary)] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isProcessing ? 'Simulating...' : 'Run Prompt'}</span>
        </button>
      </form>

      {/* 4-Stage Pipeline */}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {aiWorkflowStages.map((stage, idx) => {
          const stepNum = idx + 1;
          const completed = activeStage >= stepNum;
          const current = isProcessing && activeStage === stepNum;

          return (
            <div
              key={stage.id}
              className={cn(
                'rounded-[var(--radius-xs)] border px-2.5 py-2 transition-colors',
                isDark
                  ? completed
                    ? 'border-[var(--color-primary-on-dark)] bg-[var(--color-charcoal-deep)]'
                    : 'border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)]/50 opacity-60'
                  : completed
                    ? 'border-[var(--color-success-border)] bg-[var(--color-primary-subtle)]'
                    : 'border-[var(--color-border)] bg-[var(--color-soft-white)] opacity-65',
              )}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={cn(
                    'font-mono text-[10px] font-semibold',
                    isDark ? 'text-[var(--color-primary-on-dark)]' : 'text-[var(--color-primary)]',
                  )}
                >
                  {stage.number}
                </span>
                {completed && (
                  <Check
                    className={cn(
                      'h-3 w-3',
                      isDark ? 'text-[var(--color-primary-on-dark)]' : 'text-[var(--color-primary)]',
                      current && !prefersReducedMotion && 'animate-pulse',
                    )}
                    aria-hidden="true"
                  />
                )}
              </div>
              <p
                className={cn(
                  'mt-1 text-[11px] font-medium leading-tight',
                  isDark ? 'text-white' : 'text-[var(--color-charcoal)]',
                )}
              >
                {stage.label}
              </p>
            </div>
          );
        })}
      </div>

      {/* Output Area */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeResult.id}-${activeResult.prompt}`}
          variants={panelSwitchVariants}
          initial={prefersReducedMotion ? false : 'initial'}
          animate="animate"
          exit={prefersReducedMotion ? undefined : 'exit'}
          transition={resolveTransition(arrryTransition, prefersReducedMotion)}
          className={cn(
            'mt-3 rounded-[var(--radius-xs)] border p-3.5',
            isDark
              ? 'border-[var(--color-primary)] bg-[var(--color-primary-deep)]/35'
              : 'border-[var(--color-success-border)] bg-[var(--color-primary-subtle)]',
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--color-primary-on-dark)]">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span className={isDark ? 'text-[var(--color-primary-on-dark)]' : 'text-[var(--color-primary-deep)]'}>
                {isProcessing ? 'Processing pipeline...' : activeResult.retrieval}
              </span>
            </div>
            <DemoStatus
              surface={surface}
              tone={isProcessing ? 'running' : 'success'}
              text={isProcessing ? 'Simulating stages' : 'Simulated locally'}
            />
          </div>
          <p
            className={cn(
              'mt-2 text-xs leading-relaxed',
              isDark ? 'text-white' : 'text-[var(--color-charcoal)]',
            )}
          >
            {isProcessing ? activeResult.reasoning : activeResult.response}
          </p>
        </motion.div>
      </AnimatePresence>
    </DemoContainer>
  );
}

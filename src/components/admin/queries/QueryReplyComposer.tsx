'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Eye,
  FileText,
  Italic,
  Link2,
  List,
  ListOrdered,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  renderReplyTemplate,
} from '@/lib/contact/template-helpers';
import { sendQueryReplyAction } from '@/lib/server/admin-queries-actions';
import type {
  ContactQueryRow,
  ContactReplyTemplateRow,
} from '@/lib/server/admin-queries';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/admin/ui/Toast';

const MAX_REPLY_CHARS = 20_000;

function makeSendKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `send-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function QueryReplyComposer({
  query,
  templates,
  defaultOpen = false,
  onSent,
}: {
  query: ContactQueryRow;
  templates: ContactReplyTemplateRow[];
  defaultOpen?: boolean;
  onSent: () => void;
}) {
  const { pushToast } = useToast();
  const toast = (title: string, variant: 'success' | 'error' | 'warning' | 'info' = 'info') =>
    pushToast({ title, variant });
  const storageKey = `arrry_query_draft_${query.id}`;
  const defaultSubject = `Re: Your ${query.service_name} Inquiry — ${query.reference_id} | ARRRY`;

  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [subject, setSubject] = useState(defaultSubject);
  const [bodyText, setBodyText] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [clientSendKey, setClientSendKey] = useState<string>(() => makeSendKey());
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Restore saved draft on mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as { subject?: string; bodyText?: string };
        if (parsed.subject) setSubject(parsed.subject);
        if (parsed.bodyText) setBodyText(parsed.bodyText);
      }
    } catch {
      // Ignore storage errors
    }
  }, [storageKey]);

  // Auto-save draft
  useEffect(() => {
    try {
      if (!bodyText.trim() && subject === defaultSubject) {
        window.localStorage.removeItem(storageKey);
      } else {
        window.localStorage.setItem(
          storageKey,
          JSON.stringify({ subject, bodyText }),
        );
      }
    } catch {
      // Ignore storage errors
    }
  }, [bodyText, subject, defaultSubject, storageKey]);

  // Warn before leaving with unsaved draft
  useEffect(() => {
    const hasUnsaved = bodyText.trim().length > 0;
    if (!hasUnsaved) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [bodyText]);

  const applyTemplate = (templateId: string) => {
    const tpl = templates.find((t) => t.id === templateId);
    if (!tpl) return;
    const firstName = query.full_name.trim().split(/\s+/)[0] || query.full_name;
    const vars = {
      clientName: query.full_name,
      firstName,
      serviceName: query.service_name,
      queryReference: query.reference_id,
      ownerName: 'Mohd Arif Ansari',
      websiteUrl: 'https://arrry.in',
    };
    setSubject(renderReplyTemplate(tpl.subject_template, vars));
    setBodyText(renderReplyTemplate(tpl.body_template, vars));
    toast(`Inserted "${tpl.title}" template`, 'info');
  };

  const insertFormatting = (prefix: string, suffix = '') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = bodyText.slice(start, end);
    const replacement = `${prefix}${selected || 'text'}${suffix}`;
    const next = bodyText.slice(0, start) + replacement + bodyText.slice(end);
    setBodyText(next.slice(0, MAX_REPLY_CHARS));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + (selected || 'text').length);
    });
  };

  const handleInsertLink = () => {
    const url = window.prompt('Enter HTTPS URL (e.g. https://arrry.in/work):', 'https://');
    if (!url) return;
    const trimmed = url.trim();
    if (!trimmed.startsWith('https://') && !trimmed.startsWith('http://')) {
      toast('Only http:// or https:// links are allowed.', 'error');
      return;
    }
    insertFormatting('', `${trimmed}`);
  };

  const handleSend = async () => {
    if (isSending) return;
    if (!subject.trim()) {
      setSendError('Please enter an email subject.');
      return;
    }
    if (!bodyText.trim()) {
      setSendError('Please write a message before sending.');
      return;
    }

    setSendError(null);
    setIsSending(true);
    try {
      const res = await sendQueryReplyAction({
        queryId: query.id,
        subject: subject.trim(),
        bodyText: bodyText.trim(),
        clientSendKey,
      });

      if (!res.ok) {
        setSendError(
          res.error ??
            'Email delivery failed. Your message has been preserved—you can retry sending.',
        );
        toast('Email delivery failed — message preserved', 'error');
        return;
      }

      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // Ignore
      }
      setBodyText('');
      setSubject(defaultSubject);
      setClientSendKey(makeSendKey());
      setShowPreview(false);
      toast('Email sent from contact@arrry.in', 'success');
      onSent();
    } catch (err) {
      setSendError(
        err instanceof Error ? err.message : 'Unable to send email right now.',
      );
      toast('Failed to send email', 'error');
    } finally {
      setIsSending(false);
    }
  };

  if (!isOpen) {
    return (
      <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4 flex items-center justify-between gap-3">
        <div className="text-sm text-[var(--color-slate)]">
          Reply directly from <span className="font-mono text-[var(--color-charcoal)]">contact@arrry.in</span>
        </div>
        <Button
          type="button"
          variant="primary"
          size="sm"
          leftIcon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={() => setIsOpen(true)}
        >
          Reply by Email
        </Button>
      </div>
    );
  }

  return (
    <div
      id="reply-composer"
      className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)] space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
        <h3 className="text-sm font-semibold text-[var(--color-charcoal)]">
          Compose Reply
        </h3>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
            <select
              aria-label="Insert quick reply template"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) applyTemplate(e.target.value);
                e.target.value = '';
              }}
              className="min-h-[34px] rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-2.5 text-xs text-[var(--color-charcoal)]"
            >
              <option value="">Insert Quick Reply Template...</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {sendError && (
        <div
          role="alert"
          className="rounded-[var(--radius-sm)] border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-3.5 py-2.5 text-xs text-[var(--color-danger)]"
        >
          {sendError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
        <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-3 py-2">
          <span className="text-[var(--color-muted)]">From: </span>
          <span className="font-mono font-medium text-[var(--color-charcoal)]">
            ARRRY &lt;contact@arrry.in&gt;
          </span>
        </div>
        <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-3 py-2">
          <span className="text-[var(--color-muted)]">To: </span>
          <span className="font-mono font-medium text-[var(--color-charcoal)]">
            {query.email}
          </span>
        </div>
      </div>

      <div>
        <label
          htmlFor="reply-subject"
          className="mb-1 block text-xs font-medium text-[var(--color-slate)]"
        >
          Subject
        </label>
        <input
          id="reply-subject"
          type="text"
          maxLength={240}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-charcoal)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
        />
      </div>

      {/* Formatting Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-[var(--radius-md)] border border-b-0 border-[var(--color-border)] bg-[var(--color-soft-white)] px-2.5 py-1.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => insertFormatting('**', '**')}
            aria-label="Bold"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded hover:bg-white text-[var(--color-charcoal)]"
          >
            <Bold className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => insertFormatting('*', '*')}
            aria-label="Italic"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded hover:bg-white text-[var(--color-charcoal)]"
          >
            <Italic className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => insertFormatting('\n- ', '')}
            aria-label="Bullet list"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded hover:bg-white text-[var(--color-charcoal)]"
          >
            <List className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => insertFormatting('\n1. ', '')}
            aria-label="Numbered list"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded hover:bg-white text-[var(--color-charcoal)]"
          >
            <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleInsertLink}
            aria-label="Insert HTTPS link"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded hover:bg-white text-[var(--color-charcoal)]"
          >
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowPreview((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-[var(--color-primary)] hover:bg-white cursor-pointer"
        >
          {showPreview ? (
            <>
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit</span>
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preview</span>
            </>
          )}
        </button>
      </div>

      {showPreview ? (
        <div className="rounded-b-[var(--radius-md)] border border-[var(--color-border)] bg-white p-5">
          <div className="border-b-2 border-[var(--color-primary)] pb-3 text-sm font-extrabold tracking-widest text-[var(--color-charcoal-deep)]">
            ARRRY
          </div>
          <div className="py-4 text-sm leading-relaxed text-[var(--color-charcoal)] whitespace-pre-wrap">
            {bodyText.trim() || 'Nothing to preview yet.'}
          </div>
          <div className="border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-muted)]">
            <div>ARRRY · arrry.in · contact@arrry.in</div>
            <div className="mt-0.5 font-mono text-[11px]">Ref: {query.reference_id}</div>
          </div>
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          rows={9}
          maxLength={MAX_REPLY_CHARS}
          aria-label="Email message body"
          placeholder="Write your response to the client..."
          value={bodyText}
          onChange={(e) => setBodyText(e.target.value)}
          className="w-full rounded-b-[var(--radius-md)] border border-[var(--color-border)] bg-white p-3.5 text-sm leading-relaxed text-[var(--color-charcoal)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="text-[11px] text-[var(--color-muted)]">
          {bodyText.length.toLocaleString()} / {MAX_REPLY_CHARS.toLocaleString()} chars · Draft auto-saved locally
        </span>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setShowPreview((p) => !p)}
          >
            {showPreview ? 'Back to Editor' : 'Preview'}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={isSending}
            disabled={isSending}
            leftIcon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={handleSend}
          >
            {isSending ? 'Sending...' : 'Send Email'}
          </Button>
        </div>
      </div>
    </div>
  );
}

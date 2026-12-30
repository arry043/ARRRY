'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { importTransactionsCsvAction } from '@/lib/server/admin-earnings';

const SAMPLE_CSV = [
  'external_transaction_id,transaction_date,transaction_type,commission_amount,currency,exchange_rate,base_currency,status,notes',
  'TXN-2026-001,2026-12-30T00:00:00Z,commission,25.00,USD,84.50,INR,confirmed,Sample verified commission',
].join('\n');

export function CsvImportForm({
  programs,
}: {
  programs: Array<{ id: string; name: string }>;
}) {
  const [isPending, startTransition] = useTransition();
  const [programId, setProgramId] = useState(programs[0]?.id ?? '');
  const [csvText, setCsvText] = useState('');
  const [summary, setSummary] = useState<{
    dryRun: boolean;
    totalRows: number;
    validCount: number;
    insertedCount: number;
    skippedDuplicateCount: number;
    errors: Array<{ row: number; message: string }>;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  function downloadSample() {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'arrry-earnings-import-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function runImport(dryRun: boolean) {
    setError(null);
    startTransition(async () => {
      try {
        const res = await importTransactionsCsvAction(csvText, programId, dryRun);
        setSummary(res);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Import failed.');
      }
    });
  }

  return (
    <div className="space-y-5 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--color-slate)]">
          Validate transactions with dry-run preview before committing to the database.
        </p>
        <Button type="button" variant="outline" size="sm" onClick={downloadSample}>
          Download Sample CSV
        </Button>
      </div>

      <FormField id="csv-prog" label="Default Affiliate Programme" required>
        <select
          id="csv-prog"
          value={programId}
          onChange={(e) => setProgramId(e.target.value)}
          className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-sm"
        >
          {programs.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </FormField>

      <FormField id="csv-file" label="Upload CSV File">
        <input
          id="csv-file"
          type="file"
          accept=".csv,text/csv"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (file) {
              setCsvText(await file.text());
            }
          }}
          className="block w-full text-sm text-[var(--color-slate)]"
        />
      </FormField>

      <FormField id="csv-raw" label="Or Paste CSV Data">
        <textarea
          id="csv-raw"
          rows={6}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          placeholder={SAMPLE_CSV}
          className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] p-3 font-mono text-xs"
        />
      </FormField>

      {error && (
        <div role="alert" className="rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-3 text-sm text-[var(--color-danger)]">
          {error}
        </div>
      )}

      {summary && (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4 text-sm space-y-2">
          <p className="font-semibold text-[var(--color-charcoal)]">
            {summary.dryRun ? 'Dry-Run Validation Preview' : 'Import Completed'}
          </p>
          <p className="text-xs text-[var(--color-slate)]">
            Total rows: {summary.totalRows} · Valid: {summary.validCount}
            {!summary.dryRun ? ` · Inserted: ${summary.insertedCount}` : ''} · Duplicates skipped: {summary.skippedDuplicateCount} · Errors: {summary.errors.length}
          </p>
          {summary.errors.length > 0 && (
            <ul className="list-disc pl-5 text-xs text-[var(--color-danger)]">
              {summary.errors.map((e, i) => (
                <li key={i}>Row {e.row}: {e.message}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-3">
        <Button type="button" variant="outline" isLoading={isPending} onClick={() => runImport(true)} disabled={!csvText.trim()}>
          Dry-Run Preview
        </Button>
        <Button type="button" variant="primary" isLoading={isPending} onClick={() => runImport(false)} disabled={!csvText.trim()}>
          Confirm &amp; Import
        </Button>
      </div>
    </div>
  );
}

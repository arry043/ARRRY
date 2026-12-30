'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FormField } from '@/components/ui/FormField';
import { createTransactionAction } from '@/lib/server/admin-earnings';

export function TransactionForm({
  programs,
  resources,
}: {
  programs: Array<{ id: string; name: string }>;
  resources: Array<{ id: string; title: string }>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [affiliateProgramId, setAffiliateProgramId] = useState(programs[0]?.id ?? '');
  const [resourceId, setResourceId] = useState('');
  const [externalTransactionId, setExternalTransactionId] = useState('');
  const [transactionType, setTransactionType] = useState('commission');
  const [commissionAmount, setCommissionAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [exchangeRate, setExchangeRate] = useState('84.50');
  const [exchangeRateSource, setExchangeRateSource] = useState('manual_rbi_ref');
  const [baseCurrency, setBaseCurrency] = useState('INR');
  const [status, setStatus] = useState('pending');
  const [notes, setNotes] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        await createTransactionAction({
          affiliateProgramId,
          resourceId: resourceId || null,
          externalTransactionId: externalTransactionId || null,
          transactionDate: new Date().toISOString(),
          transactionType,
          commissionAmount: Number(commissionAmount),
          currency,
          exchangeRate: Number(exchangeRate),
          exchangeRateSource: exchangeRateSource || null,
          baseCurrency,
          status,
          source: 'manual',
          notes: notes || null,
        });
        router.push('/admin/earnings');
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to record transaction.');
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5">
      {error && (
        <div role="alert" className="rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-3 text-sm text-[var(--color-danger)]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField id="tx-prog" label="Affiliate Programme" required>
          <select
            id="tx-prog"
            value={affiliateProgramId}
            onChange={(e) => setAffiliateProgramId(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-sm"
            required
          >
            {programs.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </FormField>

        <FormField id="tx-res" label="Resource (optional)">
          <select
            id="tx-res"
            value={resourceId}
            onChange={(e) => setResourceId(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-sm"
          >
            <option value="">None</option>
            {resources.map((r) => (
              <option key={r.id} value={r.id}>{r.title}</option>
            ))}
          </select>
        </FormField>

        <FormField id="tx-ext" label="External Transaction ID">
          <Input id="tx-ext" value={externalTransactionId} onChange={(e) => setExternalTransactionId(e.target.value)} />
        </FormField>

        <FormField id="tx-type" label="Type">
          <select
            id="tx-type"
            value={transactionType}
            onChange={(e) => setTransactionType(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-sm"
          >
            <option value="commission">Commission</option>
            <option value="bonus">Bonus</option>
            <option value="adjustment">Adjustment</option>
            <option value="reversal">Reversal</option>
          </select>
        </FormField>

        <FormField id="tx-amt" label="Commission Amount" required>
          <Input id="tx-amt" type="number" step="0.01" value={commissionAmount} onChange={(e) => setCommissionAmount(e.target.value)} required />
        </FormField>

        <FormField id="tx-cur" label="Original Currency (ISO 4217)" required>
          <Input id="tx-cur" maxLength={3} value={currency} onChange={(e) => setCurrency(e.target.value.toUpperCase())} required />
        </FormField>

        <FormField id="tx-fx" label="Exchange Rate to Base" required>
          <Input id="tx-fx" type="number" step="0.000001" value={exchangeRate} onChange={(e) => setExchangeRate(e.target.value)} required />
        </FormField>

        <FormField id="tx-base-cur" label="Base Reporting Currency" required>
          <Input id="tx-base-cur" maxLength={3} value={baseCurrency} onChange={(e) => setBaseCurrency(e.target.value.toUpperCase())} required />
        </FormField>

        <FormField id="tx-fx-src" label="Exchange Rate Source">
          <Input id="tx-fx-src" value={exchangeRateSource} onChange={(e) => setExchangeRateSource(e.target.value)} />
        </FormField>

        <FormField id="tx-status" label="Status">
          <select
            id="tx-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-sm"
          >
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="rejected">Rejected</option>
            <option value="reversed">Reversed</option>
          </select>
        </FormField>

        <div className="md:col-span-2">
          <FormField id="tx-notes" label="Private Notes">
            <Input id="tx-notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </FormField>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" isLoading={isPending}>
          Record Transaction
        </Button>
      </div>
    </form>
  );
}

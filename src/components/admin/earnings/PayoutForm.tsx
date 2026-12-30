'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FormField } from '@/components/ui/FormField';
import { createPayoutAction } from '@/lib/server/admin-earnings';

export function PayoutForm({
  programs,
  unsettledTransactions,
}: {
  programs: Array<{ id: string; name: string }>;
  unsettledTransactions: Array<{
    id: string;
    programName: string;
    externalTransactionId: string | null;
    baseCurrencyAmount: number;
    baseCurrency: string;
  }>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [affiliateProgramId, setAffiliateProgramId] = useState(programs[0]?.id ?? '');
  const [externalPayoutReference, setExternalPayoutReference] = useState('');
  const [grossAmount, setGrossAmount] = useState('');
  const [fees, setFees] = useState('0');
  const [withholdingAmount, setWithholdingAmount] = useState('0');
  const [currency, setCurrency] = useState('INR');
  const [exchangeRate, setExchangeRate] = useState('1');
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [status, setStatus] = useState('received');
  const [selectedTxIds, setSelectedTxIds] = useState<string[]>([]);

  function toggleTx(id: string) {
    setSelectedTxIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        const allocations = unsettledTransactions
          .filter((t) => selectedTxIds.includes(t.id))
          .map((t) => ({
            transactionId: t.id,
            allocatedBaseAmount: t.baseCurrencyAmount,
          }));

        await createPayoutAction(
          {
            affiliateProgramId,
            externalPayoutReference: externalPayoutReference || null,
            payoutDate: new Date().toISOString(),
            grossAmount: Number(grossAmount),
            fees: Number(fees),
            withholdingAmount: Number(withholdingAmount),
            currency,
            exchangeRate: Number(exchangeRate),
            baseCurrency: 'INR',
            paymentMethod,
            status,
          },
          allocations,
        );
        router.push('/admin/payouts');
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to record payout.');
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5">
      {error && (
        <div role="alert" className="rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-3 text-sm text-[var(--color-danger)]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField id="pay-prog" label="Affiliate Programme" required>
          <select
            id="pay-prog"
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

        <FormField id="pay-ref" label="External Payout Reference">
          <Input id="pay-ref" value={externalPayoutReference} onChange={(e) => setExternalPayoutReference(e.target.value)} />
        </FormField>

        <FormField id="pay-gross" label="Gross Amount" required>
          <Input id="pay-gross" type="number" step="0.01" value={grossAmount} onChange={(e) => setGrossAmount(e.target.value)} required />
        </FormField>

        <div className="grid grid-cols-2 gap-2">
          <FormField id="pay-fees" label="Fees">
            <Input id="pay-fees" type="number" step="0.01" value={fees} onChange={(e) => setFees(e.target.value)} />
          </FormField>
          <FormField id="pay-wh" label="Withholding">
            <Input id="pay-wh" type="number" step="0.01" value={withholdingAmount} onChange={(e) => setWithholdingAmount(e.target.value)} />
          </FormField>
        </div>

        <FormField id="pay-cur" label="Currency" required>
          <Input id="pay-cur" maxLength={3} value={currency} onChange={(e) => setCurrency(e.target.value.toUpperCase())} required />
        </FormField>

        <FormField id="pay-fx" label="Exchange Rate to INR" required>
          <Input id="pay-fx" type="number" step="0.000001" value={exchangeRate} onChange={(e) => setExchangeRate(e.target.value)} required />
        </FormField>

        <FormField id="pay-method" label="Payment Method">
          <Input id="pay-method" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} />
        </FormField>

        <FormField id="pay-status" label="Status">
          <select
            id="pay-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-sm"
          >
            <option value="expected">Expected</option>
            <option value="processing">Processing</option>
            <option value="received">Received</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
            <option value="reversed">Reversed</option>
          </select>
        </FormField>
      </div>

      {unsettledTransactions.length > 0 && (
        <div className="space-y-2 border-t border-[var(--color-border)] pt-4">
          <h3 className="text-sm font-semibold text-[var(--color-charcoal)]">
            Reconcile Confirmed Transactions
          </h3>
          <ul className="space-y-2">
            {unsettledTransactions.map((t) => (
              <li key={t.id} className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-3 py-2 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedTxIds.includes(t.id)}
                    onChange={() => toggleTx(t.id)}
                    className="h-4 w-4 accent-[var(--color-primary)]"
                  />
                  <span>{t.programName} · {t.externalTransactionId ?? t.id.slice(0, 8)}</span>
                </label>
                <span className="font-mono font-semibold">
                  {t.baseCurrency} {t.baseCurrencyAmount.toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex justify-end">
        <Button type="submit" variant="primary" isLoading={isPending}>
          Record Payout
        </Button>
      </div>
    </form>
  );
}

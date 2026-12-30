'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { createCampaignAction } from '@/lib/server/admin-v2-ops';

export function CampaignForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [utmSource, setUtmSource] = useState('linkedin');
  const [utmMedium, setUtmMedium] = useState('social');
  const [utmCampaign, setUtmCampaign] = useState('');
  const [destinationPath, setDestinationPath] = useState('/resources');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        await createCampaignAction({
          name,
          slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
          utmSource,
          utmMedium,
          utmCampaign: utmCampaign || slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
          destinationPath,
          status: 'active',
          notes,
        });
        router.push('/admin/campaigns');
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create campaign');
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField id="cmp-name" label="Campaign Name" required>
          <Input id="cmp-name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Q1 Developer Stack LinkedIn" />
        </FormField>
        <FormField id="cmp-slug" label="Slug" required>
          <Input id="cmp-slug" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="q1-dev-stack-linkedin" />
        </FormField>
        <FormField id="cmp-src" label="utm_source" required>
          <Input id="cmp-src" value={utmSource} onChange={(e) => setUtmSource(e.target.value)} required />
        </FormField>
        <FormField id="cmp-med" label="utm_medium" required>
          <Input id="cmp-med" value={utmMedium} onChange={(e) => setUtmMedium(e.target.value)} required />
        </FormField>
        <FormField id="cmp-camp" label="utm_campaign" required>
          <Input id="cmp-camp" value={utmCampaign} onChange={(e) => setUtmCampaign(e.target.value)} required placeholder="q1_dev_stack" />
        </FormField>
        <FormField id="cmp-dest" label="Destination Path" required>
          <Input id="cmp-dest" value={destinationPath} onChange={(e) => setDestinationPath(e.target.value)} required placeholder="/resources" />
        </FormField>
      </div>
      <FormField id="cmp-notes" label="Notes">
        <Input id="cmp-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional campaign notes" />
      </FormField>
      {error && (
        <div role="alert" className="rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-3 text-sm text-[var(--color-danger)]">
          {error}
        </div>
      )}
      <div className="flex justify-end">
        <Button type="submit" variant="primary" isLoading={isPending}>
          Create Campaign
        </Button>
      </div>
    </form>
  );
}

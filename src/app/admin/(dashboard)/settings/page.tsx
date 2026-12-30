import { revalidatePath } from 'next/cache';
import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FormField } from '@/components/ui/FormField';
import { requireAdmin } from '@/lib/server/admin-auth';
import {
  getAdminSettingsAndLogs,
  updateResourceSettingsAction,
} from '@/lib/server/admin-v2-ops';
import { getResourcesFeatureConfig } from '@/lib/supabase/config';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  await requireAdmin();
  const { settings } = await getAdminSettingsAndLogs(1);
  const features = getResourcesFeatureConfig();

  async function saveSettings(formData: FormData) {
    'use server';
    await updateResourceSettingsAction({
      defaultReportingCurrency: String(formData.get('currency') ?? 'INR'),
      ownerTimezone: String(formData.get('timezone') ?? 'Asia/Kolkata'),
      reviewIntervalDays: Number(formData.get('reviewIntervalDays') ?? 90),
      analyticsRetentionDays: Number(formData.get('analyticsRetentionDays') ?? 365),
      offerExpiryReminderDays: Number(formData.get('offerExpiryReminderDays') ?? 7),
      defaultListingSort: (String(formData.get('defaultListingSort') ?? 'recommended') as
        | 'recommended'
        | 'recent'
        | 'updated'
        | 'alpha'),
      disclosureSummary: String(formData.get('disclosureSummary') ?? ''),
      linkHealthCheckIntervalHours: Number(formData.get('linkHealthInterval') ?? 168),
    });
    revalidatePath('/admin/settings');
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Settings & System Status"
        description="Configure reporting defaults and review environment-enforced feature controls."
      />

      <div className="grid grid-cols-1 gap-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5 sm:grid-cols-4">
        <div>
          <p className="text-xs text-[var(--color-slate)]">Authentication</p>
          <div className="mt-1"><Badge variant="success">Email OTP-Only</Badge></div>
        </div>
        <div>
          <p className="text-xs text-[var(--color-slate)]">Resources Module</p>
          <div className="mt-1">
            <Badge variant={features.resourcesEnabled ? 'primary' : 'neutral'}>
              {features.resourcesEnabled ? 'Enabled (Env)' : 'Disabled (Env)'}
            </Badge>
          </div>
        </div>
        <div>
          <p className="text-xs text-[var(--color-slate)]">Affiliate Links</p>
          <div className="mt-1">
            <Badge variant={features.affiliateLinksEnabled ? 'primary' : 'neutral'}>
              {features.affiliateLinksEnabled ? 'Enabled (Env)' : 'Disabled (Env)'}
            </Badge>
          </div>
        </div>
        <div>
          <p className="text-xs text-[var(--color-slate)]">Analytics Collection</p>
          <div className="mt-1">
            <Badge variant={features.analyticsEnabled ? 'primary' : 'neutral'}>
              {features.analyticsEnabled ? 'Enabled (Env)' : 'Disabled (Env)'}
            </Badge>
          </div>
        </div>
      </div>

      <form action={saveSettings} className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField id="set-cur" label="Default Reporting Currency">
            <Input id="set-cur" name="currency" maxLength={3} defaultValue={settings?.default_reporting_currency ?? 'INR'} />
          </FormField>
          <FormField id="set-tz" label="Owner Timezone">
            <Input id="set-tz" name="timezone" defaultValue={settings?.owner_timezone ?? 'Asia/Kolkata'} />
          </FormField>
          <FormField id="set-rev" label="Resource Review Interval (Days)">
            <Input id="set-rev" name="reviewIntervalDays" type="number" defaultValue={settings?.review_interval_days ?? 90} />
          </FormField>
          <FormField id="set-ret" label="Analytics Retention (Days)">
            <Input id="set-ret" name="analyticsRetentionDays" type="number" defaultValue={settings?.analytics_retention_days ?? 365} />
          </FormField>
          <FormField id="set-rem" label="Offer Expiry Reminder (Days)">
            <Input id="set-rem" name="offerExpiryReminderDays" type="number" defaultValue={settings?.offer_expiry_reminder_days ?? 7} />
          </FormField>
          <FormField id="set-lh" label="Link Health Interval (Hours)">
            <Input id="set-lh" name="linkHealthInterval" type="number" defaultValue={settings?.link_health_check_interval_hours ?? 168} />
          </FormField>
          <FormField id="set-sort" label="Default Public Listing Sort">
            <select
              id="set-sort"
              name="defaultListingSort"
              defaultValue={settings?.default_listing_sort ?? 'recommended'}
              className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-sm"
            >
              <option value="recommended">Recommended</option>
              <option value="recent">Recently Added</option>
              <option value="updated">Recently Updated</option>
              <option value="alpha">Alphabetical</option>
            </select>
          </FormField>
          <FormField id="set-disc" label="Disclosure Summary">
            <Input id="set-disc" name="disclosureSummary" defaultValue={settings?.disclosure_summary ?? ''} />
          </FormField>
        </div>
        <div className="flex justify-end">
          <Button type="submit" variant="primary">Save Settings</Button>
        </div>
      </form>
    </div>
  );
}

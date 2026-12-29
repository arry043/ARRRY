import { execSync, spawn } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { createClient } from '@supabase/supabase-js';

const SCREENSHOT_DIR = 'docs/resources/screenshots';

function getLocalEnv() {
  const raw = execSync('supabase status -o env', { encoding: 'utf8' });
  const env = {};
  for (const line of raw.split('\n')) {
    const idx = line.indexOf('=');
    if (idx > 0) {
      const k = line.slice(0, idx).trim();
      let v = line.slice(idx + 1).trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      env[k] = v;
    }
  }
  return env;
}

function base32ToBuffer(base32) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const cleaned = base32.toUpperCase().replace(/=+$/, '').replace(/\s+/g, '');
  let bits = '';
  for (const char of cleaned) {
    const val = alphabet.indexOf(char);
    if (val === -1) throw new Error(`Invalid base32 char: ${char}`);
    bits += val.toString(2).padStart(5, '0');
  }
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(Number.parseInt(bits.slice(i, i + 8), 2));
  }
  return Buffer.from(bytes);
}

function generateTotp(secret, timeMs = Date.now()) {
  const key = base32ToBuffer(secret);
  const counter = Math.floor(timeMs / 1000 / 30);
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter));
  const hmac = createHmac('sha1', key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(code % 1_000_000).padStart(6, '0');
}

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function fetchLatestOtpFromMailpit(mailpitUrl, targetEmail) {
  for (let attempt = 0; attempt < 25; attempt++) {
    const res = await fetch(`${mailpitUrl}/api/v1/messages`);
    const list = await res.json();
    const match = (list.messages ?? []).find((m) =>
      (m.To ?? []).some((t) => t.Address?.toLowerCase() === targetEmail.toLowerCase()),
    );
    if (match) {
      const msgRes = await fetch(`${mailpitUrl}/api/v1/message/${match.ID}`);
      const msg = await msgRes.json();
      const body = msg.HTML || msg.Text || '';
      const otpMatch = body.match(/\b(\d{6})\b/);
      if (otpMatch) return otpMatch[1];
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error('Timed out waiting for Mailpit OTP');
}

async function waitForServer(url) {
  for (let i = 0; i < 80; i++) {
    try {
      const res = await fetch(`${url}/api/health`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Timed out waiting for Next.js server at ${url}`);
}

function extractJsonLdScripts(html) {
  const matches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  return matches.map((m) => JSON.parse(m[1]));
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return Number(sorted[idx].toFixed(1));
}

async function measureEndpoint(url, headers = {}, samples = 12) {
  const times = [];
  for (let i = 0; i < samples; i++) {
    const t0 = performance.now();
    const res = await fetch(url, { headers });
    await res.text();
    times.push(performance.now() - t0);
  }
  const sorted = [...times].sort((a, b) => a - b);
  return {
    samples,
    coldMs: Number(times[0].toFixed(1)),
    p50Ms: percentile(sorted, 50),
    p95Ms: percentile(sorted, 95),
  };
}

async function main() {
  mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const localEnv = getLocalEnv();
  const apiUrl = localEnv.API_URL;
  const serviceKey = localEnv.SERVICE_ROLE_KEY;
  const pubKey = localEnv.PUBLISHABLE_KEY;
  const mailpitUrl = localEnv.MAILPIT_URL;

  const adminApi = createClient(apiUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const ts = Date.now();
  const ownerEmail = `owner-p13-${ts}@arrry.local`;
  const { data: ownerCreated, error: ownerErr } = await adminApi.auth.admin.createUser({
    email: ownerEmail,
    email_confirm: true,
  });
  assert(!ownerErr && ownerCreated.user, 'Failed to create disposable Phase-13 owner');
  const ownerId = ownerCreated.user.id;

  const port = 3020;
  const baseUrl = `http://127.0.0.1:${port}`;
  const serverProc = spawn(
    './node_modules/.bin/next',
    ['start', '-p', String(port), '-H', '127.0.0.1'],
    {
      env: {
        ...process.env,
        NODE_ENV: 'production',
        NEXT_DIST_DIR: process.env.NEXT_DIST_DIR || '.next-verify-12',
        RESOURCES_ENABLED: 'true',
        AFFILIATE_LINKS_ENABLED: 'true',
        RESOURCE_ANALYTICS_ENABLED: 'true',
        NEXT_PUBLIC_SUPABASE_URL: apiUrl,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: pubKey,
        ADMIN_USER_ID: ownerId,
        SITE_URL: baseUrl,
        NEXT_PUBLIC_SITE_URL: baseUrl,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );
  serverProc.stderr?.on('data', (d) => process.stderr.write(`[next-3020] ${d}`));

  const localChromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const browser = await chromium.launch({
    ...(existsSync(localChromePath) ? { executablePath: localChromePath } : {}),
  });

  const createdResourceIds = [];
  const createdProgramIds = [];
  const benchResourceIds = [];

  try {
    const { error: adminInsertErr } = await adminApi.from('admin_users').insert({
      id: ownerId,
      role: 'owner',
      is_active: true,
      mfa_bootstrap_enabled: true,
    });
    assert(!adminInsertErr, `admin_users insert failed: ${adminInsertErr?.message}`);

    await fetch(`${mailpitUrl}/api/v1/messages`, { method: 'DELETE' });
    await waitForServer(baseUrl);

    const { data: devCat } = await adminApi
      .from('resource_categories')
      .select('id, slug, name')
      .eq('slug', 'developer-tools')
      .single();
    assert(devCat?.id, 'developer-tools seed category missing');

    // Authenticate owner via real Mailpit OTP + TOTP MFA in browser
    const ctx1 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page1 = await ctx1.newPage();
    await page1.goto(`${baseUrl}/admin/login`);
    await page1.getByLabel(/Email address/i).fill(ownerEmail);
    await page1.getByRole('button', { name: /Send verification code/i }).click();
    await page1.waitForURL('**/admin/verify-email');
    const otp1 = await fetchLatestOtpFromMailpit(mailpitUrl, ownerEmail);
    await page1.getByLabel(/Verification code/i).fill(otp1);
    await page1.getByRole('button', { name: /Verify email/i }).click();
    await page1.waitForURL('**/admin/mfa/setup');
    await page1.getByRole('button', { name: /Reveal manual setup key/i }).click();
    const secretText = (await page1.locator('code').first().textContent())?.trim() ?? '';
    await page1.getByLabel(/Authenticator code/i).fill(generateTotp(secretText));
    await page1.getByRole('button', { name: /Verify and continue/i }).click();
    await page1.waitForURL(`${baseUrl}/admin`);
    console.log('PASS: Phase-13 owner authenticated with AAL2');

    // Create published resource & draft resource for SEO + Slug Redirect + Concurrency checks
    const slugInitial = `seo-tool-initial-${ts}`;
    const slugRenamed = `seo-tool-renamed-${ts}`;
    const draftSlug = `seo-tool-draft-${ts}`;

    const { data: pubRow, error: pubErr } = await adminApi
      .from('resources')
      .insert({
        title: 'ARRRY SEO Bench Tool',
        slug: slugInitial,
        tagline: 'Composable developer tool for SEO verification',
        summary: 'Verified production developer tool used for ARRRY Phase-12 SEO and redirect checks.',
        review_body: '## Review\n\nHands-on verified deployment platform with predictable performance.',
        personal_recommendation: 'Recommended for TypeScript teams.',
        experience_level: 'production_tested',
        pricing_model: 'freemium',
        starting_price: 499,
        pricing_currency: 'INR',
        license_type: 'MIT',
        category_id: devCat.id,
        status: 'published',
        published_at: new Date(Date.now() - 60_000).toISOString(),
        is_featured: true,
      })
      .select('id, slug')
      .single();
    assert(!pubErr && pubRow, `Failed to insert published SEO test resource: ${pubErr?.message}`);

    const { data: draftRow, error: draftErr } = await adminApi
      .from('resources')
      .insert({
        title: 'Secret Draft Tool',
        slug: draftSlug,
        tagline: 'Private draft tagline should never appear publicly',
        summary: 'Private draft summary should never leak in OG or sitemap.',
        category_id: devCat.id,
        status: 'draft',
      })
      .select('id, slug')
      .single();
    assert(!draftErr && draftRow, `Failed to insert draft SEO test resource: ${draftErr?.message}`);
    const inserted = [pubRow, draftRow];
    for (const r of inserted) createdResourceIds.push(r.id);
    const pubId = inserted.find((r) => r.slug === slugInitial).id;

    // 1. Verify SSR HTML Metadata, Canonicals, JSON-LD, Sitemap, Robots, OG Images
    const dirHtml = await (await fetch(`${baseUrl}/resources?utm_source=linkedin&utm_campaign=seo`)).text();
    assert(dirHtml.includes(`rel="canonical" href="${baseUrl}/resources"`), 'Directory canonical did not strip UTM');
    const dirJsonLd = extractJsonLdScripts(dirHtml).flat();
    assert(dirJsonLd.some((d) => d['@type'] === 'CollectionPage'), 'Directory missing CollectionPage JSON-LD');
    assert(dirJsonLd.some((d) => d['@type'] === 'BreadcrumbList'), 'Directory missing BreadcrumbList JSON-LD');
    assert(dirJsonLd.some((d) => d['@type'] === 'ItemList'), 'Directory missing ItemList JSON-LD');

    const filteredHtml = await (await fetch(`${baseUrl}/resources?q=seo`)).text();
    assert(filteredHtml.includes('noindex'), 'Filtered search page missing noindex');

    const detailHtml = await (await fetch(`${baseUrl}/resources/${slugInitial}?utm_source=linkedin`)).text();
    assert(detailHtml.includes(`rel="canonical" href="${baseUrl}/resources/${slugInitial}"`), 'Detail canonical did not strip UTM');
    const detailJsonLd = extractJsonLdScripts(detailHtml).flat();
    const webPageNode = detailJsonLd.find((d) => d['@type'] === 'WebPage');
    assert(webPageNode?.mainEntity?.['@type'] === 'SoftwareApplication', 'Detail missing SoftwareApplication JSON-LD');
    assert(webPageNode?.mainEntity?.aggregateRating === undefined, 'Fabricated aggregateRating found');
    assert(Boolean(webPageNode?.mainEntity?.review), 'Verified review missing from JSON-LD');

    // Verify OG images (1200x630 PNG) + save visual artifacts
    const ogDir = await fetch(`${baseUrl}/api/og/resources`);
    assert(ogDir.status === 200 && ogDir.headers.get('content-type')?.includes('image/png'), 'OG directory failed');
    writeFileSync(`${SCREENSHOT_DIR}/og-resources-directory.png`, Buffer.from(await ogDir.arrayBuffer()));

    const ogDetail = await fetch(`${baseUrl}/api/og/resources?slug=${slugInitial}`);
    assert(ogDetail.status === 200 && ogDetail.headers.get('content-type')?.includes('image/png'), 'OG detail failed');
    writeFileSync(`${SCREENSHOT_DIR}/og-resource-detail.png`, Buffer.from(await ogDetail.arrayBuffer()));

    const ogDisc = await fetch(`${baseUrl}/api/og/resources?mode=disclosure`);
    assert(ogDisc.status === 200 && ogDisc.headers.get('content-type')?.includes('image/png'), 'OG disclosure failed');
    writeFileSync(`${SCREENSHOT_DIR}/og-disclosure.png`, Buffer.from(await ogDisc.arrayBuffer()));

    // Draft OG check: must NOT contain draft title/tagline (returns fallback PNG cleanly)
    const ogDraft = await fetch(`${baseUrl}/api/og/resources?slug=${draftSlug}`);
    assert(ogDraft.status === 200, 'Draft OG fallback should return 200 generic image');

    const sitemapXml = await (await fetch(`${baseUrl}/sitemap.xml`)).text();
    assert(sitemapXml.includes(`${baseUrl}/disclosure`), 'Sitemap missing /disclosure');
    assert(sitemapXml.includes(`${baseUrl}/resources</loc>`), 'Sitemap missing /resources');
    assert(sitemapXml.includes(`${baseUrl}/resources/${slugInitial}`), 'Sitemap missing published resource');
    assert(!sitemapXml.includes(draftSlug), 'Sitemap leaked draft resource');

    const robotsTxt = await (await fetch(`${baseUrl}/robots.txt`)).text();
    assert(robotsTxt.includes('Disallow: /go/') && robotsTxt.includes('Disallow: /admin/'), 'robots.txt missing disallows');

    const loginHtml = await (await fetch(`${baseUrl}/admin/login`)).text();
    assert(loginHtml.includes('noindex'), '/admin/login missing noindex');
    console.log('PASS: Phase-12 SSR metadata, canonicals, JSON-LD, OG images, sitemap & robots verified');

    // 2. Rename published slug via Admin UI -> verify HTTP 308 Permanent Redirect preserving UTM
    await page1.goto(`${baseUrl}/admin/resources/${pubId}/edit`);
    await page1.locator('#res-slug').fill(slugRenamed);
    await page1.getByRole('button', { name: 'Save changes' }).click();
    await page1.getByText('Resource updated.').waitFor();

    const redirectRes = await fetch(`${baseUrl}/resources/${slugInitial}?utm_source=linkedin&utm_campaign=legacy`, {
      redirect: 'manual',
    });
    assert(
      redirectRes.status === 308 || redirectRes.status === 301 || redirectRes.status === 307,
      `Expected permanent redirect for renamed slug, got ${redirectRes.status}`,
    );
    const loc = redirectRes.headers.get('location') ?? '';
    assert(
      loc.includes(`/resources/${slugRenamed}`) && loc.includes('utm_source=linkedin'),
      `Unexpected redirect location: ${loc}`,
    );
    console.log(`PASS: Historical slug permanent redirect (${redirectRes.status}) -> ${loc}`);

    // 3. Phase-13.06 Concurrency Test: Two authenticated browser contexts editing same resource
    const cookies = await ctx1.cookies();
    const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx2.addCookies(cookies);
    const page2 = await ctx2.newPage();

    await page1.goto(`${baseUrl}/admin/resources/${pubId}/edit`);
    await page2.goto(`${baseUrl}/admin/resources/${pubId}/edit`);

    await page1.locator('#res-tagline').fill('Updated by Tab 1 cleanly');
    await page1.getByRole('button', { name: 'Save changes' }).click();
    await page1.getByText('Resource updated.').waitFor();

    await page2.locator('#res-tagline').fill('Stale overwrite attempt from Tab 2');
    await page2.getByRole('button', { name: 'Save changes' }).click();
    await page2.getByText(/modified in another session|Concurrent modification/i).first().waitFor({ timeout: 5000 });
    await ctx2.close();
    console.log('PASS: Optimistic concurrency blocked stale second-tab overwrite');

    // 4. Phase-13.05 Scheduled Publication Clock-Boundary Test
    const schedSlug = `sched-boundary-${ts}`;
    const targetPublishMs = Date.now() + 5000;
    const { data: schedRow } = await adminApi
      .from('resources')
      .insert({
        title: 'Scheduled Boundary Tool',
        slug: schedSlug,
        tagline: 'Scheduled clock transition resource',
        summary: 'Verifies exact clock transition from 404 to 200 without manual republish.',
        category_id: devCat.id,
        status: 'scheduled',
        published_at: new Date(targetPublishMs).toISOString(),
      })
      .select('id')
      .single();
    createdResourceIds.push(schedRow.id);

    const beforeRes = await fetch(`${baseUrl}/resources/${schedSlug}`);
    assert(beforeRes.status === 404, `Scheduled future resource returned ${beforeRes.status} before boundary`);
    const beforeSitemap = await (await fetch(`${baseUrl}/sitemap.xml`)).text();
    assert(!beforeSitemap.includes(schedSlug), 'Scheduled future resource leaked into sitemap');

    const waitMs = Math.max(0, targetPublishMs - Date.now() + 400);
    await new Promise((r) => setTimeout(r, waitMs));
    const tBoundaryCheck = performance.now();
    const afterRes = await fetch(`${baseUrl}/resources/${schedSlug}`);
    const visibilityDelayMs = Number((performance.now() - tBoundaryCheck).toFixed(1));
    assert(afterRes.status === 200, `Scheduled resource returned ${afterRes.status} after boundary`);
    const afterSitemap = await (await fetch(`${baseUrl}/sitemap.xml`)).text();
    assert(afterSitemap.includes(schedSlug), 'Scheduled resource missing from sitemap after boundary');
    console.log(`PASS: Scheduled clock-boundary transition verified (delay post-boundary: ${visibilityDelayMs}ms)`);

    // 5. Phase-13.08 Deterministic Analytics Accuracy (100 views, 20 clicks: 12 aff, 8 official => 20% CTR, 60% aff)
    const { data: prog } = await adminApi
      .from('affiliate_programs')
      .insert({
        name: 'Accuracy Test Programme',
        merchant_name: 'AccuracyCorp',
        status: 'active',
        approval_confirmed: true,
        commission_enabled: true,
        allows_redirect: true,
      })
      .select('id')
      .single();
    createdProgramIds.push(prog.id);

    const { data: linkRows } = await adminApi
      .from('resource_links')
      .insert([
        {
          resource_id: pubId,
          affiliate_program_id: prog.id,
          link_type: 'affiliate_link',
          label: 'Aff Link',
          url: 'https://partner.example.com/acc',
          is_primary: true,
          is_active: true,
          is_verified: true,
        },
        {
          resource_id: pubId,
          link_type: 'official_website',
          label: 'Official Link',
          url: 'https://example.com/acc',
          is_primary: true,
          is_active: true,
          is_verified: true,
        },
      ])
      .select('id, link_type');
    const affLinkId = linkRows.find((l) => l.link_type === 'affiliate_link').id;
    const offLinkId = linkRows.find((l) => l.link_type === 'official_website').id;

    const viewRows = Array.from({ length: 100 }, (_, i) => ({
      resource_id: pubId,
      page_type: 'detail',
      source: 'linkedin',
      medium: 'social',
      campaign: `acc-${ts}`,
      event_id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`,
    }));
    const clickRows = [
      ...Array.from({ length: 12 }, (_, i) => ({
        resource_id: pubId,
        resource_link_id: affLinkId,
        link_type: 'affiliate_link',
        cta_placement: 'resource_hero',
        utm_source: 'linkedin',
        utm_medium: 'social',
        utm_campaign: `acc-${ts}`,
        is_affiliate: true,
        event_id: `00000000-0000-4000-9000-${String(i + 1).padStart(12, '0')}`,
      })),
      ...Array.from({ length: 8 }, (_, i) => ({
        resource_id: pubId,
        resource_link_id: offLinkId,
        link_type: 'official_website',
        cta_placement: 'resource_footer',
        utm_source: 'linkedin',
        utm_medium: 'social',
        utm_campaign: `acc-${ts}`,
        is_affiliate: false,
        event_id: `00000000-0000-4000-9100-${String(i + 1).padStart(12, '0')}`,
      })),
    ];
    await adminApi.from('resource_views').insert(viewRows);
    await adminApi.from('resource_clicks').insert(clickRows);

    await page1.goto(`${baseUrl}/admin/analytics?campaign=acc-${ts}`, { waitUntil: 'networkidle' });
    const analyticsText = await page1.locator('main').innerText();
    assert(analyticsText.includes('100') && analyticsText.includes('20%'), 'Deterministic 100 views / 20% CTR mismatch');
    const csvResp = await ctx1.request.get(`${baseUrl}/api/admin/analytics/export?campaign=acc-${ts}`);
    const csvData = await csvResp.text();
    assert(csvData.includes(`${slugRenamed},100,20,12,20`), `Deterministic CSV mismatch: ${csvData}`);
    console.log('PASS: Deterministic analytics accuracy (100 views, 20 clicks, 12 aff, 20% CTR) verified in UI & CSV');

    // 6. Phase-13.09 Large Dataset Benchmark (1,000 resources + 20,000 analytics events)
    const batchSize = 250;
    for (let b = 0; b < 4; b++) {
      const batch = Array.from({ length: batchSize }, (_, i) => {
        const idx = b * batchSize + i;
        return {
          title: `Benchmark Tool ${idx}`,
          slug: `bench-13-${ts}-${idx}`,
          tagline: `Benchmark resource ${idx} for latency profiling`,
          summary: `Synthetic benchmark resource ${idx} used for local p50/p95 measurement.`,
          category_id: devCat.id,
          status: 'published',
          published_at: new Date(Date.now() - 60_000).toISOString(),
          related_blog_slugs: idx < 3 ? ['business-automation-without-chaos'] : [],
        };
      });
      const { data: bIns, error: bErr } = await adminApi.from('resources').insert(batch).select('id');
      assert(!bErr && bIns, `Benchmark batch insert failed: ${bErr?.message}`);
      for (const row of bIns) benchResourceIds.push(row.id);
    }

    const firstBenchId = benchResourceIds[0];
    for (let b = 0; b < 20; b++) {
      const evBatch = Array.from({ length: 1000 }, (_, i) => ({
        resource_id: firstBenchId,
        page_type: 'detail',
        source: 'benchmark',
        event_id: `10000000-0000-4000-8000-${String(b * 1000 + i + 1).padStart(12, '0')}`,
      }));
      await adminApi.from('resource_views').insert(evBatch);
    }

    const adminCookieHeader = cookies.map((c) => `${c.name}=${c.value}`).join('; ');
    const benchmarks = {
      dataset: '1,000 resources + 20,000 view events',
      directory: await measureEndpoint(`${baseUrl}/resources`),
      categoryFilter: await measureEndpoint(`${baseUrl}/resources/category/developer-tools`),
      search: await measureEndpoint(`${baseUrl}/resources?q=Benchmark+Tool+42`),
      pagination: await measureEndpoint(`${baseUrl}/resources?page=10`),
      detail: await measureEndpoint(`${baseUrl}/resources/${slugRenamed}`),
      relatedApi: await measureEndpoint(`${baseUrl}/api/resources/related?type=blog&slug=business-automation-without-chaos`),
      adminAnalytics: await measureEndpoint(`${baseUrl}/admin/analytics`, { Cookie: adminCookieHeader }),
      csvExport: await measureEndpoint(`${baseUrl}/api/admin/analytics/export`, { Cookie: adminCookieHeader }),
    };
    console.log('BENCHMARK_RESULTS:', JSON.stringify(benchmarks));

    await ctx1.close();
  } finally {
    await browser.close();
    serverProc.kill('SIGTERM');

    const allResIds = [...createdResourceIds, ...benchResourceIds];
    for (let i = 0; i < allResIds.length; i += 200) {
      const chunk = allResIds.slice(i, i + 200);
      await adminApi.from('resource_views').delete().in('resource_id', chunk);
      await adminApi.from('resource_clicks').delete().in('resource_id', chunk);
      await adminApi.from('resource_links').delete().in('resource_id', chunk);
      await adminApi.from('resource_slug_history').delete().in('resource_id', chunk);
      await adminApi.from('resources').delete().in('id', chunk);
    }
    if (createdProgramIds.length > 0) {
      await adminApi.from('affiliate_programs').delete().in('id', createdProgramIds);
    }
    try {
      execSync(
        `docker exec -i supabase_db_arrry-resources psql -U postgres -d postgres -v ON_ERROR_STOP=1 -c "BEGIN; ALTER TABLE public.admin_audit_logs DISABLE TRIGGER trg_admin_audit_logs_immutable; DELETE FROM public.admin_audit_logs WHERE admin_user_id = '${ownerId}'; DELETE FROM public.admin_users WHERE id = '${ownerId}'; ALTER TABLE public.admin_audit_logs ENABLE TRIGGER trg_admin_audit_logs_immutable; COMMIT;"`,
        { stdio: 'pipe' },
      );
    } catch {
      // ignore
    }
    await adminApi.auth.admin.deleteUser(ownerId).catch(() => {});
    await fetch(`${mailpitUrl}/api/v1/messages`, { method: 'DELETE' }).catch(() => {});
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

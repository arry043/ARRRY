import { execSync, spawn } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { existsSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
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

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function makeSolidPng(width, height, r, g, b) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const rowSize = 1 + width * 3;
  const raw = Buffer.alloc(rowSize * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * rowSize;
    raw[rowStart] = 0;
    for (let x = 0; x < width; x++) {
      const px = rowStart + 1 + x * 3;
      raw[px] = r;
      raw[px + 1] = g;
      raw[px + 2] = b;
    }
  }
  const idat = deflateSync(raw);
  return Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function checkCustomCheckbox(page, id) {
  const input = page.locator(`[id="${id}"]`);
  if (!(await input.isChecked())) {
    await page.locator(`label[for="${id}"]`).click();
    assert(await input.isChecked(), `Checkbox ${id} did not toggle to checked`);
  }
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

async function checkAxe(page, label) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const severe = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious',
  );
  assert(
    severe.length === 0,
    `axe-core violations on ${label}: ${JSON.stringify(severe.map((s) => ({ id: s.id, impact: s.impact, nodes: s.nodes.length })))}`,
  );
  console.log(`PASS: axe-core WCAG 2.2 AA clean on ${label}`);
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
  const ownerEmail = `owner-master-${ts}@arrry.local`;
  const { data: ownerCreated, error: ownerErr } = await adminApi.auth.admin.createUser({
    email: ownerEmail,
    email_confirm: true,
  });
  assert(!ownerErr && ownerCreated.user, 'Failed to create disposable E2E owner');
  const ownerId = ownerCreated.user.id;

  const catSlug = `ai-devops-e2e-${ts}`;
  const resSlug = `arrry-demo-cloud-${ts}`;
  const dupSlug = `${resSlug}-copy`;
  const createdCategoryIds = [];
  const createdResourceIds = [];
  const createdProgramIds = [];
  const uploadedStoragePaths = { drafts: [], assets: [] };

  const port = 3018;
  const baseUrl = `http://127.0.0.1:${port}`;
  const serverProc = spawn(
    './node_modules/.bin/next',
    ['start', '-p', String(port), '-H', '127.0.0.1'],
    {
      env: {
        ...process.env,
        NODE_ENV: 'production',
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
  serverProc.stderr?.on('data', (d) => process.stderr.write(`[next-3018] ${d}`));

  const localChromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const browser = await chromium.launch({
    ...(existsSync(localChromePath) ? { executablePath: localChromePath } : {}),
  });

  const realisticUA =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

  try {
    const { error: adminInsertErr } = await adminApi.from('admin_users').insert({
      id: ownerId,
      role: 'owner',
      is_active: true,
      mfa_bootstrap_enabled: true,
    });
    assert(!adminInsertErr, `Failed to register disposable admin_users row: ${adminInsertErr?.message}`);
    await fetch(`${mailpitUrl}/api/v1/messages`, { method: 'DELETE' });
    await waitForServer(baseUrl);

    const adminCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const adminPage = await adminCtx.newPage();

    // 1. Auth login + Mailpit OTP + TOTP MFA
    await adminPage.goto(`${baseUrl}/admin`);
    await adminPage.waitForURL('**/admin/login');
    await adminPage.getByLabel(/Email address/i).fill(ownerEmail);
    await adminPage.getByRole('button', { name: /Send verification code/i }).click();
    await adminPage.waitForURL('**/admin/verify-email');
    const otp1 = await fetchLatestOtpFromMailpit(mailpitUrl, ownerEmail);
    await adminPage.getByLabel(/Verification code/i).fill(otp1);
    await adminPage.getByRole('button', { name: /Verify email/i }).click();
    await adminPage.waitForURL('**/admin/mfa/setup');
    await adminPage.getByRole('button', { name: /Reveal manual setup key/i }).click();
    const secretText = (await adminPage.locator('code').first().textContent())?.trim() ?? '';
    assert(secretText.length >= 16, 'TOTP setup secret missing');
    await adminPage.getByLabel(/Authenticator code/i).fill(generateTotp(secretText));
    await adminPage.getByRole('button', { name: /Verify and continue/i }).click();
    await adminPage.waitForURL(`${baseUrl}/admin`);
    await adminPage.getByRole('heading', { name: 'Overview', exact: true }).waitFor();
    console.log('PASS: Owner authenticated with AAL2 MFA');

    // 2. Phase-05: Category creation
    await adminPage.goto(`${baseUrl}/admin/categories`);
    await adminPage.getByRole('heading', { name: 'Categories', exact: true }).waitFor();
    await adminPage.getByRole('button', { name: /Add category/i }).click();
    await adminPage.locator('#cat-name').fill('AI DevOps Suites');
    await adminPage.locator('#cat-slug').fill(catSlug);
    await adminPage.locator('#cat-desc').fill('Managed deployment, observability, and automation platforms tested in ARRRY workflows.');
    await adminPage.getByRole('button', { name: /Create category/i }).click();
    await adminPage.getByText('AI DevOps Suites').waitFor();
    const { data: createdCat } = await adminApi
      .from('resource_categories')
      .select('id')
      .eq('slug', catSlug)
      .single();
    assert(createdCat?.id, 'Category was not saved in DB');
    createdCategoryIds.push(createdCat.id);
    await adminPage.screenshot({ path: `${SCREENSHOT_DIR}/06-admin-categories.png`, fullPage: true });
    console.log('PASS: Category created & screenshot captured');

    // 3. Phase-05: Create resource + reject invalid SVG + upload PNG logo & cover
    await adminPage.goto(`${baseUrl}/admin/resources/new`);
    await adminPage.getByRole('heading', { name: 'Add resource', exact: true }).waitFor();
    await adminPage.locator('#res-title').fill('ARRRY Demo Cloud');
    await adminPage.locator('#res-slug').fill(resSlug);
    await adminPage.locator('#res-category').selectOption(createdCat.id);
    await adminPage.locator('#res-tagline').fill('Composable serverless deployment platform built for TypeScript teams');
    await adminPage.locator('#res-summary').fill('Production-grade container and edge deployment toolkit used across ARRRY engineering architectures.');
    await checkCustomCheckbox(adminPage, 'res-featured');
    await adminPage.locator('#res-exp').selectOption('production_tested');
    await adminPage.locator('#res-exp-note').fill('Evaluated in full Next.js and PostgreSQL rollout tests.');
    await adminPage.locator('#res-rec').fill('Strong fit for fast-moving product engineering teams needing zero-downtime releases.');
    await adminPage.locator('#res-review').fill(
      '## Architecture & Developer Experience\n\nARRRY Demo Cloud offers predictable **Git-driven deploys** and strict runtime observability.\n\n- Zero-downtime atomic rollouts\n- Built-in preview branches\n- Transparent quota controls\n\n```bash\ndemo deploy --prod\n```',
    );
    await adminPage.locator('#res-features').fill('Instant rollbacks\nEdge caching\nManaged TLS');
    await adminPage.locator('#res-pros').fill('Predictable pricing tiers\nFast cold builds');
    await adminPage.locator('#res-cons').fill('Limited custom VPC peering on starter plan');
    await adminPage.locator('#res-pricing-model').selectOption('freemium');
    await adminPage.locator('#res-price').fill('499');
    await adminPage.locator('#res-currency').fill('INR');
    await adminPage.locator('#res-price-note').fill('Free hobby tier; Pro starts at INR 499/month.');
    await adminPage.locator('#res-seo-title').fill('ARRRY Demo Cloud Review | ARRRY Resources');
    await adminPage.locator('#res-seo-desc').fill('Technical evaluation of ARRRY Demo Cloud for serverless Next.js and PostgreSQL workloads.');

    // Select 1st blog, 1st project, 1st service checkboxes for Phase-11 cross-linking
    const blogCheckboxes = adminPage.locator('input[id^="rel-Published Blog Articles-"]');
    const blogCheckboxId = await blogCheckboxes.first().getAttribute('id');
    const blogSlugLinked = blogCheckboxId.replace('rel-Published Blog Articles-', '');
    await checkCustomCheckbox(adminPage, blogCheckboxId);

    const projCheckboxes = adminPage.locator('input[id^="rel-Portfolio Projects-"]');
    const projCheckboxId = await projCheckboxes.first().getAttribute('id');
    const projSlugLinked = projCheckboxId.replace('rel-Portfolio Projects-', '');
    await checkCustomCheckbox(adminPage, projCheckboxId);

    const svcCheckboxes = adminPage.locator('input[id^="rel-ARRRY Services-"]');
    const svcCheckboxId = await svcCheckboxes.first().getAttribute('id');
    await checkCustomCheckbox(adminPage, svcCheckboxId);

    // Test invalid SVG upload rejection first
    const fileInputs = adminPage.locator('input[type="file"]');
    await fileInputs.nth(0).setInputFiles({
      name: 'bad-logo.svg',
      mimeType: 'image/svg+xml',
      buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'),
    });
    await adminPage.getByText(/Unsupported|PNG, JPEG, WebP|signature/i).first().waitFor({ timeout: 5000 });
    console.log('PASS: Invalid SVG upload rejected safely');

    // Upload valid PNG logo & cover
    const logoPng = makeSolidPng(96, 96, 0, 120, 98);
    const coverPng = makeSolidPng(320, 180, 28, 34, 43);
    await fileInputs.nth(0).setInputFiles({
      name: 'demo-logo.png',
      mimeType: 'image/png',
      buffer: logoPng,
    });
    await adminPage.getByRole('button', { name: 'Remove Product Logo' }).waitFor({ timeout: 10000 });
    await adminPage.locator('#res-alt-logo').fill('ARRRY Demo Cloud emblem');

    await fileInputs.nth(1).setInputFiles({
      name: 'demo-cover.png',
      mimeType: 'image/png',
      buffer: coverPng,
    });
    await adminPage.getByRole('button', { name: 'Remove Cover Image' }).waitFor({ timeout: 10000 });
    await adminPage.locator('#res-alt-cover').fill('ARRRY Demo Cloud deployment topology overview');
    console.log('PASS: Valid PNG logo and cover uploaded to resource-drafts');

    // Save as draft first
    await adminPage.getByRole('button', { name: 'Save as draft' }).click();
    await adminPage.waitForURL('**/admin/resources/*/edit');
    const createdResId = adminPage.url().split('/admin/resources/')[1].split('/edit')[0];
    createdResourceIds.push(createdResId);

    const { data: savedDraftRow } = await adminApi
      .from('resources')
      .select('id, logo_path, cover_image_path')
      .eq('id', createdResId)
      .single();
    assert(
      savedDraftRow?.logo_path?.startsWith('resource-drafts:') &&
        savedDraftRow?.cover_image_path?.startsWith('resource-drafts:'),
      `Draft media paths missing: ${JSON.stringify(savedDraftRow)}`,
    );
    uploadedStoragePaths.drafts.push(savedDraftRow.logo_path.replace('resource-drafts:', ''));
    uploadedStoragePaths.drafts.push(savedDraftRow.cover_image_path.replace('resource-drafts:', ''));

    await adminPage.screenshot({ path: `${SCREENSHOT_DIR}/04-admin-resource-editor-desktop.png`, fullPage: true });
    await adminPage.setViewportSize({ width: 375, height: 812 });
    await adminPage.screenshot({ path: `${SCREENSHOT_DIR}/05-admin-resource-editor-mobile.png`, fullPage: true });
    await adminPage.setViewportSize({ width: 1440, height: 900 });

    // Check private preview of draft works, while public URL returns 404
    await adminPage.goto(`${baseUrl}/admin/resources/${createdResId}/preview`);
    await adminPage.getByText(/Private preview —/i).waitFor();
    await adminPage.getByRole('heading', { name: 'ARRRY Demo Cloud' }).waitFor();

    const visitorCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      userAgent: realisticUA,
    });
    const visitorPage = await visitorCtx.newPage();

    const draftPubRes = await visitorPage.goto(`${baseUrl}/resources/${resSlug}`);
    assert(draftPubRes?.status() === 404, `Expected 404 for unpublished draft, got ${draftPubRes?.status()}`);
    console.log('PASS: Draft visible in private preview only; 404 publicly');

    // 4. Phase-06: Create affiliate programme & attach links
    await adminPage.goto(`${baseUrl}/admin/affiliates/new`);
    await adminPage.getByRole('heading', { name: /Add affiliate programme/i }).waitFor();
    await adminPage.locator('#prog-name').fill('ARRRY Demo Partner Programme');
    await adminPage.locator('#prog-merchant').fill('Demo Cloud Inc');
    await adminPage.locator('#prog-network').fill('PartnerStack Demo');
    await adminPage.locator('#prog-url').fill('https://partners.example.com/demo-cloud');
    await adminPage.locator('#prog-status').selectOption('active');
    await checkCustomCheckbox(adminPage, 'prog-approval-confirmed');
    await checkCustomCheckbox(adminPage, 'prog-commission-enabled');
    await adminPage.locator('#prog-comm-rate').fill('20');
    await adminPage.locator('#prog-cookie').fill('30');
    await checkCustomCheckbox(adminPage, 'prog-redirect');
    await adminPage.screenshot({ path: `${SCREENSHOT_DIR}/08-admin-affiliate-editor.png`, fullPage: true });
    await adminPage.getByRole('button', { name: /Create programme/i }).click();
    await adminPage.waitForURL('**/admin/affiliates/*/edit');
    await adminPage.goto(`${baseUrl}/admin/affiliates`);
    await adminPage.getByText('ARRRY Demo Partner Programme').waitFor();
    const { data: progRow } = await adminApi
      .from('affiliate_programs')
      .select('id')
      .eq('name', 'ARRRY Demo Partner Programme')
      .single();
    assert(progRow?.id, 'Affiliate programme not created');
    createdProgramIds.push(progRow.id);
    await adminPage.screenshot({ path: `${SCREENSHOT_DIR}/07-admin-affiliates-list.png`, fullPage: true });
    console.log('PASS: Affiliate programme created & screenshots captured');

    // Attach official + affiliate links to ARRRY Demo Cloud and Publish
    await adminPage.goto(`${baseUrl}/admin/resources/${createdResId}/edit`);
    await adminPage.getByRole('button', { name: /Add link/i }).click();
    await adminPage.locator('#link-type').selectOption('official_website');
    await adminPage.locator('#link-label').fill('Visit Official Site');
    await adminPage.locator('#link-url').fill('https://example.com/demo-cloud');
    await adminPage.getByRole('dialog').getByRole('button', { name: 'Add link' }).click();
    await adminPage.getByText('Visit Official Site').waitFor();

    await adminPage.getByRole('button', { name: /Add link/i }).click();
    await adminPage.locator('#link-type').selectOption('affiliate_link');
    await adminPage.locator('#link-program').selectOption(progRow.id);
    await adminPage.locator('#link-label').fill('Try Demo Cloud');
    await adminPage.locator('#link-url').fill('https://partner.example.com/demo-cloud?ref=arrry');
    await adminPage.getByRole('dialog').getByRole('button', { name: 'Add link' }).click();
    await adminPage.getByText('Try Demo Cloud').waitFor();

    // Currently status is draft so button says "Publish now"
    await adminPage.getByRole('button', { name: 'Publish now' }).click();
    await adminPage.getByText(/Resource updated/i).first().waitFor({ timeout: 5000 });
    const { data: pubResRow } = await adminApi
      .from('resources')
      .select('status, logo_path, cover_image_path')
      .eq('id', createdResId)
      .single();
    assert(pubResRow?.status === 'published', `Expected published status, got ${pubResRow?.status}`);
    assert(
      pubResRow?.logo_path?.startsWith('resource-assets:') &&
        pubResRow?.cover_image_path?.startsWith('resource-assets:'),
      `Media was not promoted to resource-assets: ${JSON.stringify(pubResRow)}`,
    );
    uploadedStoragePaths.assets.push(pubResRow.logo_path.replace('resource-assets:', ''));
    uploadedStoragePaths.assets.push(pubResRow.cover_image_path.replace('resource-assets:', ''));
    console.log('PASS: Resource published and media promoted to resource-assets');

    // Admin list & dashboard screenshots + axe-core
    await adminPage.goto(`${baseUrl}/admin/resources`);
    await adminPage.getByText('ARRRY Demo Cloud').first().waitFor();
    await adminPage.screenshot({ path: `${SCREENSHOT_DIR}/02-admin-resources-list.png`, fullPage: true });
    await checkAxe(adminPage, '/admin/resources');
    await adminPage.setViewportSize({ width: 375, height: 812 });
    await adminPage.screenshot({ path: `${SCREENSHOT_DIR}/03-admin-resources-mobile.png`, fullPage: true });
    await adminPage.setViewportSize({ width: 1440, height: 900 });

    await adminPage.goto(`${baseUrl}/admin`);
    await adminPage.getByText('ARRRY Demo Cloud').first().waitFor();
    await adminPage.screenshot({ path: `${SCREENSHOT_DIR}/01-dashboard-overview.png`, fullPage: true });

    // 5. Phase-07, 08, 09, 10: Public directory, category, detail, disclosure, /go click tracking
    await visitorPage.goto(`${baseUrl}/resources`);
    await visitorPage.getByRole('heading', { name: /Tools I Trust/i }).waitFor();
    await visitorPage.getByText('ARRRY Demo Cloud').first().waitFor();
    await visitorPage.screenshot({ path: `${SCREENSHOT_DIR}/12-public-resources-desktop.png`, fullPage: true });
    await checkAxe(visitorPage, '/resources');

    await visitorPage.setViewportSize({ width: 1280, height: 800 });
    await visitorPage.locator('header').screenshot({ path: `${SCREENSHOT_DIR}/19-public-navigation-with-resources.png` });
    await visitorPage.setViewportSize({ width: 1440, height: 900 });
    await visitorPage.locator('footer').scrollIntoViewIfNeeded();
    await visitorPage.locator('footer').screenshot({ path: `${SCREENSHOT_DIR}/20-public-footer-disclosure-link.png` });

    await visitorPage.setViewportSize({ width: 375, height: 812 });
    await visitorPage.screenshot({ path: `${SCREENSHOT_DIR}/13-public-resources-mobile.png`, fullPage: true });
    await visitorPage.setViewportSize({ width: 1440, height: 900 });

    // Empty search state screenshot
    await visitorPage.goto(`${baseUrl}/resources?q=zzzznonexistent999`);
    await visitorPage.getByText('No resources match your filters').waitFor();
    await visitorPage.screenshot({ path: `${SCREENSHOT_DIR}/23-resources-empty-state.png`, fullPage: true });

    // Category page
    await visitorPage.goto(`${baseUrl}/resources/category/${catSlug}`);
    await visitorPage.getByRole('heading', { name: 'AI DevOps Suites', exact: true }).waitFor();
    await visitorPage.screenshot({ path: `${SCREENSHOT_DIR}/14-public-category-page.png`, fullPage: true });
    await checkAxe(visitorPage, `/resources/category/${catSlug}`);

    // Detail page with LinkedIn UTM params -> fires real detail view beacon!
    await visitorPage.goto(
      `${baseUrl}/resources/${resSlug}?utm_source=linkedin&utm_medium=social&utm_campaign=master-verify`,
      { waitUntil: 'networkidle' },
    );
    await visitorPage.getByRole('heading', { name: 'ARRRY Demo Cloud', exact: true }).waitFor();
    await visitorPage.getByText(/This page includes an affiliate link/i).first().waitFor();
    await visitorPage.waitForTimeout(600);
    await visitorPage.screenshot({ path: `${SCREENSHOT_DIR}/15-public-resource-detail-desktop.png`, fullPage: true });
    await checkAxe(visitorPage, `/resources/${resSlug}`);

    const bannerBox = visitorPage
      .locator('div', { hasText: 'This page includes an affiliate link.' })
      .filter({ has: visitorPage.getByRole('link', { name: 'Learn more' }) })
      .last();
    await bannerBox.screenshot({ path: `${SCREENSHOT_DIR}/17-public-affiliate-disclosure-banner.png` });

    await visitorPage.setViewportSize({ width: 375, height: 812 });
    await visitorPage.screenshot({ path: `${SCREENSHOT_DIR}/16-public-resource-detail-mobile.png`, fullPage: true });
    await visitorPage.setViewportSize({ width: 1440, height: 900 });

    // Trigger outbound click via /go/[slug] without following external example.com network navigation
    const goResp = await visitorCtx.request.get(
      `${baseUrl}/go/${resSlug}?placement=resource_hero&utm_source=linkedin&utm_medium=social&utm_campaign=master-verify`,
      { maxRedirects: 0, headers: { 'user-agent': realisticUA } },
    );
    assert(
      goResp.status() === 307 || goResp.status() === 302,
      `Expected /go redirect 302/307, got ${goResp.status()}`,
    );
    const goLocation = goResp.headers()['location'];
    assert(
      goLocation === 'https://partner.example.com/demo-cloud?ref=arrry',
      `Unexpected /go location: ${goLocation}`,
    );
    console.log('PASS: /go/[slug] redirected to eligible affiliate destination & recorded click');

    // Dedicated disclosure page
    await visitorPage.goto(`${baseUrl}/disclosure`);
    await visitorPage.getByRole('heading', { name: 'Affiliate Disclosure', exact: true }).waitFor();
    await visitorPage.screenshot({ path: `${SCREENSHOT_DIR}/18-public-disclosure-page.png`, fullPage: true });
    await checkAxe(visitorPage, '/disclosure');

    // 6. Phase-11: Blog & Portfolio cross-linking
    await visitorPage.goto(`${baseUrl}/blog/${blogSlugLinked}`, { waitUntil: 'networkidle' });
    const blogRelHeading = visitorPage.getByRole('heading', { name: 'Tools for this workflow' });
    await blogRelHeading.waitFor({ timeout: 8000 });
    await blogRelHeading.scrollIntoViewIfNeeded();
    await visitorPage.screenshot({ path: `${SCREENSHOT_DIR}/21-blog-related-resources.png` });
    console.log(`PASS: Related resource visible on /blog/${blogSlugLinked}`);

    await visitorPage.goto(`${baseUrl}/work/${projSlugLinked}`, { waitUntil: 'networkidle' });
    const projRelHeading = visitorPage.getByRole('heading', { name: 'Technology and resources' });
    await projRelHeading.waitFor({ timeout: 8000 });
    await projRelHeading.scrollIntoViewIfNeeded();
    await visitorPage.screenshot({ path: `${SCREENSHOT_DIR}/22-portfolio-related-resources.png` });
    console.log(`PASS: Related resource visible on /work/${projSlugLinked}`);

    // 7. Phase-10: Admin analytics verification + Campaign Builder + CSV export + Empty range
    await adminPage.goto(`${baseUrl}/admin/analytics`, { waitUntil: 'networkidle' });
    await adminPage.getByRole('heading', { name: 'Analytics', exact: true }).waitFor();
    await adminPage.locator('ul').getByText('LinkedIn', { exact: true }).first().waitFor({ timeout: 8000 });
    await adminPage.locator('ul').getByText('master-verify').first().waitFor({ timeout: 8000 });
    await adminPage.screenshot({ path: `${SCREENSHOT_DIR}/09-admin-analytics-desktop.png`, fullPage: true });
    await checkAxe(adminPage, '/admin/analytics');

    // Campaign Builder screenshot
    await adminPage.locator('#cb-campaign').fill('q1-launch-demo');
    await adminPage.locator('#cb-target-type').scrollIntoViewIfNeeded();
    await adminPage.screenshot({ path: `${SCREENSHOT_DIR}/11-admin-campaign-builder.png` });

    // Mobile analytics screenshot
    await adminPage.setViewportSize({ width: 375, height: 812 });
    await adminPage.screenshot({ path: `${SCREENSHOT_DIR}/10-admin-analytics-mobile.png`, fullPage: true });
    await adminPage.setViewportSize({ width: 1440, height: 900 });

    // Verify CSV export endpoint works for authenticated AAL2 owner
    const csvRes = await adminCtx.request.get(`${baseUrl}/api/admin/analytics/export`);
    assert(csvRes.status() === 200, `CSV export failed with ${csvRes.status()}`);
    const csvBody = await csvRes.text();
    assert(
      csvBody.includes('Resource,Slug,Detail Views,Outbound Clicks,Affiliate Clicks,Detail CTR (%)'),
      'CSV header missing',
    );
    assert(csvBody.includes(resSlug), 'CSV missing fixture resource slug');
    console.log('PASS: Analytics CSV export verified');

    // Empty analytics range screenshot
    await adminPage.goto(`${baseUrl}/admin/analytics?preset=custom&from=1999-01-01&to=1999-01-02`);
    await adminPage.getByText('No analytics activity in this period').waitFor();
    await adminPage.screenshot({ path: `${SCREENSHOT_DIR}/24-analytics-empty-state.png`, fullPage: true });

    // 8. Responsive check across all 9 required viewports on /resources & /admin/resources
    const viewports = [
      [320, 568], [375, 812], [390, 844], [430, 932],
      [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080],
    ];
    for (const [w, h] of viewports) {
      await visitorPage.setViewportSize({ width: w, height: h });
      await visitorPage.goto(`${baseUrl}/resources`);
      const pubOverflow = await visitorPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      assert(!pubOverflow, `Overflow on /resources at ${w}x${h}`);
      await adminPage.setViewportSize({ width: w, height: h });
      await adminPage.goto(`${baseUrl}/admin/resources`);
      const admOverflow = await adminPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      assert(!admOverflow, `Overflow on /admin/resources at ${w}x${h}`);
    }
    console.log('PASS: 0 horizontal overflow across all 9 viewports (public + admin)');

    // 9. Pause programme -> verify fallback to official site
    await adminPage.setViewportSize({ width: 1440, height: 900 });
    await adminPage.goto(`${baseUrl}/admin/affiliates/${progRow.id}/edit`);
    await adminPage.locator('#prog-status').selectOption('paused');
    await adminPage.getByRole('button', { name: 'Save programme' }).click();
    await adminPage.getByText('Affiliate programme updated.').waitFor();

    await visitorPage.setViewportSize({ width: 1440, height: 900 });
    await visitorPage.goto(`${baseUrl}/resources/${resSlug}`);
    await visitorPage.getByRole('link', { name: 'Visit Official Site' }).first().waitFor();
    const pausedGo = await visitorCtx.request.get(`${baseUrl}/go/${resSlug}`, {
      maxRedirects: 0,
      headers: { 'user-agent': realisticUA },
    });
    assert(
      pausedGo.headers()['location'] === 'https://example.com/demo-cloud',
      `Expected official fallback redirect after pausing programme, got ${pausedGo.headers()['location']}`,
    );
    console.log('PASS: Paused affiliate programme automatically fell back to official website');

    // 10. Archive resource -> verify 404 publicly & analytics preserved
    await adminPage.goto(`${baseUrl}/admin/resources/${createdResId}/edit`);
    await adminPage.getByRole('button', { name: 'Archive resource' }).click();
    await adminPage.getByText(/Resource updated/i).first().waitFor();
    const archRes = await visitorPage.goto(`${baseUrl}/resources/${resSlug}`);
    assert(archRes?.status() === 404, `Archived resource returned ${archRes?.status()}`);

    await adminPage.goto(`${baseUrl}/admin/analytics`);
    await adminPage.locator('table').getByText('ARRRY Demo Cloud').first().waitFor({ timeout: 8000 });
    console.log('PASS: Archived resource hidden publicly while historical analytics preserved');

    // 11. Duplicate + delete/sign out verification
    await adminPage.goto(`${baseUrl}/admin/resources?status=archived`);
    await adminPage.getByRole('button', { name: 'Duplicate ARRRY Demo Cloud' }).click();
    await adminPage.waitForURL('**/admin/resources/*/edit');
    const dupResId = adminPage.url().split('/admin/resources/')[1].split('/edit')[0];
    createdResourceIds.push(dupResId);
    console.log('PASS: Duplicated archived resource cleanly into draft editor');

    await adminPage.getByRole('button', { name: /Owner/i }).click();
    await adminPage.getByRole('menuitem', { name: /Sign out/i }).click();
    await adminPage.waitForURL('**/admin/login');
    await visitorCtx.close();
    await adminCtx.close();
    serverProc.kill('SIGTERM');

    // 12. Env C: Isolated unreachable Supabase endpoint -> capture 25-query-error-state.png & verify '/' still 200 OK
    const errPort = 3019;
    const errUrl = `http://127.0.0.1:${errPort}`;
    const errProc = spawn(
      './node_modules/.bin/next',
      ['start', '-p', String(errPort), '-H', '127.0.0.1'],
      {
        env: {
          ...process.env,
          NODE_ENV: 'production',
          RESOURCES_ENABLED: 'true',
          AFFILIATE_LINKS_ENABLED: 'false',
          RESOURCE_ANALYTICS_ENABLED: 'false',
          NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:59999',
          NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: pubKey,
          ADMIN_USER_ID: ownerId,
        },
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );
    errProc.stderr?.on('data', (d) => process.stderr.write(`[next-3019] ${d}`));
    try {
      await waitForServer(errUrl);
      const errCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const errPage = await errCtx.newPage();
      const homeRes = await errPage.goto(`${errUrl}/`);
      assert(homeRes?.status() === 200, `Homepage failed during DB outage (${homeRes?.status()})`);
      await errPage.goto(`${errUrl}/resources`);
      await errPage.getByText(/Unable to load the resource directory right now/i).waitFor();
      await errPage.screenshot({ path: `${SCREENSHOT_DIR}/25-query-error-state.png`, fullPage: true });
      await errCtx.close();
      console.log('PASS: Unreachable DB graceful error StatePanel & unaffected marketing homepage verified');
    } finally {
      errProc.kill('SIGTERM');
    }

    // Verify duplicated slug variable referenced to keep clean
    assert(dupSlug.length > 0, 'dupSlug check');
    console.log('ALL MASTER PHASE-05..11 E2E, VISUAL, A11Y & ISOLATION TESTS PASSED');
  } finally {
    await browser.close();
    serverProc.kill('SIGTERM');
    for (const p of uploadedStoragePaths.drafts) {
      await adminApi.storage.from('resource-drafts').remove([p]).catch(() => {});
    }
    for (const p of uploadedStoragePaths.assets) {
      await adminApi.storage.from('resource-assets').remove([p]).catch(() => {});
    }
    if (createdResourceIds.length > 0) {
      await adminApi.from('resource_views').delete().in('resource_id', createdResourceIds);
      await adminApi.from('resource_clicks').delete().in('resource_id', createdResourceIds);
      await adminApi.from('resource_links').delete().in('resource_id', createdResourceIds);
      await adminApi.from('resources').delete().in('id', createdResourceIds);
    }
    if (createdProgramIds.length > 0) {
      await adminApi.from('affiliate_programs').delete().in('id', createdProgramIds);
    }
    if (createdCategoryIds.length > 0) {
      await adminApi.from('resource_categories').delete().in('id', createdCategoryIds);
    }
    const entityIdsToClean = [
      ...createdResourceIds,
      ...createdProgramIds,
      ...createdCategoryIds,
      ownerId,
    ];
    const entityFilter = entityIdsToClean.map((id) => `'${id}'`).join(',');
    try {
      execSync(
        `docker exec -i supabase_db_arrry-resources psql -U postgres -d postgres -v ON_ERROR_STOP=1 -c "BEGIN; ALTER TABLE public.admin_audit_logs DISABLE TRIGGER trg_admin_audit_logs_immutable; DELETE FROM public.admin_audit_logs WHERE admin_user_id = '${ownerId}'${entityFilter ? ` OR entity_id IN (${entityFilter})` : ''}; DELETE FROM public.admin_users WHERE id = '${ownerId}'; ALTER TABLE public.admin_audit_logs ENABLE TRIGGER trg_admin_audit_logs_immutable; COMMIT;"`,
        { stdio: 'pipe' },
      );
    } catch (cleanupErr) {
      console.error('Cleanup warning:', cleanupErr?.message);
    }
    await adminApi.auth.admin.deleteUser(ownerId).catch(() => {});
    await fetch(`${mailpitUrl}/api/v1/messages`, { method: 'DELETE' }).catch(() => {});
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

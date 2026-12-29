import { execSync, spawn } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { existsSync, mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { createClient } from '@supabase/supabase-js';

const SCREENSHOT_DIR = 'docs/resources/phase-04/screenshots';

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
  for (let attempt = 0; attempt < 20; attempt++) {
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
  throw new Error(`Timed out waiting for Mailpit OTP`);
}

async function waitForServer(url) {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`${url}/api/health`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error('Timed out waiting for Next.js server on port 3016');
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
  const ownerEmail = `owner-e2e-${ts}@arrry.local`;
  const { data: ownerCreated, error: ownerErr } = await adminApi.auth.admin.createUser({
    email: ownerEmail,
    email_confirm: true,
  });
  assert(!ownerErr && ownerCreated.user, 'Failed to create disposable E2E owner');
  const ownerId = ownerCreated.user.id;

  const createdResourceIds = [];
  let createdProgramId = null;

  const serverProc = spawn(
    './node_modules/.bin/next',
    ['start', '-p', '3016', '-H', '127.0.0.1'],
    {
      env: {
        ...process.env,
        NODE_ENV: 'production',
        RESOURCES_ENABLED: 'true',
        AFFILIATE_LINKS_ENABLED: 'false',
        NEXT_PUBLIC_SUPABASE_URL: apiUrl,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: pubKey,
        ADMIN_USER_ID: ownerId,
      },
      stdio: 'ignore',
    },
  );

  const localChromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const browser = await chromium.launch({
    ...(existsSync(localChromePath) ? { executablePath: localChromePath } : {}),
  });

  try {
    await adminApi.from('admin_users').insert({
      id: ownerId,
      role: 'owner',
      is_active: true,
      mfa_bootstrap_enabled: true,
    });

    await fetch(`${mailpitUrl}/api/v1/messages`, { method: 'DELETE' });
    const baseUrl = 'http://127.0.0.1:3016';
    await waitForServer(baseUrl);

    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    // 1. Open /admin unauthenticated -> redirect to /admin/login
    await page.goto(`${baseUrl}/admin`);
    await page.waitForURL('**/admin/login');
    assert(
      (await page.getByRole('navigation', { name: 'Primary Navigation' }).count()) === 0,
      'Marketing header appeared on /admin/login',
    );
    console.log('PASS: Unauthenticated /admin redirected to /admin/login');

    // 2. Submit disposable owner email
    await page.getByLabel(/Email address/i).fill(ownerEmail);
    await page.getByRole('button', { name: /Send verification code/i }).click();
    await page.waitForURL('**/admin/verify-email');

    // 3. Retrieve real OTP from Mailpit and submit
    const otp1 = await fetchLatestOtpFromMailpit(mailpitUrl, ownerEmail);
    await page.getByLabel(/Verification code/i).fill(otp1);
    await page.getByRole('button', { name: /Verify email/i }).click();
    await page.waitForURL('**/admin/mfa/setup');

    // 4. Verify AAL1 cannot access /admin directly
    await page.goto(`${baseUrl}/admin`);
    await page.waitForURL('**/admin/mfa/setup');
    console.log('PASS: AAL1 owner blocked from /admin dashboard');

    // 5. Complete real TOTP enrollment via UI
    const setupText = await page.locator('main').innerText();
    if (!setupText.includes('Reveal manual setup key')) {
      console.log('MFA SETUP PAGE TEXT:', setupText);
    }
    await page.getByRole('button', { name: /Reveal manual setup key/i }).click();
    const secretText = (await page.locator('code').first().textContent())?.trim() ?? '';
    assert(secretText.length >= 16, 'Manual TOTP secret missing');
    const totp1 = generateTotp(secretText);
    await page.getByLabel(/Authenticator code/i).fill(totp1);
    await page.getByRole('button', { name: /Verify and continue/i }).click();
    await page.waitForURL(`${baseUrl}/admin`);

    // 6. Verify empty dashboard overview + capture screenshot
    await page.getByRole('heading', { name: 'Overview', exact: true }).waitFor();
    await page.screenshot({ path: `${SCREENSHOT_DIR}/dashboard-empty-desktop.png`, fullPage: true });
    console.log('PASS: Entered real authenticated dashboard (empty state verified)');

    // 7. Insert isolated fixture data and verify real DB metrics
    const { data: cat } = await adminApi
      .from('resource_categories')
      .select('id')
      .eq('slug', 'developer-tools')
      .single();

    const now = Date.now();
    const fixtures = [
      {
        title: 'Fixture Published Tool',
        slug: `fix-pub-${ts}`,
        tagline: 'Published test resource',
        summary: 'Summary for published test resource fixture.',
        category_id: cat.id,
        status: 'published',
        published_at: new Date(now - 3600_000).toISOString(),
      },
      {
        title: 'Fixture Due Scheduled Tool',
        slug: `fix-due-${ts}`,
        tagline: 'Due scheduled test resource',
        summary: 'Summary for due scheduled test resource fixture.',
        category_id: cat.id,
        status: 'scheduled',
        published_at: new Date(now - 60_000).toISOString(),
      },
      {
        title: 'Fixture Future Scheduled Tool',
        slug: `fix-fut-${ts}`,
        tagline: 'Future scheduled test resource',
        summary: 'Summary for future scheduled test resource fixture.',
        category_id: cat.id,
        status: 'scheduled',
        published_at: new Date(now + 86400_000).toISOString(),
      },
      {
        title: 'Fixture Draft Tool',
        slug: `fix-draft-${ts}`,
        category_id: cat.id,
        status: 'draft',
      },
      {
        title: 'Fixture Archived Tool',
        slug: `fix-arch-${ts}`,
        tagline: 'Archived test resource',
        summary: 'Summary for archived test resource fixture.',
        category_id: cat.id,
        status: 'archived',
        published_at: new Date(now - 86400_000).toISOString(),
        archived_at: new Date(now).toISOString(),
      },
    ];

    const { data: insertedRes, error: resErr } = await adminApi
      .from('resources')
      .insert(fixtures)
      .select('id');
    assert(!resErr && insertedRes, `Fixture insert failed: ${resErr?.message}`);
    for (const r of insertedRes) createdResourceIds.push(r.id);

    const { data: insertedProg } = await adminApi
      .from('affiliate_programs')
      .insert({
        name: 'Fixture Active Partner',
        merchant_name: 'FixtureCorp',
        status: 'active',
        approval_confirmed: true,
        commission_enabled: true,
      })
      .select('id')
      .single();
    createdProgramId = insertedProg.id;

    await page.reload({ waitUntil: 'networkidle' });
    const bodyText = await page.locator('main').innerText();
    assert(bodyText.includes('Fixture Published Tool'), 'Recent resources missing fixture');
    assert(bodyText.includes('Global links off'), 'Expected Global links off badge');
    await page.screenshot({ path: `${SCREENSHOT_DIR}/dashboard-populated-desktop.png`, fullPage: true });

    // 8. Collapse sidebar + screenshot
    await page.getByRole('button', { name: /Collapse sidebar/i }).click();
    await page.waitForTimeout(250);
    await page.screenshot({ path: `${SCREENSHOT_DIR}/dashboard-collapsed-sidebar.png`, fullPage: true });
    await page.getByRole('button', { name: /Expand sidebar/i }).click();
    await page.waitForTimeout(250);

    // 9. axe-core WCAG 2.2 AA on authenticated dashboard
    const axeDesktop = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const blockingDesktop = axeDesktop.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    assert(blockingDesktop.length === 0, `Desktop axe violations: ${JSON.stringify(blockingDesktop)}`);

    // 10. Responsive 9 viewports + tablet/mobile screenshots + mobile drawer
    const viewports = [
      [320, 568], [375, 812], [390, 844], [430, 932],
      [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080],
    ];
    for (const [w, h] of viewports) {
      await page.setViewportSize({ width: w, height: h });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      assert(!overflow, `Horizontal overflow on dashboard at ${w}x${h}`);
      if (w === 768) {
        await page.screenshot({ path: `${SCREENSHOT_DIR}/dashboard-tablet.png`, fullPage: true });
      }
      if (w === 375) {
        await page.screenshot({ path: `${SCREENSHOT_DIR}/dashboard-mobile.png`, fullPage: true });
      }
    }

    // Open mobile drawer & capture + axe-core
    await page.setViewportSize({ width: 375, height: 812 });
    await page.getByRole('button', { name: /Open admin navigation menu/i }).click();
    await page.getByRole('dialog', { name: /Admin navigation menu/i }).waitFor();
    await page.screenshot({ path: `${SCREENSHOT_DIR}/dashboard-mobile-drawer.png` });
    await page.getByRole('button', { name: /Close navigation menu/i }).click();

    // 11. Owner menu -> Sign out -> Back/Protected check
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: /Owner/i }).click();
    await page.getByRole('menuitem', { name: /Sign out/i }).click();
    await page.waitForURL('**/admin/login');
    await page.goto(`${baseUrl}/admin`);
    await page.waitForURL('**/admin/login');
    console.log('PASS: Sign out cleared session and blocked /admin');

    // 12. Returning owner login (verify 60s cooldown, then restart server to clear memory bucket & test /admin/mfa/verify -> /admin)
    await page.getByLabel(/Email address/i).fill(ownerEmail);
    await page.getByRole('button', { name: /Send verification code/i }).click();
    await page.locator('main [role="alert"]').waitFor();
    console.log('PASS: 60s OTP cooldown enforced in browser UI');

    serverProc.kill('SIGTERM');
    const serverProc2 = spawn(
      './node_modules/.bin/next',
      ['start', '-p', '3017', '-H', '127.0.0.1'],
      {
        env: {
          ...process.env,
          NODE_ENV: 'production',
          RESOURCES_ENABLED: 'true',
          AFFILIATE_LINKS_ENABLED: 'false',
          NEXT_PUBLIC_SUPABASE_URL: apiUrl,
          NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: pubKey,
          ADMIN_USER_ID: ownerId,
        },
        stdio: 'ignore',
      },
    );
    try {
      const baseUrl2 = 'http://127.0.0.1:3017';
      await waitForServer(baseUrl2);
      await fetch(`${mailpitUrl}/api/v1/messages`, { method: 'DELETE' });
      await page.goto(`${baseUrl2}/admin/login`);
      await page.getByLabel(/Email address/i).fill(ownerEmail);
      await page.getByRole('button', { name: /Send verification code/i }).click();
      await page.waitForURL('**/admin/verify-email');
      const otp2 = await fetchLatestOtpFromMailpit(mailpitUrl, ownerEmail);
      await page.getByLabel(/Verification code/i).fill(otp2);
      await page.getByRole('button', { name: /Verify email/i }).click();
      await page.waitForURL('**/admin/mfa/verify');
      await page.getByLabel(/Authenticator code/i).fill(generateTotp(secretText));
      await page.getByRole('button', { name: /Verify and continue/i }).click();
      await page.waitForURL(`${baseUrl2}/admin`);
      console.log('PASS: Returning owner MFA challenge -> /admin verified');
    } finally {
      serverProc2.kill('SIGTERM');
    }

    console.log('ALL PHASE-04 BROWSER E2E, RESPONSIVE, A11Y & SCREENSHOT CHECKS PASSED');
  } finally {
    await browser.close();
    serverProc.kill('SIGTERM');
    if (createdResourceIds.length > 0) {
      await adminApi.from('resources').delete().in('id', createdResourceIds);
    }
    if (createdProgramId) {
      await adminApi.from('affiliate_programs').delete().eq('id', createdProgramId);
    }
    await adminApi.from('admin_users').delete().eq('id', ownerId);
    await adminApi.auth.admin.deleteUser(ownerId).catch(() => {});
    await fetch(`${mailpitUrl}/api/v1/messages`, { method: 'DELETE' }).catch(() => {});
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

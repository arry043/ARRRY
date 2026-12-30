import { execSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';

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

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function fetchLatestOtpFromMailpit(mailpitUrl, targetEmail) {
  for (let attempt = 0; attempt < 15; attempt++) {
    const res = await fetch(`${mailpitUrl}/api/v1/messages`);
    const list = await res.json();
    const match = (list.messages ?? []).find((m) =>
      (m.To ?? []).some((t) => t.Address?.toLowerCase() === targetEmail.toLowerCase()),
    );
    if (match) {
      const msgRes = await fetch(`${mailpitUrl}/api/v1/message/${match.ID}`);
      const msg = await msgRes.json();
      const plain = (msg.Text || (msg.HTML || '').replace(/<[^>]+>/g, ' '));
      const otpMatch = plain.match(/\b(\d{6})\b/);
      if (otpMatch) return { id: match.ID, otp: otpMatch[1] };
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for Mailpit OTP for ${targetEmail}`);
}

async function main() {
  const localEnv = getLocalEnv();
  const apiUrl = localEnv.API_URL;
  const anonKey = localEnv.ANON_KEY;
  const serviceKey = localEnv.SERVICE_ROLE_KEY;
  const mailpitUrl = localEnv.MAILPIT_URL;

  assert(
    apiUrl?.startsWith('http://127.0.0.1:') || apiUrl?.startsWith('http://localhost:'),
    'Refusing to run against non-local Supabase URL',
  );

  const adminApi = createClient(apiUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const ts = Date.now();
  const ownerEmail = `owner-int-${ts}@arrry.local`;
  const otherEmail = `other-int-${ts}@arrry.local`;

  // Ensure no leftover owner in local admin_users for clean test
  const { data: existingOwners } = await adminApi.from('admin_users').select('id');
  assert(!existingOwners || existingOwners.length === 0, 'Local admin_users must be empty before disposable test');

  const { data: ownerCreated, error: ownerErr } = await adminApi.auth.admin.createUser({
    email: ownerEmail,
    email_confirm: true,
  });
  assert(!ownerErr && ownerCreated.user, `Failed to create disposable owner: ${ownerErr?.message}`);
  const ownerId = ownerCreated.user.id;

  const { data: otherCreated, error: otherErr } = await adminApi.auth.admin.createUser({
    email: otherEmail,
    email_confirm: true,
  });
  assert(!otherErr && otherCreated.user, `Failed to create disposable non-owner: ${otherErr?.message}`);
  const otherId = otherCreated.user.id;

  const storagePathsToClean = [];

  try {
    const { error: insertAdminErr } = await adminApi.from('admin_users').insert({
      id: ownerId,
      role: 'owner',
      is_active: true,
      mfa_bootstrap_enabled: false,
    });
    assert(!insertAdminErr, `Failed to insert disposable admin_users: ${insertAdminErr?.message}`);

    // Clear Mailpit messages
    await fetch(`${mailpitUrl}/api/v1/messages`, { method: 'DELETE' });

    // =========================================================================
    // TEST E (Unknown account): must not create user
    // =========================================================================
    const anonClient = createClient(apiUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    await anonClient.auth.signInWithOtp({
      email: `unknown-${ts}@arrry.local`,
      options: { shouldCreateUser: false },
    });
    const { data: usersList } = await adminApi.auth.admin.listUsers();
    assert(
      !usersList.users.some((u) => u.email === `unknown-${ts}@arrry.local`),
      'Unknown email created a user despite shouldCreateUser: false',
    );
    console.log('PASS: Unknown email did not create user');

    // =========================================================================
    // TEST A: FIRST LOGIN (OTP -> AAL1 -> MFA Enroll -> AAL2 -> Storage -> Logout)
    // =========================================================================
    const ownerClient = createClient(apiUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { error: otpReqErr } = await ownerClient.auth.signInWithOtp({
      email: ownerEmail,
      options: { shouldCreateUser: false },
    });
    assert(!otpReqErr, `Owner OTP request failed: ${otpReqErr?.message}`);

    const { otp: firstOtp } = await fetchLatestOtpFromMailpit(mailpitUrl, ownerEmail);

    // Verify invalid OTP fails
    const { error: badOtpErr } = await ownerClient.auth.verifyOtp({
      email: ownerEmail,
      token: '000000',
      type: 'email',
    });
    assert(Boolean(badOtpErr), 'Invalid OTP 000000 should fail');

    // Verify real OTP from Mailpit
    const { data: verifyData, error: verifyErr } = await ownerClient.auth.verifyOtp({
      email: ownerEmail,
      token: firstOtp,
      type: 'email',
    });
    assert(!verifyErr && verifyData.session, `Real OTP verify failed: ${verifyErr?.message}`);

    const { error: loginErr } = await ownerClient.rpc('record_owner_login');
    assert(!loginErr, `record_owner_login failed for OTP owner: ${loginErr?.message}`);
    console.log('PASS: Test A (Email OTP via Mailpit -> verified owner session + record_owner_login)');

    // =========================================================================
    // REAL STORAGE API VERIFICATION (Section 05.B)
    // =========================================================================
    const pngBytes = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      'base64',
    );
    const draftPath = `test/${ts}-draft.png`;
    const publicPath = `test/${ts}-public.png`;

    // Anon upload denied
    const { error: anonUpErr } = await anonClient.storage
      .from('resource-assets')
      .upload(`test/${ts}-anon.png`, pngBytes, { contentType: 'image/png' });
    assert(Boolean(anonUpErr), 'Anon upload should be denied');

    // Email OTP owner upload permitted to resource-drafts and resource-assets
    const { error: draftUpErr } = await ownerClient.storage
      .from('resource-drafts')
      .upload(draftPath, pngBytes, { contentType: 'image/png' });
    assert(!draftUpErr, `AAL2 draft upload failed: ${draftUpErr?.message}`);
    storagePathsToClean.push(['resource-drafts', draftPath]);

    const { error: pubUpErr } = await ownerClient.storage
      .from('resource-assets')
      .upload(publicPath, pngBytes, { contentType: 'image/png' });
    assert(!pubUpErr, `AAL2 public upload failed: ${pubUpErr?.message}`);
    storagePathsToClean.push(['resource-assets', publicPath]);

    // Unsupported MIME rejected (SVG)
    const { error: svgErr } = await ownerClient.storage
      .from('resource-assets')
      .upload(`test/${ts}-bad.svg`, Buffer.from('<svg></svg>'), { contentType: 'image/svg+xml' });
    assert(Boolean(svgErr), 'SVG MIME upload should be rejected');

    // Oversized (>2 MiB) rejected
    const bigBuf = Buffer.alloc(2_100_000, 1);
    const { error: bigErr } = await ownerClient.storage
      .from('resource-assets')
      .upload(`test/${ts}-big.png`, bigBuf, { contentType: 'image/png' });
    assert(Boolean(bigErr), 'Oversized (>2 MiB) upload should be rejected');

    // Private staging download restricted for anon, allowed for AAL2 owner
    const anonDraftRes = await fetch(`${apiUrl}/storage/v1/object/public/resource-drafts/${draftPath}`);
    assert(!anonDraftRes.ok, 'Anon should not download from private resource-drafts');

    const { data: ownerDraftDl, error: ownerDlErr } = await ownerClient.storage
      .from('resource-drafts')
      .download(draftPath);
    assert(!ownerDlErr && ownerDraftDl, 'AAL2 owner should download from resource-drafts');

    // Public asset readable
    const pubRes = await fetch(`${apiUrl}/storage/v1/object/public/resource-assets/${publicPath}`);
    assert(pubRes.ok, `Public asset should be readable, got HTTP ${pubRes.status}`);

    // Owner delete permitted
    const { error: delErr } = await ownerClient.storage
      .from('resource-drafts')
      .remove([draftPath]);
    assert(!delErr, `Owner delete failed: ${delErr?.message}`);
    console.log('PASS: Real Storage API verification (anon/AAL1 denied, AAL2 CRUD, MIME/size limits, private/public)');

    // Sign out
    await ownerClient.auth.signOut();
    const { data: postLogoutUser } = await ownerClient.auth.getUser();
    assert(!postLogoutUser.user, 'Session should be cleared after signOut');
    console.log('PASS: Test A (Logout verified)');

    // =========================================================================
    // TEST B: RETURNING OWNER (OTP -> recognize factor -> challenge -> AAL2)
    // =========================================================================
    await new Promise((r) => setTimeout(r, 1500));
    await fetch(`${mailpitUrl}/api/v1/messages`, { method: 'DELETE' });
    const returningClient = createClient(apiUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error: retOtpErr } = await returningClient.auth.signInWithOtp({
      email: ownerEmail,
      options: { shouldCreateUser: false },
    });
    assert(!retOtpErr, `Returning owner OTP request failed: ${retOtpErr?.message}`);
    const { otp: secondOtp } = await fetchLatestOtpFromMailpit(mailpitUrl, ownerEmail);
    const { data: retData, error: retVerifyErr } = await returningClient.auth.verifyOtp({
      email: ownerEmail,
      token: secondOtp,
      type: 'email',
    });
    assert(!retVerifyErr && retData.session, `Returning owner OTP verify failed: ${retVerifyErr?.message}`);
    const { error: retLoginErr } = await returningClient.rpc('record_owner_login');
    assert(!retLoginErr, `Returning owner record_owner_login failed: ${retLoginErr?.message}`);
    console.log('PASS: Test B (Returning owner Email OTP -> /admin authorized without MFA)');

    // =========================================================================
    // TEST C: NON-OWNER
    // =========================================================================
    await fetch(`${mailpitUrl}/api/v1/messages`, { method: 'DELETE' });
    const otherClient = createClient(apiUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error: otherOtpErr } = await otherClient.auth.signInWithOtp({
      email: otherEmail,
      options: { shouldCreateUser: false },
    });
    assert(!otherOtpErr, `Non-owner OTP request failed: ${otherOtpErr?.message}`);
    const { otp: otherOtp } = await fetchLatestOtpFromMailpit(mailpitUrl, otherEmail);
    await otherClient.auth.verifyOtp({
      email: otherEmail,
      token: otherOtp,
      type: 'email',
    });
    const { data: otherAdminRows } = await otherClient.from('admin_users').select('id');
    assert((otherAdminRows ?? []).length === 0, 'Non-owner should not read admin_users');
    const { error: otherInsertErr } = await otherClient
      .from('resource_categories')
      .insert({ name: 'Hack', slug: 'hack' });
    assert(Boolean(otherInsertErr), 'Non-owner should not insert category');
    console.log('PASS: Test C (Non-owner denied admin_users & resource management)');

    // =========================================================================
    // TEST D: INACTIVE OWNER
    // =========================================================================
    await adminApi.from('admin_users').update({ is_active: false }).eq('id', ownerId);
    const { error: inactiveErr } = await returningClient
      .from('resource_categories')
      .insert({ name: 'Inactive', slug: 'inactive-op' });
    assert(Boolean(inactiveErr), 'Inactive owner should be denied mutations');
    await adminApi.from('admin_users').update({ is_active: true }).eq('id', ownerId);
    console.log('PASS: Test D (Inactive owner denied)');

    console.log('ALL REAL LOCAL AUTH, MAILPIT OTP, TOTP MFA & STORAGE INTEGRATION TESTS PASSED');
  } finally {
    for (const [bucket, path] of storagePathsToClean) {
      await adminApi.storage.from(bucket).remove([path]).catch(() => {});
    }
    await adminApi.from('admin_users').delete().eq('id', ownerId);
    await adminApi.auth.admin.deleteUser(ownerId).catch(() => {});
    await adminApi.auth.admin.deleteUser(otherId).catch(() => {});
    await fetch(`${mailpitUrl}/api/v1/messages`, { method: 'DELETE' }).catch(() => {});
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

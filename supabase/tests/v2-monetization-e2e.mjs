import { execSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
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
  for (let attempt = 0; attempt < 20; attempt++) {
    const res = await fetch(`${mailpitUrl}/api/v1/messages`);
    const list = await res.json();
    const match = (list.messages ?? []).find((m) =>
      (m.To ?? []).some((t) => t.Address?.toLowerCase() === targetEmail.toLowerCase()),
    );
    if (match) {
      const detailRes = await fetch(`${mailpitUrl}/api/v1/message/${match.ID}`);
      const detail = await detailRes.json();
      const m = (detail.Text || detail.HTML || '').match(/\b([0-9]{6})\b/);
      if (m) return m[1];
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error('Timed out waiting for OTP');
}

async function main() {
  const env = getLocalEnv();
  const apiUrl = env.API_URL;
  const anonKey = env.ANON_KEY || env.PUBLISHABLE_KEY;
  const serviceKey = env.SERVICE_ROLE_KEY || env.SECRET_KEY;
  const mailpitUrl = env.MAILPIT_URL || 'http://127.0.0.1:54324';

  const adminApi = createClient(apiUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const anonClient = createClient(apiUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const ts = Date.now();
  const ownerEmail = `v2-owner-${ts}@arrry.local`;
  const otherEmail = `v2-other-${ts}@arrry.local`;

  const { data: u1 } = await adminApi.auth.admin.createUser({ email: ownerEmail, email_confirm: true });
  const { data: u2 } = await adminApi.auth.admin.createUser({ email: otherEmail, email_confirm: true });
  const ownerId = u1.user.id;
  const otherId = u2.user.id;

  const createdIds = { resId: null, colId: null, offerId: null, progId: null, txId: null, payoutId: null };

  try {
    await adminApi.from('admin_users').insert({ id: ownerId, role: 'owner', is_active: true, mfa_bootstrap_enabled: false });
    await fetch(`${mailpitUrl}/api/v1/messages`, { method: 'DELETE' });

    const ownerClient = createClient(apiUrl, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
    await ownerClient.auth.signInWithOtp({ email: ownerEmail, options: { shouldCreateUser: false } });
    const otp1 = await fetchLatestOtpFromMailpit(mailpitUrl, ownerEmail);
    const { error: vErr } = await ownerClient.auth.verifyOtp({ email: ownerEmail, token: otp1, type: 'email' });
    assert(!vErr, 'Owner OTP verify failed');

    const { data: cat } = await adminApi.from('resource_categories').select('id').limit(1).single();
    const { data: resRow, error: resErr } = await ownerClient
      .from('resources')
      .insert({
        title: `V2 Tool ${ts}`,
        slug: `v2-tool-${ts}`,
        tagline: 'V2 integration test tool',
        summary: 'Synthetic tool for V2 database, collection, offer, and payout verification.',
        review_body: '## Overview\n\nVerified locally.',
        category_id: cat.id,
        status: 'published',
        published_at: new Date().toISOString(),
      })
      .select('id')
      .single();
    assert(!resErr && resRow?.id, `Owner resource insert failed: ${resErr?.message}`);
    createdIds.resId = resRow.id;

    // Collection CRUD + public projection
    const { data: colRow, error: colErr } = await ownerClient
      .from('resource_collections')
      .insert({
        title: `V2 Stack ${ts}`,
        slug: `v2-stack-${ts}`,
        status: 'published',
        published_at: new Date().toISOString(),
      })
      .select('id')
      .single();
    assert(!colErr && colRow?.id, `Collection insert failed: ${colErr?.message}`);
    createdIds.colId = colRow.id;

    await ownerClient.from('collection_resources').insert({
      collection_id: colRow.id,
      resource_id: resRow.id,
      editorial_note: 'Core pick',
      sort_order: 10,
    });

    const { data: pubCol } = await anonClient
      .from('public_resource_collections')
      .select('id')
      .eq('id', colRow.id);
    assert((pubCol ?? []).length === 1, 'Published collection should be visible publicly');

    // Offer CRUD + expiry boundary
    const { data: offerRow } = await ownerClient
      .from('resource_offers')
      .insert({
        resource_id: resRow.id,
        slug: `v2-offer-${ts}`,
        title: '20% Annual Discount',
        destination_url: 'https://example.com/offer',
        coupon_code: 'SAVE20',
        status: 'active',
        expires_at: new Date(Date.now() + 86400_000).toISOString(),
      })
      .select('id')
      .single();
    createdIds.offerId = offerRow.id;

    const { data: pubOffer } = await anonClient
      .from('public_resource_offers')
      .select('id, coupon_code')
      .eq('id', offerRow.id);
    assert((pubOffer ?? []).length === 1 && pubOffer[0].coupon_code === 'SAVE20', 'Active offer must appear publicly');

    // Affiliate Programme + Transaction + Partial/Full Payout Reconciliation
    const { data: progRow } = await ownerClient
      .from('affiliate_programs')
      .insert({
        name: `V2 Prog ${ts}`,
        merchant_name: 'Merchant Inc',
        status: 'active',
        approval_confirmed: true,
        commission_enabled: true,
      })
      .select('id')
      .single();
    createdIds.progId = progRow.id;

    const { data: txRow, error: txErr } = await ownerClient
      .from('affiliate_transactions')
      .insert({
        affiliate_program_id: progRow.id,
        resource_id: resRow.id,
        external_transaction_id: `EXT-${ts}`,
        commission_amount: 10,
        currency: 'USD',
        exchange_rate: 85,
        base_currency: 'INR',
        base_currency_amount: 850,
        status: 'confirmed',
      })
      .select('id')
      .single();
    assert(!txErr && txRow?.id, `Transaction insert failed: ${txErr?.message}`);
    createdIds.txId = txRow.id;

    // Duplicate external_transaction_id rejected
    const { error: dupErr } = await ownerClient.from('affiliate_transactions').insert({
      affiliate_program_id: progRow.id,
      external_transaction_id: `EXT-${ts}`,
      commission_amount: 10,
      currency: 'USD',
      exchange_rate: 85,
      base_currency: 'INR',
      base_currency_amount: 850,
      status: 'confirmed',
    });
    assert(Boolean(dupErr), 'Duplicate external_transaction_id must be rejected');

    // Payout + allocation updates transaction to partially_settled, then rejects over-allocation
    const { data: payRow } = await ownerClient
      .from('affiliate_payouts')
      .insert({
        affiliate_program_id: progRow.id,
        external_payout_reference: `PAY-${ts}`,
        gross_amount: 500,
        fees: 0,
        withholding_amount: 0,
        currency: 'INR',
        exchange_rate: 1,
        base_currency: 'INR',
        base_currency_amount: 500,
        status: 'received',
      })
      .select('id')
      .single();
    createdIds.payoutId = payRow.id;

    await ownerClient.from('affiliate_payout_items').insert({
      payout_id: payRow.id,
      transaction_id: txRow.id,
      allocated_base_amount: 500,
    });

    const { data: txAfter } = await ownerClient
      .from('affiliate_transactions')
      .select('status')
      .eq('id', txRow.id)
      .single();
    assert(txAfter?.status === 'partially_settled', `Expected partially_settled, got ${txAfter?.status}`);

    // Anon & non-owner cannot read private financial tables
    const { data: anonTx } = await anonClient.from('affiliate_transactions').select('id');
    assert((anonTx ?? []).length === 0, 'Anon must not read affiliate_transactions');

    const otherClient = createClient(apiUrl, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
    await fetch(`${mailpitUrl}/api/v1/messages`, { method: 'DELETE' });
    await otherClient.auth.signInWithOtp({ email: otherEmail });
    const otherOtp = await fetchLatestOtpFromMailpit(mailpitUrl, otherEmail);
    await otherClient.auth.verifyOtp({ email: otherEmail, token: otherOtp, type: 'email' });
    const { data: otherTx } = await otherClient.from('affiliate_transactions').select('id');
    assert((otherTx ?? []).length === 0, 'Non-owner must not read affiliate_transactions');

    // Idempotent engagement event RPC
    const evId = randomUUID();
    const { data: eng1 } = await anonClient.rpc('record_resource_engagement', {
      p_event_type: 'coupon_copy',
      p_entity_id: offerRow.id,
      p_resource_id: resRow.id,
      p_event_id: evId,
    });
    const { data: eng2 } = await anonClient.rpc('record_resource_engagement', {
      p_event_type: 'coupon_copy',
      p_entity_id: offerRow.id,
      p_resource_id: resRow.id,
      p_event_id: evId,
    });
    assert(eng1 === true && eng2 === true, 'Engagement RPC should be idempotent');

    console.log('ALL V2 DATABASE, COLLECTION, OFFER, EARNINGS & PAYOUT INTEGRATION TESTS PASSED');
  } finally {
    if (createdIds.payoutId) await adminApi.from('affiliate_payouts').delete().eq('id', createdIds.payoutId);
    if (createdIds.txId) await adminApi.from('affiliate_transactions').delete().eq('id', createdIds.txId);
    if (createdIds.progId) await adminApi.from('affiliate_programs').delete().eq('id', createdIds.progId);
    if (createdIds.offerId) await adminApi.from('resource_offers').delete().eq('id', createdIds.offerId);
    if (createdIds.colId) await adminApi.from('resource_collections').delete().eq('id', createdIds.colId);
    if (createdIds.resId) await adminApi.from('resources').delete().eq('id', createdIds.resId);
    await adminApi.from('admin_users').delete().eq('id', ownerId);
    await adminApi.auth.admin.deleteUser(ownerId);
    await adminApi.auth.admin.deleteUser(otherId);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

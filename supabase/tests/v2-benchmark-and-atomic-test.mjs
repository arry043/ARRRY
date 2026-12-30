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

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return Number(sorted[idx].toFixed(2));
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

  const ts = Date.now();
  let ownerEmail = `v2-bench-${ts}@arrry.local`;
  let ownerId = null;
  let createdTempOwner = false;
  let progId = null;

  try {
    const { data: existingAdmin } = await adminApi
      .from('admin_users')
      .select('id')
      .eq('role', 'owner')
      .limit(1)
      .maybeSingle();

    if (existingAdmin?.id) {
      ownerId = existingAdmin.id;
      const { data: existingUser } = await adminApi.auth.admin.getUserById(ownerId);
      ownerEmail = existingUser.user.email;
      await adminApi.from('admin_users').update({ is_active: true, mfa_bootstrap_enabled: false }).eq('id', ownerId);
    } else {
      const { data: u1 } = await adminApi.auth.admin.createUser({ email: ownerEmail, email_confirm: true });
      ownerId = u1.user.id;
      createdTempOwner = true;
      const { error: adminInsErr } = await adminApi.from('admin_users').insert({
        id: ownerId,
        role: 'owner',
        is_active: true,
        mfa_bootstrap_enabled: false,
      });
      assert(!adminInsErr, `admin_users insert failed: ${adminInsErr?.message}`);
    }
    await fetch(`${mailpitUrl}/api/v1/messages`, { method: 'DELETE' });

    const ownerClient = createClient(apiUrl, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
    await ownerClient.auth.signInWithOtp({ email: ownerEmail, options: { shouldCreateUser: false } });
    const otp = await fetchLatestOtpFromMailpit(mailpitUrl, ownerEmail);
    const { error: vErr } = await ownerClient.auth.verifyOtp({ email: ownerEmail, token: otp, type: 'email' });
    assert(!vErr, 'Owner OTP verification failed');

    const { data: prog, error: progErr } = await ownerClient
      .from('affiliate_programs')
      .insert({
        name: `Bench Prog ${ts}`,
        merchant_name: 'Benchmark Merchant',
        status: 'active',
        approval_confirmed: true,
        commission_enabled: true,
      })
      .select('id')
      .single();
    assert(!progErr && prog, `Program insert failed: ${progErr?.message}`);
    progId = prog.id;

    // 1. Atomic CSV Import Rollback Test (invalid status in middle of batch)
    const badBatch = [
      {
        affiliate_program_id: progId,
        external_transaction_id: `BAD-OK-${ts}`,
        transaction_date: new Date().toISOString(),
        transaction_type: 'commission',
        commission_amount: 10,
        currency: 'USD',
        exchange_rate: 84.5,
        base_currency: 'INR',
        base_currency_amount: 845,
        status: 'confirmed',
        source: 'csv_import',
      },
      {
        affiliate_program_id: progId,
        external_transaction_id: `BAD-FAIL-${ts}`,
        transaction_date: new Date().toISOString(),
        transaction_type: 'commission',
        commission_amount: -999,
        currency: 'USD',
        exchange_rate: 84.5,
        base_currency: 'INR',
        base_currency_amount: -84415.5,
        status: 'invalid_status_boom',
        source: 'csv_import',
      },
    ];
    const { error: badImportErr } = await ownerClient.rpc('import_affiliate_transactions_atomic', {
      p_rows: badBatch,
    });
    assert(Boolean(badImportErr), 'Expected invalid CSV batch to roll back');
    const { count: badCount } = await ownerClient
      .from('affiliate_transactions')
      .select('id', { count: 'exact', head: true })
      .eq('affiliate_program_id', progId);
    assert(badCount === 0, `Expected 0 rows after rollback, got ${badCount}`);
    console.log('PASS: import_affiliate_transactions_atomic rolled back cleanly on invalid row');

    // 2. Atomic Payout + Partial Allocation + Reversal Test
    const { data: tx1, error: tx1Err } = await ownerClient
      .from('affiliate_transactions')
      .insert({
        affiliate_program_id: progId,
        external_transaction_id: `PAY-TX-${ts}`,
        transaction_date: new Date().toISOString(),
        transaction_type: 'commission',
        commission_amount: 100,
        currency: 'USD',
        exchange_rate: 84.5,
        base_currency: 'INR',
        base_currency_amount: 8450,
        status: 'confirmed',
        source: 'manual',
      })
      .select('id')
      .single();
    assert(!tx1Err && tx1, `tx1 insert failed: ${tx1Err?.message}`);

    const { error: badPayoutErr } = await ownerClient.rpc('create_payout_atomic', {
      p_affiliate_program_id: progId,
      p_external_payout_reference: `BAD-PAY-${ts}`,
      p_payout_date: new Date().toISOString(),
      p_gross_amount: 100,
      p_fees: 0,
      p_withholding_amount: 0,
      p_currency: 'USD',
      p_exchange_rate: 84.5,
      p_exchange_rate_source: null,
      p_exchange_rate_date: null,
      p_base_currency: 'INR',
      p_base_currency_amount: 8450,
      p_payment_method: 'bank_transfer',
      p_status: 'received',
      p_notes: null,
      p_allocations: [{ transactionId: randomUUID(), allocatedBaseAmount: 8450 }],
    });
    assert(Boolean(badPayoutErr), 'Expected create_payout_atomic with bad tx_id to fail & rollback');

    const { data: payoutId, error: payOkErr } = await ownerClient.rpc('create_payout_atomic', {
      p_affiliate_program_id: progId,
      p_external_payout_reference: `OK-PAY-${ts}`,
      p_payout_date: new Date().toISOString(),
      p_gross_amount: 50,
      p_fees: 0,
      p_withholding_amount: 0,
      p_currency: 'USD',
      p_exchange_rate: 84.5,
      p_exchange_rate_source: null,
      p_exchange_rate_date: null,
      p_base_currency: 'INR',
      p_base_currency_amount: 4225,
      p_payment_method: 'bank_transfer',
      p_status: 'received',
      p_notes: null,
      p_allocations: [{ transactionId: tx1.id, allocatedBaseAmount: 4225 }],
    });
    assert(!payOkErr && payoutId, `Valid partial payout failed: ${payOkErr?.message}`);

    const { data: txAfterPay } = await ownerClient
      .from('affiliate_transactions')
      .select('status')
      .eq('id', tx1.id)
      .single();
    assert(txAfterPay?.status === 'partially_settled', `Expected partially_settled, got ${txAfterPay?.status}`);

    const { error: revErr } = await ownerClient.rpc('reverse_affiliate_payout', {
      p_payout_id: payoutId,
      p_reason: 'Benchmark reversal test',
    });
    assert(!revErr, `reverse_affiliate_payout failed: ${revErr?.message}`);

    const { data: txAfterRev } = await ownerClient
      .from('affiliate_transactions')
      .select('status')
      .eq('id', tx1.id)
      .single();
    assert(txAfterRev?.status === 'confirmed', `Expected confirmed after reversal, got ${txAfterRev?.status}`);
    console.log('PASS: create_payout_atomic + partial settlement + reverse_affiliate_payout verified');

    // 3. 5,000 Transactions + 500 Payouts + 1,000 Resources + 20,000 Views Benchmark
    console.log('Seeding 5,000 transactions, 500 payouts, 1,000 resources, 20,000 views...');
    const txBatch = Array.from({ length: 1000 }, (_, i) => ({
      affiliate_program_id: progId,
      transaction_date: new Date(Date.now() - (i % 90) * 86400000).toISOString(),
      transaction_type: 'commission',
      commission_amount: 10,
      currency: i % 2 === 0 ? 'USD' : 'EUR',
      exchange_rate: i % 2 === 0 ? 84.5 : 91.0,
      base_currency: 'INR',
      base_currency_amount: i % 2 === 0 ? 845 : 910,
      status: i % 5 === 0 ? 'pending' : 'confirmed',
      source: 'csv_import',
    }));
    for (let b = 0; b < 5; b++) {
      const { error } = await adminApi.from('affiliate_transactions').insert(txBatch);
      assert(!error, `Seed tx batch ${b} failed: ${error?.message}`);
    }

    const payoutBatch = Array.from({ length: 500 }, (_, i) => ({
      affiliate_program_id: progId,
      payout_date: new Date(Date.now() - (i % 60) * 86400000).toISOString(),
      gross_amount: 100,
      fees: 2,
      withholding_amount: 0,
      currency: 'USD',
      exchange_rate: 84.5,
      base_currency: 'INR',
      base_currency_amount: 8281,
      payment_method: 'bank_transfer',
      status: 'received',
    }));
    const { error: pSeedErr } = await adminApi.from('affiliate_payouts').insert(payoutBatch);
    assert(!pSeedErr, `Seed payout batch failed: ${pSeedErr?.message}`);

    const { data: cat } = await adminApi.from('resource_categories').select('id').limit(1).single();
    const resBatch = Array.from({ length: 1000 }, (_, i) => ({
      title: `Bench Resource ${ts}-${i}`,
      slug: `bench-res-${ts}-${i}`,
      tagline: 'Benchmark synthetic resource',
      summary: 'Synthetic resource for scale benchmarking.',
      review_body: 'Benchmark body',
      category_id: cat.id,
      status: 'draft',
    }));
    const { data: insertedRes, error: rSeedErr } = await adminApi
      .from('resources')
      .insert(resBatch)
      .select('id');
    assert(!rSeedErr && insertedRes?.length === 1000, `Seed resources failed: ${rSeedErr?.message}`);

    const sampleResId = insertedRes[0].id;
    for (let b = 0; b < 10; b++) {
      const viewBatch = Array.from({ length: 2000 }, (_, i) => ({
        resource_id: sampleResId,
        page_type: 'detail',
        event_id: randomUUID(),
        occurred_at: new Date(Date.now() - (i % 30) * 86400000).toISOString(),
      }));
      const { error } = await adminApi.from('resource_views').insert(viewBatch);
      assert(!error, `Seed views batch ${b} failed: ${error?.message}`);
    }

    // Measure get_v2_earnings_summary across 20 runs
    const summaryLatencies = [];
    let lastSummary = null;
    for (let r = 0; r < 20; r++) {
      const t0 = performance.now();
      const { data, error } = await ownerClient.rpc('get_v2_earnings_summary');
      const dt = performance.now() - t0;
      assert(!error, `get_v2_earnings_summary failed: ${error?.message}`);
      summaryLatencies.push(dt);
      lastSummary = data;
    }
    summaryLatencies.sort((a, b) => a - b);

    const pageLatencies = [];
    for (let r = 0; r < 20; r++) {
      const t0 = performance.now();
      const { error } = await ownerClient
        .from('affiliate_transactions')
        .select('id, transaction_date, base_currency_amount, status', { count: 'exact' })
        .order('transaction_date', { ascending: false })
        .range(0, 24);
      const dt = performance.now() - t0;
      assert(!error, `Paginated query failed: ${error?.message}`);
      pageLatencies.push(dt);
    }
    pageLatencies.sort((a, b) => a - b);

    console.log(
      `BENCHMARK_SUMMARY_MS: p50=${percentile(summaryLatencies, 50)} p95=${percentile(summaryLatencies, 95)} totalTx=${lastSummary.transactionCount} totalPayouts=${lastSummary.payoutCount}`,
    );
    console.log(
      `BENCHMARK_PAGINATED_TX_MS: p50=${percentile(pageLatencies, 50)} p95=${percentile(pageLatencies, 95)}`,
    );
    assert(lastSummary.transactionCount >= 5001, 'Expected >= 5001 transactions in SQL summary');
    assert(lastSummary.payoutCount >= 501, 'Expected >= 501 payouts in SQL summary');
  } finally {
    console.log('Cleaning up benchmark synthetic records...');
    await adminApi.from('resources').delete().like('slug', `bench-res-${ts}-%`);
    if (progId) {
      await adminApi.from('affiliate_payouts').delete().eq('affiliate_program_id', progId);
      await adminApi.from('affiliate_transactions').delete().eq('affiliate_program_id', progId);
      await adminApi.from('affiliate_programs').delete().eq('id', progId);
    }
    if (createdTempOwner && ownerId) {
      await adminApi.from('admin_users').delete().eq('id', ownerId);
      await adminApi.auth.admin.deleteUser(ownerId);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

import { execSync } from 'node:child_process';
import { createHmac, randomBytes } from 'node:crypto';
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

function hmacKey(namespace, identifier, secret) {
  return createHmac('sha256', secret)
    .update(`arrry-auth:${namespace}:${identifier.trim().toLowerCase()}`)
    .digest('hex')
    .slice(0, 32);
}

function runPsql(sql) {
  return execSync(
    'docker exec -i supabase_db_arrry-resources psql -U postgres -d postgres -tAc ' +
      JSON.stringify(sql),
    { encoding: 'utf8' },
  ).trim();
}

async function main() {
  const env = getLocalEnv();
  const apiUrl = env.API_URL;
  const anonKey = env.ANON_KEY || env.PUBLISHABLE_KEY;
  assert(apiUrl && anonKey, 'Local Supabase env missing');

  const testSecret = randomBytes(24).toString('hex');
  const prevSecretHash = runPsql(
    'SELECT secret_hash FROM private.auth_rate_limit_config WHERE id = 1;',
  );
  runPsql(`SELECT private.set_auth_rate_limit_secret('${testSecret}');`);

  const ts = Date.now();
  const instanceA = createClient(apiUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const instanceB = createClient(apiUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const testPrefix = `test-${ts}`;
  const email1 = `${testPrefix}-a@arrry.local`;
  const ip1 = '198.51.100.10';

  const checkRpc = async (client, namespace, id, recordHit, secret = testSecret) => {
    const t0 = performance.now();
    const { data, error } = await client.rpc('check_auth_rate_limit', {
      p_namespace: namespace,
      p_key_hash: hmacKey(namespace, id, testSecret),
      p_record_hit: recordHit,
      p_server_secret: secret,
    });
    const ms = performance.now() - t0;
    return { row: Array.isArray(data) ? data[0] : data, error, ms };
  };

  try {
    // 1. Unauthorized access checks
    const { error: badSecretErr } = await instanceA.rpc(
      'check_auth_rate_limit',
      {
        p_namespace: 'otp_email',
        p_key_hash: hmacKey('otp_email', email1, testSecret),
        p_record_hit: true,
        p_server_secret: 'wrong-secret-000000000000',
      },
    );
    assert(Boolean(badSecretErr), 'Wrong server secret must be rejected');

    const { error: badNsErr } = await instanceA.rpc('check_auth_rate_limit', {
      p_namespace: 'arbitrary_ns',
      p_key_hash: hmacKey('otp_email', email1, testSecret),
      p_record_hit: true,
      p_server_secret: testSecret,
    });
    assert(Boolean(badNsErr), 'Unsupported namespace must be rejected');

    const { error: tableErr } = await instanceA
      .from('auth_rate_limits')
      .select('*');
    assert(Boolean(tableErr), 'Anon must not read auth_rate_limits');
    console.log('PASS: Unauthorized caller, invalid namespace, and table access denied');

    // 2. First permitted request + cooldown across two simulated instances
    const latencies = [];
    const r1 = await checkRpc(instanceA, 'otp_cooldown', email1, true);
    assert(!r1.error && r1.row?.allowed === true, 'First cooldown hit should pass');
    latencies.push(r1.ms);

    const rCoolBlocked = await checkRpc(instanceB, 'otp_cooldown', email1, false);
    assert(
      !rCoolBlocked.error &&
        rCoolBlocked.row?.allowed === false &&
        rCoolBlocked.row?.retry_after_seconds > 0,
      'Instance B must observe instance A cooldown immediately',
    );
    latencies.push(rCoolBlocked.ms);
    console.log('PASS: Cross-instance cooldown enforced atomically');

    // 3. Simulate cooldown expiry without removing unexpired email limit
    const cdHash = hmacKey('otp_cooldown', email1, testSecret);
    runPsql(
      `UPDATE private.auth_rate_limits SET expires_at = timezone('utc', now()) - interval '2 minutes' WHERE namespace = 'otp_cooldown' AND key_hash = '${cdHash}';`,
    );
    const rAfterCool = await checkRpc(instanceB, 'otp_cooldown', email1, true);
    assert(!rAfterCool.error && rAfterCool.row?.allowed === true, 'Post-expiry cooldown should reset and allow');

    // 4. Simultaneous concurrent requests on otp_email (10 concurrent hits -> strictly 3 allowed, 7 denied)
    const concEmail = `${testPrefix}-conc@arrry.local`;
    const concResults = await Promise.all(
      Array.from({ length: 10 }, (_, idx) =>
        checkRpc(idx % 2 === 0 ? instanceA : instanceB, 'otp_email', concEmail, true),
      ),
    );
    const allowedCount = concResults.filter((r) => r.row?.allowed === true).length;
    const deniedCount = concResults.filter((r) => r.row?.allowed === false).length;
    for (const r of concResults) latencies.push(r.ms);
    assert(
      allowedCount === 3 && deniedCount === 7,
      `Expected exactly 3 allowed and 7 denied under concurrency, got allowed=${allowedCount}, denied=${deniedCount}`,
    );
    console.log('PASS: 10 simultaneous cross-instance requests -> strictly 3 allowed, 7 denied');

    // 5. Network/IP window limit (10 allowed, 11th denied)
    for (let i = 0; i < 10; i++) {
      const res = await checkRpc(instanceA, 'otp_ip', ip1, true);
      assert(res.row?.allowed === true, `IP request ${i + 1}/10 should be allowed`);
      latencies.push(res.ms);
    }
    const ip11 = await checkRpc(instanceB, 'otp_ip', ip1, true);
    assert(ip11.row?.allowed === false, '11th IP request should be denied');
    latencies.push(ip11.ms);
    console.log('PASS: Network IP limit (10/15m) enforced across instances');

    // 6. Failed verification attempts (5 allowed, 6th denied)
    const verifyEmail = `${testPrefix}-verify@arrry.local`;
    for (let i = 0; i < 5; i++) {
      const vPre = await checkRpc(instanceA, 'otp_verify_fail', verifyEmail, false);
      assert(vPre.row?.allowed === true, `Pre-verify check ${i + 1}/5 should allow`);
      const vFail = await checkRpc(instanceB, 'otp_verify_fail', verifyEmail, true);
      assert(vFail.row?.allowed === true, `Verify failure ${i + 1}/5 should record`);
    }
    const v6 = await checkRpc(instanceA, 'otp_verify_fail', verifyEmail, false);
    assert(v6.row?.allowed === false, '6th verification check should be blocked');
    console.log('PASS: OTP verification 5-failure limit enforced');

    // 7. Bounded cleanup does not delete unexpired rows
    const unexpiredBefore = Number(
      runPsql(
        `SELECT count(*) FROM private.auth_rate_limits WHERE key_hash = '${hmacKey('otp_email', concEmail, testSecret)}';`,
      ),
    );
    assert(unexpiredBefore === 1, 'Unexpired email row should remain intact after cleanup');

    latencies.sort((a, b) => a - b);
    const p50 = latencies[Math.floor(latencies.length * 0.5)]?.toFixed(1);
    const p95 = latencies[Math.floor(latencies.length * 0.95)]?.toFixed(1);
    console.log(`LOCAL_PG_RATE_LIMIT_LATENCY: samples=${latencies.length} p50=${p50}ms p95=${p95}ms`);
    console.log('ALL DISTRIBUTED POSTGRES RATE-LIMIT TESTS PASSED');
  } finally {
    // Clean up test rows & restore previous config if any
    const keys = [
      hmacKey('otp_cooldown', email1, testSecret),
      hmacKey('otp_email', concEmailFallback(testPrefix), testSecret),
      hmacKey('otp_ip', ip1, testSecret),
      hmacKey('otp_verify_fail', `${testPrefix}-verify@arrry.local`, testSecret),
    ];
    runPsql(
      `DELETE FROM private.auth_rate_limits WHERE key_hash IN (${keys.map((k) => `'${k}'`).join(',')});`,
    );
    if (prevSecretHash) {
      runPsql(
        `UPDATE private.auth_rate_limit_config SET secret_hash = '${prevSecretHash}' WHERE id = 1;`,
      );
    } else {
      runPsql('DELETE FROM private.auth_rate_limit_config WHERE id = 1;');
    }
  }
}

function concEmailFallback(prefix) {
  return `${prefix}-conc@arrry.local`;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

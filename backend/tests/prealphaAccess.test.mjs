import test from 'node:test';
import assert from 'node:assert/strict';
import { prealphaWriteAccess } from '../middleware/prealphaAccess.js';
import { canReadDiagnostics } from '../utils/diagnosticAccess.js';

test('pre-alpha web write guard denies anonymous and unaccepted access, preserving read APIs', async () => {
  let tester = null;
  const middleware = prealphaWriteAccess({ findOne: async () => tester });
  async function run(method, path, key) {
    let status, passed = false;
    const res = { status(code) { status = code; return this; }, json() {} };
    await middleware({ method, path, get: () => key }, res, () => { passed = true; });
    return { status, passed };
  }
  assert.equal((await run('GET', '/offers')).passed, true);
  assert.equal((await run('POST', '/offers/nearby')).passed, true);
  assert.equal((await run('POST', '/offers/nearby-noauth')).passed, true);
  for (const path of ['/offers', '/offers/id/notify-now', '/providers', '/categories', '/uploads']) {
    assert.equal((await run('POST', path)).status, 401);
    assert.equal((await run('POST', path, 'SYNTHETIC')).status, 403);
  }
  tester = { status: 'validated' };
  assert.equal((await run('PUT', '/offers/id', 'SYNTHETIC')).status, 403);
  tester = { status: 'accepted', acceptedAt: new Date(), ndaVersion: 'v1.0' };
  assert.equal((await run('POST', '/offers', 'SYNTHETIC')).passed, true);
  assert.equal(canReadDiagnostics({ headers: {} }, ''), false);
  assert.equal(canReadDiagnostics({ headers: { 'x-diag-token': 'wrong' } }, 'SYNTHETIC'), false);
  assert.equal(canReadDiagnostics({ headers: { 'x-diag-token': 'SYNTHETIC' } }, 'SYNTHETIC'), true);
});

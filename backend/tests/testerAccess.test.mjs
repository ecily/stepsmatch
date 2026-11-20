import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createTesterAccessRouter } from '../routes/testerAccess.js';

test('isolated NDA lifecycle, authorization and real APK delivery', async t => {
  let doc = { key: 'SYNTHETIC', status: 'pending' }, fail = false;
  const Tester = {
    async findOne({ key }) { return key === doc.key ? structuredClone(doc) : null; },
    async findOneAndUpdate(q, update) {
      if (fail) throw new Error('isolated persistence failure');
      if (q.key !== doc.key || (q.status && q.status !== doc.status)) return null;
      if (q.$or && !(doc.status === 'validated' || doc.ndaVersion !== 'v1.0')) return null;
      Object.assign(doc, update.$set); return structuredClone(doc);
    }
  };
  let config = {}; let denied = false;
  const app = express(); app.use(express.json());
  app.use('/testers', createTesterAccessRouter({ Tester, artifact: () => config, openArtifact: async (...args) => { if (denied) throw Object.assign(new Error(), { code: "EACCES" }); return (await import("node:fs/promises")).open(...args); } }));
  app.use('/apk', createTesterAccessRouter({ Tester, downloadOnly: true, artifact: () => config, openArtifact: async (...args) => { if (denied) throw Object.assign(new Error(), { code: "EACCES" }); return (await import("node:fs/promises")).open(...args); } }));
  const server = await new Promise(r => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  t.after(() => new Promise(r => server.close(r)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const request = (url, body, key) => fetch(base + url, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', ...(key ? { 'X-Tester-Key': key } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  await t.test('invalid key and manipulated browser flags cannot authorize', async () => {
    assert.equal((await request('/testers/validate', { key: 'INVALID' })).status, 404);
    assert.equal((await request('/testers/apk?stepsmatch_ndaa_accepted=1')).status, 401);
    assert.equal((await request('/apk')).status, 401);
    assert.equal((await request('/testers/session', null, 'INVALID')).status, 401);
  });
  await t.test('pending tester must validate and cannot download', async () => {
    assert.equal((await request('/testers/accept', { key: doc.key, ndaVersion: 'v1.0' })).status, 409);
    assert.equal((await request('/testers/validate', { key: doc.key })).status, 200);
    assert.equal(doc.status, 'validated');
    assert.equal((await request('/testers/apk', null, doc.key)).status, 403);
  });
  await t.test('failed persistence gives no positive acceptance', async () => {
    fail = true; assert.equal((await request('/testers/accept', { key: doc.key, ndaVersion: 'v1.0' })).status, 503); fail = false;
    assert.equal(doc.status, 'validated');
  });
  await t.test('acceptance and retries preserve version and timestamps', async () => {
    assert.equal((await request('/testers/accept', { key: doc.key, ndaVersion: 'v1.0' })).status, 200);
    const before = structuredClone(doc);
    await request('/testers/validate', { key: doc.key });
    await request('/testers/accept', { key: doc.key, ndaVersion: 'v1.0' });
    assert.deepEqual(doc, before);
    assert.equal((await (await request('/testers/session', null, doc.key)).json()).tester.accepted, true);
  });
  await t.test('missing artifact and invalid digest fail closed', async () => {
    assert.equal((await request('/testers/apk', null, doc.key)).status, 503);
    config = { file: resolve('missing-apk.apk'), sha256: '0'.repeat(64) };
    assert.equal((await request('/testers/apk', null, doc.key)).status, 503);
  });
  const file = resolve(process.env.STEPSMATCH_TEST_APK_PATH || 'backend/private/StepsMatchV2.apk');
  let bytes; try { bytes = await readFile(file); } catch { /* optional real artifact */ }
  await t.test('authorized download returns exact real APK; corrupt hash is denied', { skip: !bytes }, async () => {
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    if (!process.env.STEPSMATCH_TEST_APK_PATH) {
      const release = JSON.parse(await readFile('backend/private/release.json', 'utf8'));
      assert.equal(sha256, release.sha256);
      assert.equal(bytes.length, release.bytes);
    }
    config = { file, sha256: '0'.repeat(64) };
    assert.equal((await request('/testers/apk', null, doc.key)).status, 503);
    config = { file, sha256 };
    denied = true;
    assert.equal((await request('/testers/apk', null, doc.key)).status, 503);
    denied = false;
    const response = await request('/testers/apk', null, doc.key);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /android.package-archive/);
    assert.match(response.headers.get('content-disposition'), /attachment/);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(Number(response.headers.get('content-length')), (await stat(file)).size);
    assert.equal(createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex'), sha256);
  });
});

test('frontend entrypoint source contracts and no local acceptance bypass', async () => {
  const load = p => readFile('frontend/src/' + p, 'utf8');
  assert.match(await load('components/Navbar.jsx'), /to="\/tester"/);
  assert.match(await load('pages/LandingPage.jsx'), /to="\/tester"/);
  assert.doesNotMatch(await load('pages/LandingPage.jsx'), /PREALPHA-DEMO|VITE_TESTER_ACCESS_KEY|stepsmatchTesterAccessAccepted/);
  assert.doesNotMatch(await load('pages/TesterGate.jsx'), /stepsmatch_ndaa_accepted/);
  assert.doesNotMatch(await load('pages/NDA.jsx'), /setItem\("stepsmatch_ndaa_accepted/);
  assert.match(await load('pages/Download.jsx'), /testers\/session/);
  assert.match(await load('pages/Download.jsx'), /testers\/apk/);
});

test('APK is excluded from public frontend distribution', async () => {
  await assert.rejects(stat('frontend/public/StepsMatchV2.apk'), { code: 'ENOENT' });
});

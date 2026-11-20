import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { verifyReleaseArtifact } from '../utils/releaseArtifact.js';

test('packaged APK resolves independently of working directory; overrides fail closed', async () => {
  const artifact = await verifyReleaseArtifact({});
  assert.equal(artifact.manifest.versionName, '1.0.2');
  assert.equal(artifact.manifest.versionCode, 3);
  assert.equal(artifact.manifest.packageName, 'com.ecily.stepsmatch');
  assert.equal(artifact.size, artifact.manifest.bytes);
  await assert.rejects(verifyReleaseArtifact({ APK_FILE_PATH: artifact.file }));
  await assert.rejects(verifyReleaseArtifact({ APK_FILE_PATH: artifact.file, APK_SHA256: '0'.repeat(64) }));
  const process = spawnSync('node', ['scripts/start.mjs'], {
    cwd: 'backend', encoding: 'utf8',
    env: { ...globalThis.process.env, APK_FILE_PATH: artifact.file, APK_SHA256: '0'.repeat(64) },
  });
  assert.equal(process.status, 1);
  assert.match(process.stderr, /Release startup failed/);
  assert.doesNotMatch(process.stdout, /MongoDB|poller/);
});

import { readFile, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export async function verifyReleaseArtifact(env = process.env) {
  const manifest = JSON.parse(await readFile(new URL('../private/release.json', import.meta.url), 'utf8'));
  const override = Boolean(env.APK_FILE_PATH || env.APK_SHA256);
  const file = override ? env.APK_FILE_PATH : fileURLToPath(new URL('../private/StepsMatchV2.apk', import.meta.url));
  const sha256 = override ? env.APK_SHA256 : manifest.sha256;
  if (!file || !path.isAbsolute(file) || !/^[a-f0-9]{64}$/i.test(sha256 || '')) throw new Error('APK path/hash configuration incomplete');
  const info = await stat(file);
  if (!info.isFile()) throw new Error('APK file missing');
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  if (hash.digest('hex') !== sha256.toLowerCase()) throw new Error('APK integrity mismatch');
  return { file, sha256, manifest, size: info.size };
}

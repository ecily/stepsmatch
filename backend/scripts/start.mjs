import 'dotenv/config';
import { verifyReleaseArtifact } from '../utils/releaseArtifact.js';

// Fail before connecting to MongoDB or starting jobs if the release is incomplete.
try {
  const artifact = await verifyReleaseArtifact();
  process.env.APK_FILE_PATH = artifact.file;
  process.env.APK_SHA256 = artifact.sha256;
  await import('../server.js');
} catch {
  console.error('Release startup failed: verify private APK file and hash configuration.');
  process.exitCode = 1;
}

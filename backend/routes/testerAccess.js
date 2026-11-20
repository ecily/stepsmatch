import express from 'express';
import { open } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
const version = 'v1.0';
const validKey = v => typeof v === 'string' && v.trim().length <= 256 ? v.trim() : '';
const accepted = t => t?.status === 'accepted' && !!t.acceptedAt && t.ndaVersion === version;
const summary = t => ({ name: t.name, email: t.email, gateModalMessage: t.gateModalMessage || "", status: t.status, accepted: accepted(t), ndaVersion: t.ndaVersion, acceptedAt: t.acceptedAt });
export function createTesterAccessRouter({ Tester, downloadOnly = false, openArtifact = open, artifact = () => ({ file: process.env.APK_FILE_PATH, sha256: process.env.APK_SHA256 }) }) {
  const router = express.Router();
  router.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  const guard = handler => async (req, res, next) => {
    try { await handler(req, res); } catch (error) {
      if (res.headersSent) return next(error);
      res.status(503).json({ ok: false, message: 'Dienst derzeit nicht verfügbar.' });
    }
  };
  if (!downloadOnly) {
    router.get('/session', guard(async (req, res) => {
      const key = validKey(req.get('X-Tester-Key'));
      const tester = key && await Tester.findOne({ key });
      if (!tester) return res.status(401).json({ ok: false });
      res.json({ ok: true, tester: summary(tester) });
    }));
    router.post('/validate', guard(async (req, res) => {
      const key = validKey(req.body?.key);
      if (!key) return res.status(400).json({ ok: false });
      await Tester.findOneAndUpdate({ key, status: 'pending' }, { $set: { status: 'validated', validatedAt: new Date() } });
      const tester = await Tester.findOne({ key });
      if (!tester) return res.status(404).json({ ok: false, message: 'Ungültiger Key.' });
      res.json({ ok: true, tester: summary(tester) });
    }));
    router.post('/accept', guard(async (req, res) => {
      const key = validKey(req.body?.key);
      if (!key || req.body?.ndaVersion !== version) return res.status(400).json({ ok: false });
      let tester = await Tester.findOne({ key });
      if (!tester) return res.status(404).json({ ok: false });
      if (!accepted(tester)) {
        if (!tester.validatedAt || !['validated', 'accepted'].includes(tester.status)) return res.status(409).json({ ok: false });
        await Tester.findOneAndUpdate({ key, $or: [{ status: 'validated' }, { ndaVersion: { $ne: version } }] }, { $set: { status: 'accepted', acceptedAt: new Date(), ndaVersion: version } });
        tester = await Tester.findOne({ key });
      }
      if (!accepted(tester)) return res.status(409).json({ ok: false });
      res.json({ ok: true, tester: summary(tester) });
    }));
  }
  router.get(downloadOnly ? '/' : '/apk', guard(async (req, res) => {
    const key = validKey(req.get('X-Tester-Key'));
    const tester = key && await Tester.findOne({ key });
    if (!tester) return res.status(401).json({ ok: false });
    if (!accepted(tester)) return res.status(403).json({ ok: false });
    const { file, sha256 } = artifact();
    if (!file || !path.isAbsolute(file) || !/^[a-f0-9]{64}$/i.test(sha256 || '')) return res.status(503).json({ ok: false });
    let handle;
    try {
      handle = await openArtifact(file, 'r');
      const info = await handle.stat();
      if (!info.isFile()) throw new Error('not a file');
      const hash = createHash('sha256');
      for await (const chunk of handle.createReadStream({ autoClose: false, start: 0 })) hash.update(chunk);
      if (hash.digest('hex') !== sha256.toLowerCase()) throw new Error('integrity');
      const magic = Buffer.alloc(4); await handle.read(magic, 0, 4, 0);
      if (magic.toString('hex') !== '504b0304') throw new Error('not APK');
      res.set({ 'Content-Type': 'application/vnd.android.package-archive', 'Content-Disposition': 'attachment; filename="StepsMatch.apk"', 'Content-Length': String(info.size), 'X-Content-Type-Options': 'nosniff' });
      const stream = handle.createReadStream({ start: 0 }); handle = null;
      stream.on('error', () => res.destroy()); res.on('close', () => stream.destroy()); stream.pipe(res);
    } catch { if (handle) await handle.close(); res.status(503).json({ ok: false, message: 'APK nicht verfügbar oder Integrität nicht bestätigt.' }); }
  }));
  return router;
}

// Reuse the existing tester identity; no new accounts, roles or keys.
export function prealphaWriteAccess(Tester) {
  return async (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    if (req.method === 'POST' && ['/offers/nearby', '/offers/nearby-noauth'].includes(req.path)) return next();
    const key = req.get('X-Tester-Key');
    if (typeof key !== 'string' || !key.trim() || key.length > 256) return res.status(401).json({ ok: false, message: 'Tester-Zugang erforderlich.' });
    try {
      const tester = await Tester.findOne({ key: key.trim() });
      if (tester?.status !== 'accepted' || !tester.acceptedAt || tester.ndaVersion !== 'v1.0') return res.status(403).json({ ok: false, message: 'NDA-Freigabe erforderlich.' });
      next();
    } catch { res.status(503).json({ ok: false, message: 'Tester-Zugang derzeit nicht prüfbar.' }); }
  };
}

export function canReadDiagnostics(req, token) {
  if (!token) return false;
  const supplied = req.headers['x-diag-token'] || req.headers['x-diag-read-token'];
  return typeof supplied === 'string' && supplied === token;
}

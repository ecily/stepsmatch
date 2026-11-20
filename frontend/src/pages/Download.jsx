import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
export default function Download() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    api.get('/testers/session').then(({ data }) => {
      if (!active) return;
      if (!data.ok) throw new Error();
      if (!data.tester.accepted) navigate('/nda', { replace: true });
      else setReady(true);
    }).catch(() => { if (active) setError('Zugang nicht bestätigt. Bitte Tester-Key erneut prüfen.'); });
    return () => { active = false; };
  }, [navigate]);
  async function download() {
    setBusy(true); setError('');
    try {
      const response = await api.get('/testers/apk', { responseType: 'blob', timeout: 120000 });
      if (!response.headers['content-type']?.includes('application/vnd.android.package-archive')) throw new Error();
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a'); link.href = url; link.download = 'StepsMatch.apk'; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch { setError('Download nicht verfügbar. Bitte Zugang erneut prüfen oder später versuchen.'); }
    finally { setBusy(false); }
  }
  return <main className="sm-shell py-10"><section className="sm-card p-6"><h1>StepsMatch Android-App</h1><p>{ready ? 'NDA-Freigabe vom Backend bestätigt.' : 'Zugang wird geprüft …'}</p>{error && <p role="alert">{error}</p>}{ready && <button onClick={download} disabled={busy} className="sm-btn-primary">{busy ? 'Download läuft …' : 'APK herunterladen'}</button>}<Link to="/tester" className="sm-btn-secondary">Tester-Key prüfen</Link><Link to="/">Zur Startseite</Link></section></main>;
}

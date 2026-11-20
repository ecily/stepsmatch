import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { HelmetProvider } from '@dr.pogodin/react-helmet';

import CookieNotice from './components/CookieNotice';
import api from './api/axios';

const AddProviderForm = lazy(() => import('./components/AddProviderForm'));
const AddOfferForm = lazy(() => import('./components/AddOfferForm'));
const EditOfferForm = lazy(() => import('./components/EditOfferForm'));
const ProviderDashboard = lazy(() => import('./components/ProviderDashboard'));
const EditProviderForm = lazy(() => import('./components/EditProviderForm'));
const Pitch = lazy(() => import('./pages/Pitch'));
const Register = lazy(() => import('./pages/Register'));
const Login = lazy(() => import('./pages/Login'));
const LandingPage = lazy(() => import('./pages/LandingPage'));
const AdminCategoryPage = lazy(() => import('./pages/AdminCategoryPage'));
const AdminOffersMap = lazy(() => import('./pages/AdminOffersMap'));
const WhyStepsMatch = lazy(() => import('./pages/WhyStepsMatch'));
const TesterGate = lazy(() => import('./pages/TesterGate'));
const Download = lazy(() => import('./pages/Download'));
const NDA = lazy(() => import('./pages/NDA'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const ImpressumPage = lazy(() => import('./pages/ImpressumPage'));
const MarketingInfoPage = lazy(() => import('./pages/MarketingInfoPage'));

const PUBLIC_PATHS = new Set([
  '/',
  '/home',
  '/why',
  '/pitch',
  '/privacy',
  '/impressum',
  '/app',
  '/anbieter',
  '/so-funktionierts',
  '/pre-alpha',
  '/datenschutz-standort',
  '/login',
  '/register',
  '/tester',
]);

function DeepLinkRestore() {
  const navigate = useNavigate();
  const { pathname, search, hash } = useLocation();

  React.useLayoutEffect(() => {
    const params = new URLSearchParams(search);
    const redirect = params.get('redirect');
    if (!redirect) return;

    const isSafe = redirect.startsWith('/') && !redirect.startsWith('//');
    if (isSafe && redirect !== pathname) {
      navigate(redirect, { replace: true });
      return;
    }

    params.delete('redirect');
    const nextSearch = params.toString();
    navigate(
      {
        pathname,
        search: nextSearch ? `?${nextSearch}` : '',
        hash,
      },
      { replace: true }
    );
  }, [navigate, pathname, search, hash]);

  return null;
}

function BootGuard() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  React.useLayoutEffect(() => {
    try {
      const hasRedirectHint = new URLSearchParams(search).has('redirect');
      if (hasRedirectHint) return;

      const key = localStorage.getItem('stepsmatch_tester_key');
      if (PUBLIC_PATHS.has(pathname) || ['/nda', '/download', '/apk'].includes(pathname)) return;
      if (!key) { navigate('/tester', { replace: true }); return; }
      let active = true;
      api.get('/testers/session').then(({ data }) => {
        if (active && !data.tester?.accepted) navigate('/nda', { replace: true });
      }).catch(() => { if (active) navigate('/tester', { replace: true }); });
      return () => { active = false; };
    } catch (e) {
      void e;
    }
  }, [navigate, pathname, search]);

  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
}

function RouteLoadingFallback() {
  return (
    <div className="sm-page">
      <div className="sm-stack sm-shell grid min-h-[45vh] place-items-center py-10">
        <div className="sm-card px-6 py-4 text-sm text-slate-600">Seite wird geladen ...</div>
      </div>
    </div>
  );
}

const AppRoutes = () => {
  const handleLogin = (providerId) => {
    localStorage.setItem('providerId', providerId);
  };

  return (
    <>
      <DeepLinkRestore />
      <BootGuard />
      <ScrollToTop />
      <Suspense fallback={<RouteLoadingFallback />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/tester" element={<TesterGate />} />
          <Route path="/nda" element={<NDA />} />
          <Route path="/download" element={<Download />} />
          <Route path="/apk" element={<Navigate to="/download" replace />} />

          <Route path="/app" element={<Navigate to="/tester" replace />} />
          <Route path="/so-funktionierts" element={<Navigate to="/#so-funktionierts" replace />} />
          <Route path="/pre-alpha" element={<Navigate to="/#pre-alpha" replace />} />
          <Route path="/anbieter" element={<Navigate to="/#anbieter" replace />} />

          <Route path="/home" element={<LandingPage />} />
          <Route path="/why" element={<WhyStepsMatch />} />
          <Route path="/pitch" element={<Pitch />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/impressum" element={<ImpressumPage />} />
          <Route path="/:slug" element={<MarketingInfoPage />} />

          <Route path="/register" element={<Register onRegisterSuccess={handleLogin} />} />
          <Route path="/login" element={<Login onLoginSuccess={handleLogin} />} />
          <Route path="/add-provider" element={<AddProviderForm />} />
          <Route path="/add-offer/:providerId" element={<AddOfferForm />} />
          <Route path="/edit-offer/:offerId" element={<EditOfferForm />} />
          <Route path="/dashboard/:providerId" element={<ProviderDashboard />} />
          <Route path="/admin/categories" element={<AdminCategoryPage />} />
          <Route path="/admin/offers" element={<AdminOffersMap />} />
          <Route path="/edit-provider/:providerId" element={<EditProviderForm />} />
          <Route path="/edit-provider" element={<EditProviderForm />} />

          <Route
            path="*"
            element={
              <div className="sm-page">
                <div className="sm-stack sm-shell grid min-h-screen place-items-center py-10">
                  <div className="sm-card p-8 text-center">
                    <h1 className="text-3xl font-extrabold">404</h1>
                    <p className="mt-2 text-slate-600">Seite nicht gefunden.</p>
                  </div>
                </div>
              </div>
            }
          />
        </Routes>
      </Suspense>
    </>
  );
};

const App = () => {
  return (
    <HelmetProvider>
      <Router>
        <AppRoutes />
        <CookieNotice />
      </Router>
    </HelmetProvider>
  );
};

export default App;

import { lazy, Suspense } from 'react';
import { PrivacyBanner } from './components/PrivacyBanner';
import { useClientRouter } from './lib/router';
import { LandingPage } from './pages/LandingPage';

const BuilderPage = lazy(() => import('./pages/BuilderPage'));

function BuilderFallback() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PrivacyBanner />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="border border-ink bg-surface p-6 text-sm font-medium text-ink">
          Memuat pembuat surat...
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const { route, isDemo, navigate } = useClientRouter();

  if (route === 'builder') {
    return (
      <Suspense fallback={<BuilderFallback />}>
        <BuilderPage isDemo={isDemo} onNavigate={navigate} />
      </Suspense>
    );
  }

  return <LandingPage onNavigate={navigate} />;
}

import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

import { Loader } from '../shared/ui/Loader';
import { ToastContainer } from '../shared/ui/Toast';
import { SplashScreen } from '../shared/ui/SplashScreen';
import { OnboardingGuide } from '../shared/ui/OnboardingGuide';
import { GlobalBackground } from '../shared/ui/GlobalBackground';
import { InstallPrompt } from '../shared/ui/InstallPrompt';
import { FilmGrain } from '../widgets/layout/ui/FilmGrain';

import { useAuthStore } from '../entities/auth/model/authStore';
import { useWorkStore } from '../entities/work/model/workStore';

// Lazy load pages
const WorkDays = lazy(() => import('../pages/WorkDays'));
const Settings = lazy(() => import('../pages/Settings'));
const History = lazy(() => import('../pages/History'));
const SingularityPage = lazy(() => import('../pages/SingularityPage'));
const LeaderboardPage = lazy(() => import('../pages/LeaderboardPage'));
const Login = lazy(() => import('../pages/Login'));

// AuthGuard остаётся в App.jsx — vite-plugin-pwa некорректно резолвит
// относительные пути из src/features/auth/ui/ в режиме service worker сборки.
function AuthGuard({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const userHash = useAuthStore((state) => state.userHash);

  React.useEffect(() => {
    if (isAuthenticated && userHash) {
      useWorkStore.getState().initializeSubscriptions(userHash);
    }
  }, [isAuthenticated, userHash]);

  if (!isAuthenticated) {
    return <Login />;
  }
  return children;
}

function AppContent() {
  const location = useLocation();

  return (
    <Suspense fallback={<div className="min-h-screen bg-black flex items-center justify-center"><Loader /></div>}>
      <AuthGuard>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<SingularityPage />} />
            <Route path="/days" element={<WorkDays />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/history" element={<History />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
          </Routes>
        </AnimatePresence>
      </AuthGuard>
    </Suspense>
  );
}

function App() {
  const [isSplashComplete, setIsSplashComplete] = React.useState(false);

  return (
    <Router>
      <FilmGrain />
      <GlobalBackground />
      <ToastContainer />

      {!isSplashComplete && <SplashScreen onComplete={() => setIsSplashComplete(true)} />}

      {isSplashComplete && (
        <>
          <OnboardingGuide />
          <InstallPrompt />
          <AppContent />
        </>
      )}
    </Router>
  );
}

export default App;

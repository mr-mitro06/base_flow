import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar.tsx';
import { Sidebar } from './components/Sidebar.tsx';
import { ProgressProvider } from './hooks/useProgress.tsx';
import { Challenge } from './pages/Challenge.tsx';
import { CustomPractice } from './pages/CustomPractice.tsx';
import { Dashboard } from './pages/Dashboard.tsx';
import { Learning } from './pages/Learning.tsx';
import { Practice } from './pages/Practice.tsx';
import { Settings } from './pages/Settings.tsx';
import { Statistics } from './pages/Statistics.tsx';

function AppRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        className="flex-1 px-4 pb-24 pt-6 sm:px-8 sm:pt-9 lg:px-12 lg:pb-12"
      >
        <Routes location={location}>
          <Route path="/" element={<Dashboard />} />
          <Route
            path="/practice"
            element={
              <Practice
                key={`arena-${location.key}`}
                mode="endless"
              />
            }
          />
          <Route
            path="/practice/quick"
            element={
              <Practice
                key="quick"
                mode="quick"
                title="Quick Practice"
                subtitle="10 randomized conversions across mixed difficulties."
              />
            }
          />
          <Route
            path="/practice/endless"
            element={
              <Practice
                key="endless"
                mode="endless"
                title="Endless Practice"
                subtitle="Unlimited randomized conversions. Stop whenever you like."
              />
            }
          />
          <Route path="/challenge" element={<Challenge />} />
          <Route path="/custom" element={<CustomPractice />} />
          <Route path="/learning" element={<Learning />} />
          <Route path="/statistics" element={<Statistics />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.main>
    </AnimatePresence>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ProgressProvider>
        <HashRouter>
          <div className="flex min-h-screen flex-col bg-[#F7F8F4] text-[#252B25] lg:flex-row">
            <Sidebar />
            <div className="flex min-h-screen min-w-0 flex-1 flex-col">
              <Navbar />
              <AppRoutes />
            </div>
          </div>
        </HashRouter>
      </ProgressProvider>
    </MotionConfig>
  );
}
export default App;

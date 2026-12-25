import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Heart } from 'lucide-react';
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
        className="flex-1 px-4 pb-6 pt-6 sm:px-8 sm:pt-9 lg:px-12 lg:pb-8"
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

function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      className="px-4 pb-24 pt-4 text-center sm:px-8 lg:px-12 lg:pb-8"
    >
      <motion.div
        whileHover={{ y: -1 }}
        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
        className="group inline-flex items-center gap-1.5 rounded-full border border-transparent px-3.5 py-1.5 text-xs tracking-wide text-[#858C82] transition-all duration-300 hover:border-[#E6EAE2] hover:bg-white/75 hover:text-[#596B50] hover:shadow-xs"
      >
        <span className="transition-colors duration-300">created with care &amp;</span>
        <motion.span
          className="inline-flex items-center text-[#87977A] transition-colors duration-300 group-hover:text-[#596B50]"
          animate={{ scale: [1, 1.14, 1, 1.08, 1] }}
          transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 2.4, ease: 'easeInOut' }}
          whileHover={{ scale: 1.25 }}
          aria-hidden="true"
        >
          <Heart className="h-3.5 w-3.5 fill-current stroke-[1.75]" />
        </motion.span>
        <span className="sr-only">love</span>
      </motion.div>
    </motion.footer>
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
              <Footer />
            </div>
          </div>
        </HashRouter>
      </ProgressProvider>
    </MotionConfig>
  );
}
export default App;

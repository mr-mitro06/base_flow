import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { MOBILE_TABS, NAV_ITEMS } from './navItems.ts';
import { BrandMark } from './Sidebar.tsx';

export function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E6EAE2] bg-white/80 px-4 py-3 backdrop-blur-xl lg:hidden">
        <NavLink to="/" aria-label="BASEFLOW Home">
          <BrandMark />
        </NavLink>
        <button
          type="button"
          onClick={() => setDrawerOpen((v) => !v)}
          aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={drawerOpen}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6EAE2] bg-white text-[#252B25] transition hover:bg-[#E8EDE3]"
        >
          {drawerOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
        </button>
      </header>

      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="absolute inset-0 bg-[#252B25]/20 backdrop-blur-xs"
            />
            <motion.nav
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              aria-label="Mobile menu"
              className="absolute right-0 top-0 flex h-full w-72 flex-col border-l border-[#E6EAE2] bg-[#F7F8F4] p-5 shadow-2xl"
            >
              <div className="mb-6 flex items-center justify-between">
                <BrandMark />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E6EAE2] bg-white text-[#252B25]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 space-y-1 overflow-y-auto">
                {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? 'bg-[#E8EDE3] text-[#252B25]'
                          : 'text-[#666E63] hover:bg-white hover:text-[#252B25]'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 text-[#596B50]" />
                    {label}
                  </NavLink>
                ))}
              </div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>

      {/* Bottom Tab Bar on Mobile */}
      <nav
        aria-label="Quick navigation"
        className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-[#E6EAE2] bg-white/88 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl lg:hidden"
      >
        {MOBILE_TABS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-w-[64px] flex-col items-center gap-1 rounded-xl px-3 py-1 text-[11px] font-medium transition ${
                isActive ? 'text-[#596B50]' : 'text-[#858C82]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex h-7 w-10 items-center justify-center rounded-full transition ${
                    isActive ? 'bg-[#E8EDE3]' : ''
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={isActive ? 2.2 : 1.75} />
                </span>
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  );
}

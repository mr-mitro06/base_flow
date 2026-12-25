import { NavLink } from 'react-router-dom';
import { useProgress } from '../hooks/useProgress.tsx';
import { NAV_ITEMS, type NavItem } from './navItems.ts';

function NavSection({ title, items }: { title: string; items: readonly NavItem[] }) {
  return (
    <div className="space-y-1">
      <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#48741F]">
        {title}
      </p>
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-all duration-150 ${
              isActive
                ? 'bg-[#CADBA5]/60 text-[#1A421F] shadow-[inset_0_0_0_1px_rgba(109,159,98,0.28)]'
                : 'text-[#3B6A1C] hover:bg-[#CADBA5]/28 hover:text-[#1A421F]'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icon
                className={`h-[17px] w-[17px] shrink-0 ${
                  isActive ? 'text-[#1B5B0F]' : 'text-[#48741F]'
                }`}
                strokeWidth={isActive ? 2.1 : 1.75}
              />
              <span className="truncate">{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </div>
  );
}

export function BrandMark() {
  return (
    <div className="flex items-center gap-2.5">
      <img
        src={`${import.meta.env.BASE_URL}favicon.svg`}
        alt=""
        className="h-8 w-8 rounded-xl shadow-sm"
        width={32}
        height={32}
      />
      <div className="leading-tight">
        <div className="text-[15px] font-semibold tracking-[0.04em] text-[#1A421F]">
          BASEFLOW
        </div>
        <div className="text-[10px] font-medium text-[#48741F]">Base conversion studio</div>
      </div>
    </div>
  );
}

export function Sidebar() {
  const { state } = useProgress();
  const goalPct = Math.min(
    100,
    Math.round((state.daily.completed / Math.max(1, state.settings.dailyGoal)) * 100),
  );

  return (
    <aside className="relative z-10 hidden w-[248px] shrink-0 border-r border-[#C1D1A0]/55 bg-white/86 backdrop-blur-xl lg:block">
      <div className="sticky top-0 flex h-screen flex-col px-4 py-6">
        <div className="px-2 pb-6">
          <BrandMark />
        </div>

      <nav aria-label="Primary" className="flex-1 space-y-6 overflow-y-auto pr-1">
        <NavSection
          title="Overview"
          items={NAV_ITEMS.filter((item) => item.group === 'overview')}
        />
        <NavSection
          title="Practice"
          items={NAV_ITEMS.filter((item) => item.group === 'practice')}
        />
        <NavSection
          title="Learn & Track"
          items={NAV_ITEMS.filter((item) => item.group === 'study')}
        />
      </nav>

      <div className="mt-4 rounded-2xl border border-[#C1D1A0]/80 bg-[#CADBA5]/22 p-3.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#1B5B0F]">Daily goal</span>
          <span className="font-mono text-[11px] text-[#48741F] tabular-nums">
            {state.daily.completed} / {state.settings.dailyGoal}
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#CADBA5]/35">
          <div
            className="h-full rounded-full bg-[#6D9F62] transition-all duration-300"
            style={{ width: `${goalPct}%` }}
          />
        </div>
        <p className="mt-2 text-[11px] text-[#48741F]">
          {state.settings.adaptiveEnabled ? 'Adaptive practice on' : 'Random practice mode'}
        </p>
      </div>
      </div>
    </aside>
  );
}

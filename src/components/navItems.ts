import {
  BarChart3,
  BookOpen,
  Compass,
  Infinity as InfinityIcon,
  LayoutDashboard,
  Settings,
  SlidersHorizontal,
  Timer,
  Zap,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  group: 'overview' | 'practice' | 'study';
  end?: boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, group: 'overview', end: true },
  { to: '/practice', label: 'Practice Arena', icon: Compass, group: 'practice', end: true },
  { to: '/practice/quick', label: 'Quick Practice', icon: Zap, group: 'practice' },
  { to: '/practice/endless', label: 'Endless Practice', icon: InfinityIcon, group: 'practice' },
  { to: '/challenge', label: 'Challenge Mode', icon: Timer, group: 'practice' },
  { to: '/custom', label: 'Custom Practice', icon: SlidersHorizontal, group: 'practice' },
  { to: '/learning', label: 'Learning', icon: BookOpen, group: 'study' },
  { to: '/statistics', label: 'Statistics', icon: BarChart3, group: 'study' },
  { to: '/settings', label: 'Settings', icon: Settings, group: 'study' },
];

export const MOBILE_TABS: readonly NavItem[] = [
  { to: '/', label: 'Home', icon: LayoutDashboard, group: 'overview', end: true },
  { to: '/practice', label: 'Practice', icon: Compass, group: 'practice', end: true },
  { to: '/learning', label: 'Learn', icon: BookOpen, group: 'study' },
  { to: '/statistics', label: 'Stats', icon: BarChart3, group: 'study' },
];

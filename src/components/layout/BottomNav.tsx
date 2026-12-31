import {
  Home,
  LayoutDashboard,
  ClipboardCheck,
  BookOpen,
  FileBarChart2,
  Settings,
} from 'lucide-react';
import type { NavTab } from '../../types/equipment';

interface BottomNavProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  openIssueCount?: number;
}

export function BottomNav({ activeTab, onSelect }: BottomNavProps) {
  const items: { id: NavTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inspect', label: 'Inspect', icon: ClipboardCheck },
    { id: 'guide', label: 'Guide', icon: BookOpen },
    { id: 'reports', label: 'Reports', icon: FileBarChart2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="no-print pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-blue-100/90 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 lg:hidden"
    >
      <div className="mx-auto flex h-16 max-w-xl items-center justify-between px-1.5">
        {items.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onSelect(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 transition-all duration-200 active:scale-95 ${
                active
                  ? 'text-brand-700 dark:text-brand-300'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <span
                className={`flex h-7 w-10 items-center justify-center rounded-full transition-all duration-200 ${
                  active
                    ? 'bg-gradient-to-r from-brand-100 to-safe-100 dark:from-brand-950 dark:to-safe-950'
                    : ''
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <span className={`text-[10px] leading-tight ${active ? 'font-bold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

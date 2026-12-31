import {
  LayoutDashboard,
  ShieldCheck,
  ClipboardCheck,
  AlertTriangle,
  FileBarChart2,
} from 'lucide-react';
import type { NavTab } from '../../types/equipment';

interface BottomNavProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  openIssueCount: number;
}

export function BottomNav({ activeTab, onSelect, openIssueCount }: BottomNavProps) {
  const items: { id: NavTab; label: string; icon: typeof LayoutDashboard; center?: boolean }[] = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'equipment', label: 'Assets', icon: ShieldCheck },
    { id: 'inspect', label: 'Inspect', icon: ClipboardCheck, center: true },
    { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
    { id: 'reports', label: 'Reports', icon: FileBarChart2 },
  ];

  return (
    <nav className="no-print pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 lg:hidden">
      <div className="mx-auto flex h-16 max-w-lg items-center justify-around px-2">
        {items.map(({ id, label, icon: Icon, center }) => {
          const active = activeTab === id;
          if (center) {
            return (
              <button
                key={id}
                onClick={() => onSelect(id)}
                className="flex flex-col items-center justify-center -mt-5"
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-safe-600 text-white shadow-lg transition active:scale-95 ${
                    active
                      ? 'ring-4 ring-brand-100 dark:ring-brand-900/60'
                      : 'hover:from-brand-700 hover:to-safe-700'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span
                  className={`mt-1 text-[10px] font-semibold ${
                    active ? 'text-brand-700 dark:text-brand-300' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          }

          return (
            <button
              key={id}
              onClick={() => onSelect(id)}
              className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 py-1.5 transition ${
                active
                  ? 'text-brand-600 dark:text-brand-400'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <span className="relative">
                <Icon className="h-5 w-5" />
                {id === 'alerts' && openIssueCount > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    {openIssueCount}
                  </span>
                )}
              </span>
              <span className="text-[10px] font-semibold">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

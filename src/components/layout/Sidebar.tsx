import {
  Home,
  LayoutDashboard,
  ShieldCheck,
  ClipboardCheck,
  BookOpen,
  AlertTriangle,
  FileBarChart2,
  Settings,
  Sun,
  Moon,
  Plus,
} from 'lucide-react';
import type { NavTab } from '../../types/equipment';

interface SidebarProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  openIssueCount: number;
  overdueCount: number;
  complianceRate: number;
  facilityName: string;
  inspectorName: string;
  inspectorRole: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onQuickAdd: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'inspect', label: 'Inspection', icon: ClipboardCheck },
  { id: 'guide', label: 'Safety Guide', icon: BookOpen },
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const SECONDARY_ITEMS: { id: NavTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'equipment', label: 'Equipment Assets', icon: ShieldCheck },
  { id: 'alerts', label: 'Alerts & Issues', icon: AlertTriangle },
];

export function Sidebar({
  activeTab,
  onSelect,
  openIssueCount,
  overdueCount,
  complianceRate,
  facilityName,
  inspectorName,
  inspectorRole,
  theme,
  onToggleTheme,
  onQuickAdd,
}: SidebarProps) {
  return (
    <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-blue-100/80 lg:bg-white dark:lg:border-slate-800 dark:lg:bg-slate-900">
      {/* Brand */}
      <button
        onClick={() => onSelect('home')}
        className="flex h-16 items-center gap-3 border-b border-blue-100/80 px-5 text-left transition hover:bg-brand-50/40 dark:border-slate-800 dark:hover:bg-slate-800/40"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-safe-600 text-white shadow-sm">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
            Equip<span className="text-safe-600 dark:text-safe-400">Safe</span>
          </div>
          <div className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {facilityName}
          </div>
        </div>
      </button>

      {/* Quick Action */}
      <div className="p-4 pb-2">
        <button
          onClick={onQuickAdd}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-brand-700 hover:to-brand-800 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          Add Equipment
        </button>
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-2" aria-label="Main navigation">
        <div className="mb-1 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Menu
        </div>
        <div className="space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => onSelect(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-brand-50 font-semibold text-brand-700 shadow-xs dark:bg-brand-950/60 dark:text-brand-300'
                    : 'text-slate-600 hover:translate-x-0.5 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </button>
            );
          })}
        </div>

        <div className="mb-1 mt-5 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Management
        </div>
        <div className="space-y-1">
          {SECONDARY_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            const badge =
              id === 'alerts' && openIssueCount > 0
                ? openIssueCount
                : id === 'equipment' && overdueCount > 0
                  ? overdueCount
                  : null;
            return (
              <button
                key={id}
                onClick={() => onSelect(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-brand-50 font-semibold text-brand-700 shadow-xs dark:bg-brand-950/60 dark:text-brand-300'
                    : 'text-slate-600 hover:translate-x-0.5 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </span>
                {badge !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      id === 'alerts'
                        ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Compliance mini card */}
      <div className="mx-3 mb-3 rounded-xl border border-blue-100 bg-gradient-to-br from-brand-50 to-safe-50 p-3.5 dark:border-slate-800 dark:from-slate-950/80 dark:to-slate-900">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span>Site Compliance</span>
          <span className="font-extrabold text-brand-700 dark:text-brand-300">{complianceRate}%</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/90 ring-1 ring-inset ring-blue-100 dark:bg-slate-800 dark:ring-slate-700">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              complianceRate >= 85
                ? 'bg-gradient-to-r from-brand-500 to-safe-500'
                : complianceRate >= 65
                  ? 'bg-gradient-to-r from-brand-500 to-amber-500'
                  : 'bg-red-500'
            }`}
            style={{ width: `${complianceRate}%` }}
          />
        </div>
        <p className="mt-2 text-[11px] font-medium text-slate-600 dark:text-slate-400">
          {overdueCount === 0
            ? 'All scheduled checks on track.'
            : `${overdueCount} item${overdueCount > 1 ? 's' : ''} past due date.`}
        </p>
      </div>

      {/* Footer profile & theme */}
      <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 dark:border-slate-800">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
            {inspectorName
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold text-slate-900 dark:text-white">
              {inspectorName}
            </div>
            <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
              {inspectorRole}
            </div>
          </div>
        </div>
        <button
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </aside>
  );
}

import { ShieldCheck, Sun, Moon, Settings } from 'lucide-react';
import type { NavTab } from '../../types/equipment';

interface MobileHeaderProps {
  title: string;
  subtitle: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSelect: (tab: NavTab) => void;
}

export function MobileHeader({
  title,
  subtitle,
  theme,
  onToggleTheme,
  onSelect,
}: MobileHeaderProps) {
  return (
    <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 lg:hidden">
      <button
        onClick={() => onSelect('dashboard')}
        className="flex items-center gap-2.5 text-left"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-600 to-safe-600 text-white shadow-sm">
          <ShieldCheck className="h-4 w-4" />
        </div>
        <div>
          <div className="text-sm font-extrabold leading-tight text-slate-900 dark:text-white">
            {title === 'EquipSafe' ? (
              <>
                Equip<span className="text-safe-600 dark:text-safe-400">Safe</span>
              </>
            ) : (
              title
            )}
          </div>
          <div className="text-[10px] leading-tight text-slate-500 dark:text-slate-400">
            {subtitle}
          </div>
        </div>
      </button>
      <div className="flex items-center gap-1">
        <button
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <button
          onClick={() => onSelect('settings')}
          aria-label="Settings"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}

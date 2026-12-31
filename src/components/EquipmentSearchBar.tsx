import { useState, useMemo, useRef, useEffect } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import type { Equipment } from '../types/equipment';
import { CategoryIconBox, StatusBadge } from './ui/Badges';

interface EquipmentSearchBarProps {
  equipment: Equipment[];
  onSelectEquipment: (equipment: Equipment) => void;
  placeholder?: string;
}

export function EquipmentSearchBar({
  equipment,
  onSelectEquipment,
  placeholder = 'Quick search equipment by name or category...',
}: EquipmentSearchBarProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return equipment
      .filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.tag.toLowerCase().includes(q) ||
          e.location.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [equipment, query]);

  const showDropdown = open && query.trim().length > 0;

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-600/80 dark:text-brand-400" />
        <input
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setOpen(false);
            } else if (e.key === 'Enter' && matches.length > 0) {
              e.preventDefault();
              onSelectEquipment(matches[0]);
              setQuery('');
              setOpen(false);
            }
          }}
          placeholder={placeholder}
          aria-label="Search emergency equipment by name or category"
          className="w-full rounded-2xl border border-blue-200/80 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 shadow-soft transition placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOpen(false);
            }}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-elevated dark:border-slate-700 dark:bg-slate-900">
          {matches.length === 0 ? (
            <div className="px-4 py-5 text-center text-sm text-slate-500 dark:text-slate-400">
              No equipment found for <strong className="text-slate-700 dark:text-slate-200">"{query}"</strong>.
              <div className="mt-1 text-xs">
                Try searching by name (e.g. <em>Extinguisher</em>) or category (e.g. <em>Fire Alarm</em>).
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              <div className="flex items-center justify-between bg-brand-50/60 px-4 py-2 text-[11px] font-semibold text-brand-700 dark:bg-brand-950/40 dark:text-brand-300">
                <span>
                  {matches.length} matching result{matches.length === 1 ? '' : 's'}
                </span>
                <span className="hidden sm:inline">Press Enter to open top match</span>
              </div>
              {matches.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectEquipment(item);
                    setQuery('');
                    setOpen(false);
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-blue-50/70 dark:hover:bg-slate-800/70"
                >
                  <CategoryIconBox category={item.category} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-brand-700 dark:text-brand-300">
                        {item.tag}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {item.category}
                      </span>
                      <StatusBadge status={item.status} />
                    </div>
                    <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {item.name}
                    </div>
                    <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {item.building} • {item.location}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

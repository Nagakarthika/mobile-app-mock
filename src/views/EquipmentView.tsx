import { useState, useMemo } from 'react';
import {
  Search,
  X,
  Plus,
  Download,
  MapPin,
  ClipboardCheck,
  Calendar,
} from 'lucide-react';
import type { Equipment, EquipmentCategory } from '../types/equipment';
import { EQUIPMENT_CATEGORIES, FEATURED_CATEGORIES } from '../data/seedData';
import {
  DISPLAY_STATUS_OPTIONS,
  type DisplayEquipmentStatus,
  exportEquipmentCSV,
  formatDate,
  formatRelativeDue,
  getDisplayStatus,
} from '../utils/helpers';
import { CategoryIconBox, StatusBadge } from '../components/ui/Badges';

interface EquipmentViewProps {
  equipment: Equipment[];
  onQuickAdd: () => void;
  onViewAsset: (equipment: Equipment) => void;
  onInspectAsset: (equipmentId: string) => void;
}

const STATUS_FILTERS: ('All' | DisplayEquipmentStatus)[] = [
  'All',
  ...DISPLAY_STATUS_OPTIONS,
];

export function EquipmentView({
  equipment,
  onQuickAdd,
  onViewAsset,
  onInspectAsset,
}: EquipmentViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | DisplayEquipmentStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | EquipmentCategory>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return equipment.filter((e) => {
      if (statusFilter !== 'All' && getDisplayStatus(e.status) !== statusFilter) return false;
      if (categoryFilter !== 'All' && e.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        e.tag.toLowerCase().includes(q) ||
        e.name.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.building.toLowerCase().includes(q) ||
        e.serialNumber.toLowerCase().includes(q)
      );
    });
  }, [equipment, query, statusFilter, categoryFilter]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            Equipment Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage Fire Extinguishers, First Aid Kits, Emergency Exits, Smoke Detectors, Fire Alarms &amp; Emergency Lights.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => exportEquipmentCSV(filtered)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            onClick={onQuickAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-brand-600 to-safe-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:from-brand-700 hover:to-safe-700"
          >
            <Plus className="h-4 w-4" />
            Add Equipment
          </button>
        </div>
      </div>

      {/* 6 Featured Equipment Category Tiles */}
      <section aria-label="Featured equipment categories">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {FEATURED_CATEGORIES.map((cat) => {
            const catItems = equipment.filter((e) => e.category === cat);
            const active = categoryFilter === cat;
            const issuesCount = catItems.filter(
              (e) => e.status === 'Overdue' || e.status === 'Out of Service'
            ).length;

            return (
              <button
                key={cat}
                onClick={() => setCategoryFilter(active ? 'All' : cat)}
                className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all duration-200 active:scale-[0.98] ${
                  active
                    ? 'border-brand-500 bg-gradient-to-br from-brand-50 to-safe-50 ring-2 ring-brand-500/20 dark:border-brand-500 dark:from-brand-950/60 dark:to-safe-950/40'
                    : 'border-blue-100 bg-white shadow-soft hover:border-brand-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-700'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <CategoryIconBox category={cat} />
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      issuesCount > 0
                        ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                        : 'bg-safe-100 text-safe-700 dark:bg-safe-900/50 dark:text-safe-300'
                    }`}
                  >
                    {catItems.length}
                  </span>
                </div>
                <div className="mt-2.5 text-xs font-bold leading-snug text-slate-900 dark:text-white">
                  {cat}
                </div>
                <div className="mt-0.5 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  {issuesCount > 0
                    ? `${issuesCount} need${issuesCount === 1 ? 's' : ''} attention`
                    : 'All ready'}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Search & Filters */}
      <div className="space-y-3 rounded-2xl border border-blue-100 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-600/80" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by equipment name, category, tag, or location..."
              aria-label="Filter equipment by name or category"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-9 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'All' | EquipmentCategory)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="All">All Categories</option>
            {EQUIPMENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            const count =
              st === 'All'
                ? equipment.length
                : equipment.filter((e) => getDisplayStatus(e.status) === st).length;
            const activeClass =
              st === 'Safe'
                ? 'bg-safe-600 text-white shadow-xs'
                : st === 'Needs Attention'
                  ? 'bg-red-600 text-white shadow-xs'
                  : st === 'Inspection Pending'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'bg-brand-600 text-white shadow-xs';
            return (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? activeClass
                    : 'bg-slate-100 text-slate-600 hover:bg-brand-50 hover:text-brand-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Equipment Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-blue-200 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No equipment matches your filters.
          </p>
          <button
            onClick={() => {
              setQuery('');
              setStatusFilter('All');
              setCategoryFilter('All');
            }}
            className="mt-2 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-col rounded-2xl border border-blue-100 bg-white p-4 shadow-soft transition hover:border-brand-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-700"
            >
              <button
                onClick={() => onViewAsset(item)}
                className="flex flex-1 items-start gap-3 text-left"
              >
                <CategoryIconBox category={item.category} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-brand-700 dark:text-brand-300">
                      {item.tag}
                    </span>
                    <StatusBadge status={item.status} />
                  </div>
                  <h3 className="mt-1 line-clamp-2 text-sm font-bold text-slate-900 dark:text-white">
                    {item.name}
                  </h3>
                  <div className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {item.category}
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">
                      {item.building} • {item.location}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      Due {formatDate(item.nextInspectionDate)}{' '}
                      <span
                        className={`font-semibold ${
                          item.status === 'Overdue'
                            ? 'text-red-600 dark:text-red-400'
                            : item.status === 'Due Soon'
                              ? 'text-amber-600 dark:text-amber-400'
                              : ''
                        }`}
                      >
                        ({formatRelativeDue(item.nextInspectionDate)})
                      </span>
                    </span>
                  </div>
                </div>
              </button>
              <div className="mt-3.5 flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  onClick={() => onViewAsset(item)}
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Details
                </button>
                <button
                  onClick={() => onInspectAsset(item.id)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-safe-600"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Inspect
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

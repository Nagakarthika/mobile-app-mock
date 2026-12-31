import { useState, useMemo } from 'react';
import {
  Download,
  Printer,
  Calendar,
  FileCheck2,
  Search,
  X,
  User,
  MapPin,
} from 'lucide-react';
import type { Equipment, InspectionOutcome, InspectionRecord } from '../types/equipment';
import {
  exportEquipmentCSV,
  exportInspectionsCSV,
  formatDate,
  formatRelativeDue,
  getDaysUntil,
  getFindingPriority,
  getFindingPriorityMeta,
} from '../utils/helpers';
import { OutcomeBadge, StatusBadge } from '../components/ui/Badges';

interface ReportsViewProps {
  equipment: Equipment[];
  inspections: InspectionRecord[];
  onInspectAsset: (equipmentId: string) => void;
}

const OUTCOME_FILTERS: ('All' | InspectionOutcome)[] = [
  'All',
  'Pass',
  'Pass with Notes',
  'Fail',
];

export function ReportsView({
  equipment,
  inspections,
  onInspectAsset,
}: ReportsViewProps) {
  const [section, setSection] = useState<'history' | 'schedule'>('history');
  const [query, setQuery] = useState('');
  const [outcomeFilter, setOutcomeFilter] = useState<'All' | InspectionOutcome>('All');

  const sortedSchedule = [...equipment].sort(
    (a, b) => getDaysUntil(a.nextInspectionDate) - getDaysUntil(b.nextInspectionDate)
  );

  const filteredHistory = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...inspections]
      .sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : 0))
      .filter((ins) => {
        if (outcomeFilter !== 'All' && ins.outcome !== outcomeFilter) return false;
        if (!q) return true;
        return (
          ins.equipmentName.toLowerCase().includes(q) ||
          ins.equipmentTag.toLowerCase().includes(q) ||
          ins.category.toLowerCase().includes(q) ||
          ins.inspectorName.toLowerCase().includes(q) ||
          ins.date.toLowerCase().includes(q) ||
          ins.location.toLowerCase().includes(q)
        );
      });
  }, [inspections, query, outcomeFilter]);

  const passRate =
    inspections.length === 0
      ? 100
      : Math.round(
          (inspections.filter((i) => i.outcome !== 'Fail').length / inspections.length) * 100
        );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            Inspection History &amp; Reports
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Review previous inspections, dates, equipment names, statuses, and upcoming schedules.
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>
          <button
            onClick={() => exportInspectionsCSV(inspections)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-brand-600 to-safe-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:from-brand-700 hover:to-safe-700"
          >
            <Download className="h-4 w-4" />
            Export Log CSV
          </button>
          <button
            onClick={() => exportEquipmentCSV(equipment)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-4 w-4" />
            Assets CSV
          </button>
        </div>
      </div>

      {/* KPI summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Total Inspections Logged
          </div>
          <div className="mt-1 text-2xl font-extrabold text-brand-700 dark:text-brand-400">
            {inspections.length}
          </div>
        </div>
        <div className="rounded-2xl border border-green-100 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Inspection Pass Rate
          </div>
          <div className="mt-1 text-2xl font-extrabold text-safe-600 dark:text-safe-400">
            {passRate}%
          </div>
        </div>
        <div className="col-span-2 rounded-2xl border border-amber-100 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:col-span-1">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Due Within 14 Days
          </div>
          <div className="mt-1 text-2xl font-extrabold text-amber-600 dark:text-amber-400">
            {equipment.filter((e) => getDaysUntil(e.nextInspectionDate) <= 14 && e.status !== 'Out of Service').length}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="no-print flex gap-2">
        <button
          onClick={() => setSection('history')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            section === 'history'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'bg-white text-slate-600 ring-1 ring-blue-100 hover:bg-brand-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700'
          }`}
        >
          <FileCheck2 className="h-4 w-4" />
          Inspection History ({inspections.length})
        </button>
        <button
          onClick={() => setSection('schedule')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            section === 'schedule'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'bg-white text-slate-600 ring-1 ring-blue-100 hover:bg-brand-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700'
          }`}
        >
          <Calendar className="h-4 w-4" />
          Upcoming Schedule
        </button>
      </div>

      {section === 'history' ? (
        <div className="space-y-4">
          {/* Search & Status Filter */}
          <div className="no-print space-y-3 rounded-2xl border border-blue-100 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-600/80" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search history by equipment name, tag, inspector, or date..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-9 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear history search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {OUTCOME_FILTERS.map((st) => {
                const active = outcomeFilter === st;
                const count =
                  st === 'All'
                    ? inspections.length
                    : inspections.filter((i) => i.outcome === st).length;
                return (
                  <button
                    key={st}
                    onClick={() => setOutcomeFilter(st)}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? st === 'Pass'
                          ? 'bg-safe-600 text-white'
                          : st === 'Fail'
                            ? 'bg-red-600 text-white'
                            : st === 'Pass with Notes'
                              ? 'bg-amber-500 text-white'
                              : 'bg-brand-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-brand-50 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {st} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-blue-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
              No previous inspections match your search or status filter.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredHistory.map((ins) => {
                const priority = getFindingPriority(ins.failedCount);
                return (
                  <div
                    key={ins.id}
                    className="rounded-2xl border border-blue-100 bg-white p-4 shadow-soft transition hover:border-brand-200 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-brand-50 px-2 py-0.5 font-mono text-xs font-bold text-brand-700 ring-1 ring-blue-100 dark:bg-brand-950/60 dark:text-brand-300 dark:ring-brand-800">
                          {ins.equipmentTag}
                        </span>
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {ins.equipmentName}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ring-inset ${
                            getFindingPriorityMeta(priority).badgeClass
                          }`}
                        >
                          {priority} Priority
                        </span>
                        <OutcomeBadge outcome={ins.outcome} />
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                        <Calendar className="h-3.5 w-3.5 text-brand-600" />
                        {formatDate(ins.date)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5" />
                        {ins.inspectorName}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {ins.location}
                      </span>
                    </div>

                    {ins.observations || ins.comments || ins.maintenanceNotes ? (
                      <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
                        {ins.observations && (
                          <div className="rounded-lg bg-blue-50/70 p-2.5 text-slate-700 dark:bg-slate-950/60 dark:text-slate-300">
                            <span className="font-bold text-brand-700 dark:text-brand-300">
                              Observations:{' '}
                            </span>
                            {ins.observations}
                          </div>
                        )}
                        {ins.comments && (
                          <div className="rounded-lg bg-slate-50 p-2.5 text-slate-700 dark:bg-slate-950/60 dark:text-slate-300">
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              Comments:{' '}
                            </span>
                            {ins.comments}
                          </div>
                        )}
                        {ins.maintenanceNotes && (
                          <div className="rounded-lg bg-amber-50/70 p-2.5 text-slate-700 dark:bg-amber-950/30 dark:text-slate-300">
                            <span className="font-bold text-amber-800 dark:text-amber-300">
                              Maintenance:{' '}
                            </span>
                            {ins.maintenanceNotes}
                          </div>
                        )}
                      </div>
                    ) : (
                      ins.notes && (
                        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                          {ins.notes}
                        </p>
                      )
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Equipment</th>
                  <th className="hidden px-4 py-3 sm:table-cell">Location</th>
                  <th className="px-4 py-3">Next Due</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="no-print px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sortedSchedule.map((item) => (
                  <tr key={item.id} className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <div className="font-mono text-xs font-bold text-brand-700 dark:text-brand-300">
                        {item.tag}
                      </div>
                      <div className="font-semibold text-slate-900 dark:text-white">{item.name}</div>
                    </td>
                    <td className="hidden px-4 py-3 text-xs text-slate-500 dark:text-slate-400 sm:table-cell">
                      {item.building} • {item.location}
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        {formatDate(item.nextInspectionDate)}
                      </div>
                      <div
                        className={`text-[11px] font-medium ${
                          item.status === 'Overdue'
                            ? 'text-red-600 dark:text-red-400'
                            : item.status === 'Due Soon'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-slate-500'
                        }`}
                      >
                        {formatRelativeDue(item.nextInspectionDate)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="no-print px-4 py-3 text-right">
                      <button
                        onClick={() => onInspectAsset(item.id)}
                        className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-safe-600"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

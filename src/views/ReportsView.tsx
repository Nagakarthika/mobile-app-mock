import { useState } from 'react';
import { Download, Printer, Calendar, FileCheck2 } from 'lucide-react';
import type { Equipment, InspectionRecord } from '../types/equipment';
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

export function ReportsView({
  equipment,
  inspections,
  onInspectAsset,
}: ReportsViewProps) {
  const [section, setSection] = useState<'schedule' | 'history'>('schedule');

  const sortedSchedule = [...equipment].sort(
    (a, b) => getDaysUntil(a.nextInspectionDate) - getDaysUntil(b.nextInspectionDate)
  );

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
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            Schedule & Reports
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Upcoming inspection timeline, audit history, and compliance exports.
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>
          <button
            onClick={() => exportInspectionsCSV(inspections)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            <Download className="h-4 w-4" />
            Export Log CSV
          </button>
          <button
            onClick={() => exportEquipmentCSV(equipment)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-4 w-4" />
            Assets CSV
          </button>
        </div>
      </div>

      {/* KPI summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Total Inspections Logged
          </div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {inspections.length}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Inspection Pass Rate
          </div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {passRate}%
          </div>
        </div>
        <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:col-span-1">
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
          onClick={() => setSection('schedule')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            section === 'schedule'
              ? 'bg-slate-900 text-white dark:bg-brand-600'
              : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700'
          }`}
        >
          <Calendar className="h-4 w-4" />
          Upcoming Schedule
        </button>
        <button
          onClick={() => setSection('history')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            section === 'history'
              ? 'bg-slate-900 text-white dark:bg-brand-600'
              : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700'
          }`}
        >
          <FileCheck2 className="h-4 w-4" />
          Inspection History
        </button>
      </div>

      {section === 'schedule' ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Asset</th>
                  <th className="hidden px-4 py-3 sm:table-cell">Location</th>
                  <th className="px-4 py-3">Next Due</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="no-print px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sortedSchedule.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <div className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300">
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
                        className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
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
      ) : (
        <div className="space-y-3">
          {inspections.map((ins) => (
            <div
              key={ins.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {ins.equipmentTag}
                  </span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {ins.equipmentName}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ring-inset ${
                      getFindingPriorityMeta(getFindingPriority(ins.failedCount)).badgeClass
                    }`}
                  >
                    {getFindingPriority(ins.failedCount)} Priority
                  </span>
                  <OutcomeBadge outcome={ins.outcome} />
                </div>
              </div>
              <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                {formatDate(ins.date)} • Inspector: {ins.inspectorName} • {ins.location}
              </div>
              {(ins.observations || ins.comments || ins.maintenanceNotes) ? (
                <div className="mt-2.5 grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
                  {ins.observations && (
                    <div className="rounded-lg bg-blue-50/70 p-2.5 text-slate-700 dark:bg-slate-950/60 dark:text-slate-300">
                      <span className="font-bold text-brand-700 dark:text-brand-300">Observations: </span>
                      {ins.observations}
                    </div>
                  )}
                  {ins.comments && (
                    <div className="rounded-lg bg-slate-50 p-2.5 text-slate-700 dark:bg-slate-950/60 dark:text-slate-300">
                      <span className="font-bold text-slate-800 dark:text-slate-200">Comments: </span>
                      {ins.comments}
                    </div>
                  )}
                  {ins.maintenanceNotes && (
                    <div className="rounded-lg bg-amber-50/70 p-2.5 text-slate-700 dark:bg-amber-950/30 dark:text-slate-300">
                      <span className="font-bold text-amber-800 dark:text-amber-300">Maintenance: </span>
                      {ins.maintenanceNotes}
                    </div>
                  )}
                </div>
              ) : (
                ins.notes && (
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{ins.notes}</p>
                )
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

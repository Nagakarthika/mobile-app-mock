import { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  User,
  Calendar,
} from 'lucide-react';
import type { Equipment, IssueStatus, IssueTicket } from '../types/equipment';
import { formatDate } from '../utils/helpers';
import { IssueStatusBadge, PriorityBadge } from '../components/ui/Badges';

interface AlertsViewProps {
  issues: IssueTicket[];
  equipment: Equipment[];
  onUpdateIssueStatus: (issueId: string, nextStatus: IssueStatus, resolutionNotes?: string) => void;
  onInspectAsset: (equipmentId: string) => void;
}

export function AlertsView({
  issues,
  equipment,
  onUpdateIssueStatus,
  onInspectAsset,
}: AlertsViewProps) {
  const [filter, setFilter] = useState<'Active' | 'All' | 'Resolved'>('Active');
  const [priorityFilter, setPriorityFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');

  const overdueAssets = equipment.filter((e) => e.status === 'Overdue');
  const normalizePriority = (p: IssueTicket['priority']): 'High' | 'Medium' | 'Low' =>
    p === 'Critical' ? 'High' : p;

  const filteredIssues = issues.filter((i) => {
    if (filter === 'Active' && i.status === 'Resolved') return false;
    if (filter === 'Resolved' && i.status !== 'Resolved') return false;
    if (priorityFilter !== 'All' && normalizePriority(i.priority) !== priorityFilter) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
          Alerts & Corrective Actions
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Track failed inspection defects, overdue equipment, and remediation progress.
        </p>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-red-200 bg-red-50/70 p-3.5 dark:border-red-900/60 dark:bg-red-950/30">
          <div className="text-xs font-semibold text-red-700 dark:text-red-300">Open Issues</div>
          <div className="mt-1 text-2xl font-extrabold text-red-700 dark:text-red-300">
            {issues.filter((i) => i.status === 'Open').length}
          </div>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5 dark:border-sky-900/60 dark:bg-sky-950/30">
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">In Progress</div>
          <div className="mt-1 text-2xl font-extrabold text-sky-700 dark:text-sky-300">
            {issues.filter((i) => i.status === 'In Progress').length}
          </div>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 dark:border-amber-900/60 dark:bg-amber-950/30">
          <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">Overdue Assets</div>
          <div className="mt-1 text-2xl font-extrabold text-amber-700 dark:text-amber-300">
            {overdueAssets.length}
          </div>
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {(['Active', 'Resolved', 'All'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === tab
                  ? 'bg-slate-900 text-white dark:bg-brand-600'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-500">Priority:</span>
          {(['All', 'High', 'Medium', 'Low'] as const).map((p) => {
            const active = priorityFilter === p;
            const activeCls =
              p === 'High'
                ? 'bg-red-600 text-white'
                : p === 'Medium'
                  ? 'bg-amber-500 text-white'
                  : p === 'Low'
                    ? 'bg-safe-600 text-white'
                    : 'bg-brand-600 text-white';
            return (
              <button
                key={p}
                onClick={() => setPriorityFilter(p)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? activeCls
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700'
                }`}
              >
                {p}
              </button>
            );
          })}
        </div>
      </div>

      {/* Issue Tickets */}
      <div className="space-y-3">
        {filteredIssues.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/40 p-10 text-center dark:border-emerald-900 dark:bg-emerald-950/20">
            <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
            <p className="mt-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
              No {filter.toLowerCase()} issues found.
            </p>
          </div>
        ) : (
          filteredIssues.map((issue) => (
            <div
              key={issue.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {issue.equipmentTag}
                    </span>
                    <PriorityBadge priority={issue.priority} />
                    <IssueStatusBadge status={issue.status} />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {issue.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {issue.description}
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {issue.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3 w-3" /> {issue.assignedTo}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> Opened {formatDate(issue.createdAt)}
                    </span>
                  </div>
                  {issue.resolutionNotes && (
                    <p className="mt-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                      <strong>Resolution:</strong> {issue.resolutionNotes}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    onClick={() => onInspectAsset(issue.equipmentId)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" />
                    Re-inspect
                  </button>
                  {issue.status === 'Open' && (
                    <button
                      onClick={() => onUpdateIssueStatus(issue.id, 'In Progress')}
                      className="rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
                    >
                      Start Work
                    </button>
                  )}
                  {issue.status !== 'Resolved' && (
                    <button
                      onClick={() => {
                        const note =
                          window.prompt('Add resolution note (optional):') ?? 'Issue verified and resolved.';
                        onUpdateIssueStatus(issue.id, 'Resolved', note);
                      }}
                      className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

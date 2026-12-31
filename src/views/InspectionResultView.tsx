import {
  CheckCircle2,
  AlertTriangle,
  ClipboardCheck,
  FileBarChart2,
  ArrowRight,
  ShieldCheck,
  Calendar,
  User,
  MapPin,
  XCircle,
  MinusCircle,
} from 'lucide-react';
import type { Equipment, FollowUpTask, InspectionRecord, NavTab } from '../types/equipment';
import { formatDate, getDisplayStatus, getFindingPriority, getFindingPriorityMeta } from '../utils/helpers';
import { StatusBadge } from '../components/ui/Badges';

interface InspectionResultViewProps {
  record: InspectionRecord;
  equipment?: Equipment | null;
  followUpTasks?: FollowUpTask[];
  onToggleFollowUpTask?: (taskId: string) => void;
  onInspectAnother: () => void;
  onNavigate?: (tab: NavTab) => void;
  onViewEquipment?: (equipment: Equipment) => void;
}

export function InspectionResultView({
  record,
  equipment,
  followUpTasks = [],
  onToggleFollowUpTask,
  onInspectAnother,
  onNavigate,
  onViewEquipment,
}: InspectionResultViewProps) {
  const relatedTasks = followUpTasks.filter((t) => t.sourceInspectionId === record.id);
  const completedTaskCount = relatedTasks.filter((t) => t.completed).length;
  const completedItems = record.items.filter((i) => i.result === 'pass');
  const naItems = record.items.filter((i) => i.result === 'na');
  const missingItems = record.items.filter((i) => i.result === 'fail');

  const applicableCount = completedItems.length + missingItems.length;
  const scorePercent =
    applicableCount === 0
      ? 100
      : Math.round((completedItems.length / applicableCount) * 100);

  const isPass = record.outcome !== 'Fail';
  const resultStatusLabel = equipment
    ? getDisplayStatus(equipment.status)
    : missingItems.length > 0
      ? 'Needs Attention'
      : 'Safe';
  const findingPriority = getFindingPriority(missingItems.length);
  const priorityMeta = getFindingPriorityMeta(findingPriority);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Result Hero Banner */}
      <section
        className={`rounded-3xl p-6 text-white shadow-elevated sm:p-7 ${
          isPass
            ? 'bg-gradient-to-br from-brand-700 via-brand-600 to-safe-600'
            : 'bg-gradient-to-br from-red-700 via-red-600 to-orange-600'
        }`}
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs">
              {isPass ? (
                <CheckCircle2 className="h-8 w-8 text-white" />
              ) : (
                <AlertTriangle className="h-8 w-8 text-white" />
              )}
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                Inspection Result • {record.outcome}
              </div>
              <h1 className="mt-2 text-xl font-extrabold tracking-tight sm:text-2xl">
                {isPass ? 'Assessment Passed' : 'Attention Required'}
              </h1>
              <p className="mt-1 text-xs text-white/90 sm:text-sm">
                {record.equipmentTag} — {record.equipmentName}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-start rounded-2xl bg-white/15 px-5 py-3 text-white backdrop-blur-xs sm:items-center">
            <span className="text-3xl font-extrabold leading-none">{scorePercent}%</span>
            <span className="mt-1 text-[11px] font-medium text-white/85">Score</span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/20 pt-4 text-xs text-white/90">
          <span className="inline-flex items-center gap-1.5">
            <User className="h-3.5 w-3.5" /> {record.inspectorName}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" /> {formatDate(record.date)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" /> {record.location}
          </span>
        </div>
      </section>

      {/* Equipment Status Card */}
      <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                resultStatusLabel === 'Safe'
                  ? 'bg-safe-50 text-safe-600 dark:bg-safe-900/40 dark:text-safe-400'
                  : 'bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400'
              }`}
            >
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Updated Equipment Status
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                {equipment ? (
                  <StatusBadge status={equipment.status} />
                ) : (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      resultStatusLabel === 'Safe'
                        ? 'bg-safe-100 text-safe-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {resultStatusLabel}
                  </span>
                )}
                {equipment && (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Next inspection due {formatDate(equipment.nextInspectionDate)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {equipment && onViewEquipment && (
            <button
              onClick={() => onViewEquipment(equipment)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-blue-200 bg-brand-50 px-3.5 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-100 dark:border-slate-700 dark:bg-slate-800 dark:text-brand-300"
            >
              View Asset Details
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Finding Priority Level */}
        <div
          className={`mt-4 flex flex-col gap-2 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between ${priorityMeta.panelClass}`}
        >
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Finding Priority Level
            </div>
            <p className="mt-0.5 text-xs text-slate-700 dark:text-slate-200">
              {priorityMeta.description}
            </p>
          </div>
          <span
            className={`inline-flex w-fit shrink-0 items-center rounded-full px-3 py-1 text-xs font-extrabold ring-1 ring-inset ${priorityMeta.badgeClass}`}
          >
            {priorityMeta.label}
          </span>
        </div>
      </section>

      {/* Two-Column Breakdown: Completed Actions & Missing Actions */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Completed Actions */}
        <section className="rounded-2xl border border-green-200 bg-white p-5 shadow-soft dark:border-safe-900/60 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <CheckCircle2 className="h-4 w-4 text-safe-600" />
              Completed Actions
            </h2>
            <span className="rounded-full bg-safe-100 px-2.5 py-0.5 text-xs font-bold text-safe-700 dark:bg-safe-900/50 dark:text-safe-300">
              {completedItems.length + naItems.length}
            </span>
          </div>

          {completedItems.length === 0 && naItems.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500 dark:bg-slate-950/40">
              No actions marked completed in this assessment.
            </p>
          ) : (
            <ul className="space-y-2">
              {completedItems.map((item) => (
                <li
                  key={item.itemId}
                  className="flex items-start gap-2 rounded-xl border border-green-100 bg-safe-50/40 p-3 text-xs text-slate-800 dark:border-safe-900/40 dark:bg-safe-950/20 dark:text-slate-200"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-safe-600" />
                  <div>
                    <div className="font-semibold">{item.label}</div>
                    <div className="text-[11px] text-safe-700 dark:text-safe-400">
                      Confirmed — Yes
                    </div>
                  </div>
                </li>
              ))}
              {naItems.map((item) => (
                <li
                  key={item.itemId}
                  className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-300"
                >
                  <MinusCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <div>
                    <div className="font-semibold">{item.label}</div>
                    <div className="text-[11px] text-slate-500">Not Applicable</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Missing Actions */}
        <section className="rounded-2xl border border-red-200 bg-white p-5 shadow-soft dark:border-red-900/60 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <XCircle className="h-4 w-4 text-red-600" />
              Missing Actions
            </h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                missingItems.length > 0
                  ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                  : 'bg-safe-100 text-safe-700 dark:bg-safe-900/50 dark:text-safe-300'
              }`}
            >
              {missingItems.length}
            </span>
          </div>

          {missingItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-safe-200 bg-safe-50/50 p-5 text-center text-xs font-medium text-safe-800 dark:border-safe-900 dark:bg-safe-950/20 dark:text-safe-300">
              All required inspection actions were completed! Zero missing actions.
            </div>
          ) : (
            <ul className="space-y-2">
              {missingItems.map((item) => (
                <li
                  key={item.itemId}
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50/60 p-3 text-xs text-red-900 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200"
                >
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600 dark:text-red-400" />
                  <div>
                    <div className="font-bold">{item.label}</div>
                    <div className="mt-0.5 text-[11px] text-red-700 dark:text-red-300">
                      {item.note || 'Marked No — follow-up corrective action required.'}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Auto-Generated Follow-Up Checklist */}
      {relatedTasks.length > 0 && (
        <section className="rounded-2xl border border-blue-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Auto-Generated Follow-Up Checklist
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Created automatically from missing inspection actions. Check off tasks as completed.
              </p>
            </div>
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700 ring-1 ring-blue-100 dark:bg-brand-950/60 dark:text-brand-300 dark:ring-brand-800">
              {completedTaskCount}/{relatedTasks.length} completed
            </span>
          </div>
          <div className="space-y-2">
            {relatedTasks.map((task) => (
              <label
                key={task.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                  task.completed
                    ? 'border-green-200 bg-safe-50/60 dark:border-safe-900/50 dark:bg-safe-950/20'
                    : 'border-slate-200 bg-slate-50/60 hover:border-brand-300 dark:border-slate-800 dark:bg-slate-950/40'
                }`}
              >
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => onToggleFollowUpTask?.(task.id)}
                  className="mt-0.5 h-4 w-4 accent-safe-600"
                />
                <div className="min-w-0 flex-1">
                  <div
                    className={`text-xs font-bold ${
                      task.completed
                        ? 'text-safe-800 line-through dark:text-safe-300'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {task.title}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {task.description}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </section>
      )}

      {/* Recorded Notes (if any) */}
      {(record.observations || record.comments || record.maintenanceNotes) && (
        <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
            Recorded Notes
          </h2>
          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
            {record.observations && (
              <div className="rounded-xl bg-blue-50/70 p-3 dark:bg-slate-950/60">
                <div className="font-bold text-brand-700 dark:text-brand-300">Observations</div>
                <p className="mt-1 text-slate-700 dark:text-slate-300">{record.observations}</p>
              </div>
            )}
            {record.comments && (
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950/60">
                <div className="font-bold text-slate-800 dark:text-slate-200">Comments</div>
                <p className="mt-1 text-slate-700 dark:text-slate-300">{record.comments}</p>
              </div>
            )}
            {record.maintenanceNotes && (
              <div className="rounded-xl bg-amber-50/70 p-3 dark:bg-amber-950/30">
                <div className="font-bold text-amber-800 dark:text-amber-300">Maintenance</div>
                <p className="mt-1 text-slate-700 dark:text-slate-300">{record.maintenanceNotes}</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          onClick={onInspectAnother}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-600 to-safe-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:from-brand-700 hover:to-safe-700"
        >
          <ClipboardCheck className="h-4 w-4" />
          Inspect Another Equipment
        </button>
        {onNavigate && (
          <button
            onClick={() => onNavigate('reports')}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-blue-200 bg-white px-5 py-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-900 dark:text-brand-300 dark:hover:bg-slate-800"
          >
            <FileBarChart2 className="h-4 w-4" />
            View Reports &amp; History
          </button>
        )}
      </div>
    </div>
  );
}

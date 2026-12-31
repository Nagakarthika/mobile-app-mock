import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ClipboardCheck,
  ArrowRight,
  Plus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import type { Equipment, InspectionRecord, IssueTicket, NavTab } from '../types/equipment';
import {
  computeComplianceRate,
  formatDate,
  formatRelativeDue,
  getDaysUntil,
} from '../utils/helpers';
import { CategoryIconBox, OutcomeBadge, StatusBadge } from '../components/ui/Badges';

interface DashboardViewProps {
  equipment: Equipment[];
  inspections: InspectionRecord[];
  issues: IssueTicket[];
  onNavigate: (tab: NavTab) => void;
  onInspectAsset: (equipmentId: string) => void;
  onViewAsset: (equipment: Equipment) => void;
  onQuickAdd: () => void;
}

export function DashboardView({
  equipment,
  inspections,
  issues,
  onNavigate,
  onInspectAsset,
  onViewAsset,
  onQuickAdd,
}: DashboardViewProps) {
  const complianceRate = computeComplianceRate(equipment);
  const compliantCount = equipment.filter((e) => e.status === 'Compliant').length;
  const dueSoonCount = equipment.filter((e) => e.status === 'Due Soon').length;
  const overdueCount = equipment.filter((e) => e.status === 'Overdue').length;
  const openIssues = issues.filter((i) => i.status !== 'Resolved').length;

  // Priority queue: overdue first, then due soon sorted by nearest date
  const priorityQueue = [...equipment]
    .filter((e) => e.status === 'Overdue' || e.status === 'Due Soon')
    .sort((a, b) => getDaysUntil(a.nextInspectionDate) - getDaysUntil(b.nextInspectionDate))
    .slice(0, 5);

  // Category compliance chart data
  const catMap = new Map<string, { total: number; ok: number }>();
  equipment.forEach((e) => {
    const prev = catMap.get(e.category) ?? { total: 0, ok: 0 };
    catMap.set(e.category, {
      total: prev.total + 1,
      ok: prev.ok + (e.status === 'Compliant' || e.status === 'Due Soon' ? 1 : 0),
    });
  });

  const chartData = Array.from(catMap.entries()).map(([cat, stats]) => ({
    name: cat.replace('Fire Extinguisher', 'Extinguisher').replace('Emergency Lighting', 'Lighting').replace('Eyewash Station', 'Eyewash').replace('Smoke / CO Alarm', 'Smoke/CO'),
    rate: Math.round((stats.ok / stats.total) * 100),
    count: stats.total,
  }));

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            Safety Overview
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time status for {equipment.length} emergency assets across your facility.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={onQuickAdd}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Add Asset
          </button>
          <button
            onClick={() => onNavigate('inspect')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            <ClipboardCheck className="h-4 w-4" />
            Start Inspection
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Compliance Score
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              {complianceRate}%
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              {compliantCount}/{equipment.length} ok
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`h-full rounded-full ${
                complianceRate >= 85 ? 'bg-emerald-500' : complianceRate >= 65 ? 'bg-amber-500' : 'bg-red-500'
              }`}
              style={{ width: `${complianceRate}%` }}
            />
          </div>
        </div>

        <button
          onClick={() => onNavigate('equipment')}
          className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-soft transition hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-800"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Compliant
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 sm:text-3xl">
            {compliantCount}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Up to date & ready
          </div>
        </button>

        <button
          onClick={() => onNavigate('reports')}
          className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-soft transition hover:border-amber-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-amber-800"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Due Soon
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-amber-600 dark:text-amber-400 sm:text-3xl">
            {dueSoonCount}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Schedule checks soon
          </div>
        </button>

        <button
          onClick={() => onNavigate('alerts')}
          className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-soft transition hover:border-red-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-red-800"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Overdue / Issues
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-red-600 dark:text-red-400 sm:text-3xl">
              {overdueCount}
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              {openIssues} open alert{openIssues === 1 ? '' : 's'}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Requires immediate action
          </div>
        </button>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        {/* Priority Inspections Queue */}
        <section className="xl:col-span-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Priority Inspection Queue
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Overdue and upcoming assets ordered by urgency.
              </p>
            </div>
            <button
              onClick={() => onNavigate('equipment')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {priorityQueue.length === 0 ? (
            <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/50 p-6 text-center text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
              All equipment inspections are up to date!
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {priorityQueue.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <button
                    onClick={() => onViewAsset(item)}
                    className="flex min-w-0 items-center gap-3 text-left"
                  >
                    <CategoryIconBox category={item.category} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300">
                          {item.tag}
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
                  </button>
                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-1.5">
                    <span
                      className={`text-xs font-semibold ${
                        item.status === 'Overdue'
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {formatRelativeDue(item.nextInspectionDate)}
                    </span>
                    <button
                      onClick={() => onInspectAsset(item.id)}
                      className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-600 dark:bg-brand-600 dark:hover:bg-brand-500"
                    >
                      Inspect
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Compliance by Category Chart */}
        <section className="xl:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Compliance by Category
          </h2>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
            Percentage of assets in compliant or due-soon standing.
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 16, top: 4, bottom: 4 }}>
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={92}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: number) => [`${value}%`, 'Compliance']}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="rate" radius={[0, 6, 6, 0]} barSize={16}>
                  {chartData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={entry.rate >= 85 ? '#10b981' : entry.rate >= 60 ? '#f59e0b' : '#ef4444'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Recent Inspections */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Inspections
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Latest completed safety checks logged in EquipSafe.
            </p>
          </div>
          <button
            onClick={() => onNavigate('reports')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
          >
            Full log <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {inspections.slice(0, 3).map((ins) => (
            <div
              key={ins.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-white px-2 py-0.5 font-mono text-xs font-bold text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700">
                  {ins.equipmentTag}
                </span>
                <OutcomeBadge outcome={ins.outcome} />
              </div>
              <div className="mt-2 truncate text-sm font-semibold text-slate-900 dark:text-white">
                {ins.equipmentName}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {formatDate(ins.date)} • {ins.inspectorName}
              </div>
              {ins.notes && (
                <p className="mt-2 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                  {ins.notes}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

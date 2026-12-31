import {
  Flame,
  HeartPulse,
  Cross,
  Droplets,
  Lightbulb,
  Wind,
  PackageOpen,
  BellRing,
  DoorOpen,
  Radar,
} from 'lucide-react';
import type {
  EquipmentCategory,
  EquipmentStatus,
  InspectionOutcome,
  IssuePriority,
  IssueStatus,
} from '../../types/equipment';
import {
  ISSUE_STATUS_CLASSES,
  PRIORITY_BADGE_CLASSES,
  STATUS_BADGE_CLASSES,
} from '../../utils/helpers';

export function StatusBadge({ status }: { status: EquipmentStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${STATUS_BADGE_CLASSES[status]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === 'Compliant'
            ? 'bg-emerald-500'
            : status === 'Due Soon'
              ? 'bg-amber-500'
              : status === 'Overdue'
                ? 'bg-red-500'
                : 'bg-slate-400'
        }`}
      />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: IssuePriority }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${PRIORITY_BADGE_CLASSES[priority]}`}
    >
      {priority}
    </span>
  );
}

export function IssueStatusBadge({ status }: { status: IssueStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${ISSUE_STATUS_CLASSES[status]}`}
    >
      {status}
    </span>
  );
}

export function OutcomeBadge({ outcome }: { outcome: InspectionOutcome }) {
  const cls =
    outcome === 'Pass'
      ? 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800'
      : outcome === 'Pass with Notes'
        ? 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800'
        : 'bg-red-50 text-red-700 ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${cls}`}>
      {outcome}
    </span>
  );
}

export function CategoryIcon({
  category,
  className = 'h-4 w-4',
}: {
  category: EquipmentCategory;
  className?: string;
}) {
  switch (category) {
    case 'Fire Extinguisher':
      return <Flame className={className} />;
    case 'AED':
      return <HeartPulse className={className} />;
    case 'First Aid Kit':
      return <Cross className={className} />;
    case 'Eyewash Station':
      return <Droplets className={className} />;
    case 'Emergency Lighting':
    case 'Emergency Lights':
      return <Lightbulb className={className} />;
    case 'Gas Detector':
      return <Wind className={className} />;
    case 'Spill Kit':
      return <PackageOpen className={className} />;
    case 'Smoke / CO Alarm':
    case 'Smoke Detector':
      return <Radar className={className} />;
    case 'Emergency Exit':
      return <DoorOpen className={className} />;
    case 'Fire Alarm':
      return <BellRing className={className} />;
  }
}

export function CategoryIconBox({ category }: { category: EquipmentCategory }) {
  const colors: Record<EquipmentCategory, string> = {
    'Fire Extinguisher': 'bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400',
    AED: 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400',
    'First Aid Kit': 'bg-safe-50 text-safe-600 dark:bg-safe-900/40 dark:text-safe-400',
    'Eyewash Station': 'bg-sky-50 text-sky-600 dark:bg-sky-950/50 dark:text-sky-400',
    'Emergency Lighting': 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400',
    'Emergency Lights': 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400',
    'Gas Detector': 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400',
    'Spill Kit': 'bg-orange-50 text-orange-600 dark:bg-orange-950/50 dark:text-orange-400',
    'Smoke / CO Alarm': 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    'Smoke Detector': 'bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400',
    'Emergency Exit': 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400',
    'Fire Alarm': 'bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400',
  };
  return (
    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colors[category]}`}>
      <CategoryIcon category={category} className="h-5 w-5" />
    </div>
  );
}

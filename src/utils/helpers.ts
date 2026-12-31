import type {
  Equipment,
  EquipmentStatus,
  InspectionRecord,
  IssuePriority,
  IssueStatus,
} from '../types/equipment';

export function formatDate(dateStr?: string): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getDaysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatRelativeDue(dateStr: string): string {
  const diff = getDaysUntil(dateStr);
  if (diff < -1) return `${Math.abs(diff)}d overdue`;
  if (diff === -1) return '1d overdue';
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Due tomorrow';
  return `In ${diff}d`;
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function computeComplianceRate(equipment: Equipment[]): number {
  if (equipment.length === 0) return 100;
  const compliantCount = equipment.filter(
    (e) => e.status === 'Compliant' || e.status === 'Due Soon'
  ).length;
  return Math.round((compliantCount / equipment.length) * 100);
}

export type DisplayEquipmentStatus =
  | 'Safe'
  | 'Needs Attention'
  | 'Inspection Pending';

export const DISPLAY_STATUS_OPTIONS: DisplayEquipmentStatus[] = [
  'Safe',
  'Needs Attention',
  'Inspection Pending',
];

export function getDisplayStatus(status: EquipmentStatus): DisplayEquipmentStatus {
  switch (status) {
    case 'Compliant':
      return 'Safe';
    case 'Due Soon':
      return 'Inspection Pending';
    case 'Overdue':
    case 'Out of Service':
      return 'Needs Attention';
  }
}

export const DISPLAY_STATUS_BADGE_CLASSES: Record<DisplayEquipmentStatus, string> = {
  Safe: 'bg-safe-50 text-safe-700 ring-safe-200 dark:bg-safe-900/40 dark:text-safe-300 dark:ring-safe-800/70',
  'Inspection Pending':
    'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/70',
  'Needs Attention':
    'bg-red-50 text-red-700 ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800/70',
};

export const STATUS_BADGE_CLASSES: Record<EquipmentStatus, string> = {
  Compliant: DISPLAY_STATUS_BADGE_CLASSES.Safe,
  'Due Soon': DISPLAY_STATUS_BADGE_CLASSES['Inspection Pending'],
  Overdue: DISPLAY_STATUS_BADGE_CLASSES['Needs Attention'],
  'Out of Service': DISPLAY_STATUS_BADGE_CLASSES['Needs Attention'],
};

export type FindingPriority = 'High' | 'Medium' | 'Low';

export function getFindingPriority(failedCount: number): FindingPriority {
  if (failedCount >= 2) return 'High';
  if (failedCount === 1) return 'Medium';
  return 'Low';
}

export function getFindingPriorityMeta(priority: FindingPriority): {
  label: string;
  description: string;
  badgeClass: string;
  panelClass: string;
} {
  switch (priority) {
    case 'High':
      return {
        label: 'High Priority',
        description: 'Multiple failed inspection findings — immediate corrective action required.',
        badgeClass:
          'bg-red-100 text-red-800 ring-red-300 dark:bg-red-950/80 dark:text-red-300 dark:ring-red-800',
        panelClass:
          'border-red-200 bg-red-50/70 dark:border-red-900/60 dark:bg-red-950/30',
      };
    case 'Medium':
      return {
        label: 'Medium Priority',
        description: 'One failed inspection finding — schedule repair or follow-up promptly.',
        badgeClass:
          'bg-amber-100 text-amber-800 ring-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:ring-amber-800',
        panelClass:
          'border-amber-200 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/30',
      };
    case 'Low':
      return {
        label: 'Low Priority',
        description: 'No failed findings — continue routine scheduled inspections.',
        badgeClass:
          'bg-safe-100 text-safe-800 ring-safe-300 dark:bg-safe-900/50 dark:text-safe-300 dark:ring-safe-800',
        panelClass:
          'border-green-200 bg-safe-50/70 dark:border-safe-900/60 dark:bg-safe-950/20',
      };
  }
}

export const PRIORITY_BADGE_CLASSES: Record<IssuePriority, string> = {
  Critical: 'bg-red-100 text-red-800 ring-red-300 dark:bg-red-950/80 dark:text-red-300 dark:ring-red-800',
  High: 'bg-red-50 text-red-700 ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800/70',
  Medium: 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/70',
  Low: 'bg-safe-50 text-safe-700 ring-safe-200 dark:bg-safe-900/40 dark:text-safe-300 dark:ring-safe-800/70',
};

export const ISSUE_STATUS_CLASSES: Record<IssueStatus, string> = {
  Open: 'bg-red-50 text-red-700 ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800/70',
  'In Progress': 'bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-800/70',
  Resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/70',
};

export function downloadCSV(filename: string, headers: string[], rows: (string | number | undefined)[][]): void {
  const escapeCell = (val: string | number | undefined) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportEquipmentCSV(equipment: Equipment[]): void {
  downloadCSV(
    `equipsafe-equipment-${todayISO()}.csv`,
    [
      'Tag',
      'Name',
      'Category',
      'Status',
      'Building',
      'Floor',
      'Location',
      'Serial Number',
      'Manufacturer',
      'Model',
      'Last Inspection',
      'Next Due',
      'Interval (Days)',
    ],
    equipment.map((e) => [
      e.tag,
      e.name,
      e.category,
      e.status,
      e.building,
      e.floor,
      e.location,
      e.serialNumber,
      e.manufacturer,
      e.model,
      e.lastInspectionDate,
      e.nextInspectionDate,
      e.inspectionIntervalDays,
    ])
  );
}

export function exportInspectionsCSV(inspections: InspectionRecord[]): void {
  downloadCSV(
    `equipsafe-inspections-${todayISO()}.csv`,
    ['ID', 'Date', 'Asset Tag', 'Equipment Name', 'Category', 'Location', 'Inspector', 'Outcome', 'Failed Items', 'Notes'],
    inspections.map((i) => [
      i.id,
      i.date,
      i.equipmentTag,
      i.equipmentName,
      i.category,
      i.location,
      i.inspectorName,
      i.outcome,
      i.failedCount,
      i.notes,
    ])
  );
}

export function downloadJSON(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

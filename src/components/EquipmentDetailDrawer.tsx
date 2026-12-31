import {
  X,
  ClipboardCheck,
  Pencil,
  Trash2,
  MapPin,
  Calendar,
  Hash,
  QrCode,
  Building2,
} from 'lucide-react';
import type { Equipment, InspectionRecord } from '../types/equipment';
import { formatDate, formatRelativeDue } from '../utils/helpers';
import { CategoryIconBox, OutcomeBadge, StatusBadge } from './ui/Badges';

interface EquipmentDetailDrawerProps {
  equipment: Equipment | null;
  history: InspectionRecord[];
  onClose: () => void;
  onInspect: (equipmentId: string) => void;
  onEdit: (equipment: Equipment) => void;
  onDelete: (equipmentId: string) => void;
}

export function EquipmentDetailDrawer({
  equipment,
  history,
  onClose,
  onInspect,
  onEdit,
  onDelete,
}: EquipmentDetailDrawerProps) {
  if (!equipment) return null;

  const assetHistory = history.filter((h) => h.equipmentId === equipment.id);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 p-5 dark:border-slate-800">
          <div className="flex items-start gap-3">
            <CategoryIconBox category={equipment.category} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {equipment.tag}
                </span>
                <StatusBadge status={equipment.status} />
              </div>
              <h2 className="mt-1.5 text-base font-bold text-slate-900 dark:text-white">
                {equipment.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{equipment.category}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Primary CTA */}
          <div className="flex gap-2">
            <button
              onClick={() => {
                onClose();
                onInspect(equipment.id);
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              <ClipboardCheck className="h-4 w-4" />
              Inspect Now
            </button>
            <button
              onClick={() => {
                onClose();
                onEdit(equipment);
              }}
              aria-label="Edit equipment"
              className="rounded-xl border border-slate-300 px-3 py-2.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                if (window.confirm(`Remove ${equipment.tag} (${equipment.name})?`)) {
                  onDelete(equipment.id);
                  onClose();
                }
              }}
              aria-label="Delete equipment"
              className="rounded-xl border border-red-200 px-3 py-2.5 text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          {/* QR Tag Preview */}
          <div className="flex items-center gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-950/50">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-white text-slate-900 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:text-white dark:ring-slate-700">
              <QrCode className="h-9 w-9" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Asset Tag Identifier
              </div>
              <div className="font-mono text-sm font-bold text-brand-700 dark:text-brand-400">
                EQUIPSAFE::{equipment.tag}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Every {equipment.inspectionIntervalDays} days • Next: {formatRelativeDue(equipment.nextInspectionDate)}
              </div>
            </div>
          </div>

          {/* Details grid */}
          <div className="space-y-2.5 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <div className="flex items-start gap-2.5 text-sm">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Building / Floor</div>
                <div className="font-medium text-slate-900 dark:text-white">
                  {equipment.building} • {equipment.floor}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-sm">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Location</div>
                <div className="font-medium text-slate-900 dark:text-white">{equipment.location}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-sm">
              <Hash className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Manufacturer / Model / Serial</div>
                <div className="font-medium text-slate-900 dark:text-white">
                  {equipment.manufacturer} {equipment.model} • {equipment.serialNumber}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-sm">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div className="grid w-full grid-cols-2 gap-2">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Last Inspection</div>
                  <div className="font-medium text-slate-900 dark:text-white">
                    {formatDate(equipment.lastInspectionDate)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Next Due</div>
                  <div className="font-medium text-slate-900 dark:text-white">
                    {formatDate(equipment.nextInspectionDate)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {equipment.notes && (
            <div className="rounded-xl bg-amber-50/70 p-3.5 text-xs text-amber-900 ring-1 ring-amber-200/70 dark:bg-amber-950/30 dark:text-amber-200 dark:ring-amber-900/50">
              <span className="font-semibold">Notes: </span>
              {equipment.notes}
            </div>
          )}

          {/* Inspection History */}
          <div>
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Inspection History ({assetHistory.length})
            </h3>
            {assetHistory.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-slate-800">
                No inspections recorded yet for this asset.
              </p>
            ) : (
              <div className="space-y-2.5">
                {assetHistory.map((h) => (
                  <div
                    key={h.id}
                    className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 dark:text-white">
                        {formatDate(h.date)}
                      </span>
                      <OutcomeBadge outcome={h.outcome} />
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      Inspector: {h.inspectorName}
                      {h.failedCount > 0 ? ` • ${h.failedCount} failed check${h.failedCount > 1 ? 's' : ''}` : ''}
                    </div>
                    {h.notes && (
                      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">{h.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

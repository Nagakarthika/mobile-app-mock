import {
  ArrowLeft,
  ClipboardCheck,
  Pencil,
  Trash2,
  MapPin,
  Calendar,
  Hash,
  QrCode,
  Building2,
  ShieldCheck,
  Info,
  CheckCircle2,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import type { Equipment, EquipmentCategory, InspectionRecord } from '../types/equipment';
import { CHECKLIST_TEMPLATES } from '../data/seedData';
import { formatDate, formatRelativeDue } from '../utils/helpers';
import { CategoryIconBox, OutcomeBadge, StatusBadge } from '../components/ui/Badges';

interface EquipmentDetailPageProps {
  equipment: Equipment;
  history: InspectionRecord[];
  onBack: () => void;
  onInspect: (equipmentId: string) => void;
  onEdit: (equipment: Equipment) => void;
  onDelete: (equipmentId: string) => void;
}

const CATEGORY_INFO: Record<
  EquipmentCategory,
  { description: string; safetyTips: string[]; emergencyAction: string }
> = {
  'Fire Extinguisher': {
    description:
      'Portable pressurized fire suppression cylinder designed to control and extinguish small incipient fires before they spread.',
    safetyTips: [
      'Maintain at least 36 inches of unobstructed clearance around the mount or cabinet.',
      'Confirm the pressure gauge needle stays centered inside the green operating zone.',
      'Use only on fire classes rated on the cylinder label (e.g., ABC, CO2, or Class K).',
      'Always keep your back toward a clear exit route before attempting to fight a fire.',
    ],
    emergencyAction: 'Use the P.A.S.S. method: Pull pin, Aim low, Squeeze lever, Sweep side to side.',
  },
  'First Aid Kit': {
    description:
      'Stocked workplace emergency medical station providing essential supplies for immediate treatment of cuts, burns, sprains, and minor injuries.',
    safetyTips: [
      'Wear disposable nitrile gloves before treating any open wound or bodily fluid.',
      'Check sterile dressings, antiseptic wipes, and burn gel expiration dates regularly.',
      'Immediately restock any item used during an incident and log the replenishment.',
    ],
    emergencyAction: 'Control bleeding with direct pressure and call 911 for severe injuries.',
  },
  'Emergency Exit': {
    description:
      'Designated fire-rated egress doorway and illuminated exit pathway enabling rapid, safe evacuation during emergencies.',
    safetyTips: [
      'Never block, lock, wedge, or prop open emergency exit doors at any time.',
      'Ensure panic bars and push latches release smoothly with a single motion.',
      'Keep exit signage illuminated and verify exterior discharge walkways stay clear.',
    ],
    emergencyAction: 'Evacuate calmly to the nearest designated muster point and do not use elevators.',
  },
  'Smoke Detector': {
    description:
      'Early-warning sensing device designed to detect airborne smoke particles and trigger audible alarms for timely evacuation.',
    safetyTips: [
      'Keep intake vents clean and free from dust, paint, or debris.',
      'Test the alarm horn monthly using the push-to-test button.',
      'Replace units exhibiting fault chirps or approaching their 10-year service life.',
    ],
    emergencyAction: 'Treat every alarm as real—evacuate immediately and verify safety with responders.',
  },
  'Fire Alarm': {
    description:
      'Manual pull station and audible/visual notification system connected to the building fire control panel for facility-wide alerts.',
    safetyTips: [
      'Ensure pull stations remain clearly visible and unobstructed near all exits.',
      'Verify protective covers and break-rods are intact with zero trouble lights on the panel.',
      'Only authorized personnel should silence or reset an activated fire alarm system.',
    ],
    emergencyAction: 'Pull the lever firmly to trigger building-wide evacuation and alert emergency dispatch.',
  },
  'Emergency Lights': {
    description:
      'Battery-backed egress lighting fixture engineered to automatically illuminate stairwells, hallways, and exits during power outages.',
    safetyTips: [
      'Confirm the AC charging LED remains lit during normal power operation.',
      'Perform monthly push-to-test checks so lamp heads illuminate clearly on battery.',
      'Keep heads aimed along walkways, stair landings, and directional changes.',
    ],
    emergencyAction: 'Follow illuminated egress paths calmly to the nearest marked emergency exit.',
  },
  'Emergency Lighting': {
    description:
      'Battery-backed egress lighting fixture engineered to automatically illuminate stairwells, hallways, and exits during power outages.',
    safetyTips: [
      'Confirm the AC charging LED remains lit during normal power operation.',
      'Perform monthly push-to-test checks so lamp heads illuminate clearly on battery.',
      'Keep heads aimed along walkways, stair landings, and directional changes.',
    ],
    emergencyAction: 'Follow illuminated egress paths calmly to the nearest marked emergency exit.',
  },
  AED: {
    description:
      'Automated External Defibrillator capable of analyzing heart rhythm and delivering life-saving defibrillation shock during sudden cardiac arrest.',
    safetyTips: [
      'Verify the green READY indicator light is active with no low-battery chirping.',
      'Confirm both adult and pediatric electrode pads are sealed and unexpired.',
      'Keep the chest dry and ensure no one touches the patient during analysis or shock.',
    ],
    emergencyAction: 'Call 911 immediately, turn on the AED, and follow every voice prompt step by step.',
  },
  'Eyewash Station': {
    description:
      'ANSI Z358.1 emergency flushing station delivering tepid water to rapidly rinse chemical splashes or debris from the eyes.',
    safetyTips: [
      'Maintain an unobstructed 10-second path from nearby chemical handling zones.',
      'Flush weekly to keep spray heads clean and verify clear, steady dual-stream flow.',
      'Keep dust caps properly seated between uses.',
    ],
    emergencyAction: 'Hold eyelids open and flush continuously for at least 15 minutes before seeking care.',
  },
  'Gas Detector': {
    description:
      'Multi-gas atmospheric monitor continuously measuring oxygen (O2), combustible gases (LEL), carbon monoxide (CO), and hydrogen sulfide (H2S).',
    safetyTips: [
      'Perform fresh-air zero checks and bump tests prior to confined-space entry.',
      'Verify audible, visual, and vibrating alarm modes all operate cleanly.',
      'Ensure battery charge is ≥ 80% before starting a shift.',
    ],
    emergencyAction: 'Exit the area immediately upon any alarm and notify the Site Safety Officer.',
  },
  'Spill Kit': {
    description:
      'Portable containment and cleanup kit stocked with absorbents, PPE, and disposal bags to safely manage accidental liquid or chemical spills.',
    safetyTips: [
      'Check tamper seals and verify absorbent pads, socks, and gloves are fully stocked.',
      'Keep the Safety Data Sheet (SDS) guide legible and attached to the container.',
      'Use appropriate chemical-resistant PPE before approaching any unknown spill.',
    ],
    emergencyAction: 'Isolate the spill zone, consult the SDS, and contain runoff using absorbent socks.',
  },
  'Smoke / CO Alarm': {
    description:
      'Dual-sensor life-safety detector monitoring both airborne smoke and deadly carbon monoxide gas levels.',
    safetyTips: [
      'Keep vents unobstructed and test the audible horn monthly.',
      'Replace units showing fault alerts or past their manufacturer lifespan.',
    ],
    emergencyAction: 'Evacuate to fresh air immediately and call 911.',
  },
};

export function EquipmentDetailPage({
  equipment,
  history,
  onBack,
  onInspect,
  onEdit,
  onDelete,
}: EquipmentDetailPageProps) {
  const assetHistory = history.filter((h) => h.equipmentId === equipment.id);
  const info = CATEGORY_INFO[equipment.category];
  const checklist = CHECKLIST_TEMPLATES[equipment.category];

  return (
    <div className="space-y-6">
      {/* Back breadcrumb */}
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-brand-700 shadow-soft ring-1 ring-blue-100 transition hover:bg-brand-50 dark:bg-slate-900 dark:text-brand-300 dark:ring-slate-800 dark:hover:bg-slate-800 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Equipment
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onEdit(equipment)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 sm:text-sm"
          >
            <Pencil className="h-4 w-4" />
            <span className="hidden sm:inline">Edit</span>
          </button>
          <button
            onClick={() => {
              if (window.confirm(`Remove ${equipment.tag} (${equipment.name})?`)) {
                onDelete(equipment.id);
                onBack();
              }
            }}
            aria-label="Delete equipment"
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/30 sm:text-sm"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Hero Header Card */}
      <section className="rounded-3xl border border-blue-100 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <CategoryIconBox category={equipment.category} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-brand-50 px-2.5 py-0.5 font-mono text-xs font-bold text-brand-700 ring-1 ring-blue-100 dark:bg-brand-950/60 dark:text-brand-300 dark:ring-brand-800">
                  {equipment.tag}
                </span>
                <StatusBadge status={equipment.status} />
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {equipment.category}
                </span>
              </div>
              <h1 className="mt-2 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                {equipment.name}
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                <MapPin className="h-4 w-4 shrink-0 text-brand-600" />
                {equipment.building} • {equipment.floor} • {equipment.location}
              </p>
            </div>
          </div>

          <button
            onClick={() => onInspect(equipment.id)}
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-600 to-safe-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:from-brand-700 hover:to-safe-700 active:scale-[0.98] sm:w-auto"
          >
            <ClipboardCheck className="h-4 w-4" />
            Inspect Now
          </button>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 Columns: Description + Safety Info + History */}
        <div className="space-y-6 lg:col-span-2">
          {/* Equipment Description */}
          <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2">
              <Info className="h-4 w-4 text-brand-600" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Equipment Description
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {equipment.description || info.description}
            </p>
            {equipment.notes && (
              <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/60 p-3.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-300">
                <strong className="text-brand-800 dark:text-brand-300">Site Notes: </strong>
                {equipment.notes}
              </div>
            )}
          </section>

          {/* Safety Information */}
          <section className="rounded-2xl border border-green-200 bg-gradient-to-br from-white to-safe-50/50 p-5 shadow-soft dark:border-safe-900/60 dark:from-slate-900 dark:to-safe-950/20">
            <div className="mb-3 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-safe-600" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Safety Information
              </h2>
            </div>
            <ul className="space-y-2.5">
              {info.safetyTips.map((tip, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-safe-600" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs font-medium text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong>Emergency Action:</strong> {info.emergencyAction}
              </span>
            </div>
          </section>

          {/* Inspection Checklist Preview */}
          <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">
              Required Inspection Checks ({checklist.length})
            </h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {checklist.map((c, idx) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/40"
                >
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {idx + 1}. {c.label}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {c.guidance}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Inspection History */}
          <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">
              Inspection History ({assetHistory.length})
            </h2>
            {assetHistory.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500 dark:border-slate-800">
                No inspections recorded yet for this equipment. Click <strong>Inspect Now</strong> to log the first check.
              </p>
            ) : (
              <div className="space-y-2.5">
                {assetHistory.map((h) => (
                  <div
                    key={h.id}
                    className="rounded-xl border border-blue-100/80 bg-blue-50/30 p-3.5 dark:border-slate-800 dark:bg-slate-950/40"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {formatDate(h.date)}
                      </span>
                      <OutcomeBadge outcome={h.outcome} />
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      Inspector: {h.inspectorName}
                      {h.failedCount > 0 ? ` • ${h.failedCount} failed check${h.failedCount > 1 ? 's' : ''}` : ''}
                    </div>
                    {(h.observations || h.comments || h.maintenanceNotes) ? (
                      <div className="mt-2 space-y-1.5 text-xs">
                        {h.observations && (
                          <div className="text-slate-700 dark:text-slate-300">
                            <strong className="text-brand-700 dark:text-brand-300">Observations:</strong>{' '}
                            {h.observations}
                          </div>
                        )}
                        {h.comments && (
                          <div className="text-slate-700 dark:text-slate-300">
                            <strong>Comments:</strong> {h.comments}
                          </div>
                        )}
                        {h.maintenanceNotes && (
                          <div className="text-slate-700 dark:text-slate-300">
                            <strong className="text-amber-700 dark:text-amber-300">Maintenance:</strong>{' '}
                            {h.maintenanceNotes}
                          </div>
                        )}
                      </div>
                    ) : (
                      h.notes && (
                        <p className="mt-1.5 text-xs text-slate-700 dark:text-slate-300">{h.notes}</p>
                      )
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Inspection Status + Technical Specs + QR Tag */}
        <div className="space-y-6">
          {/* Inspection Status Card */}
          <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2">
              <Clock className="h-4 w-4 text-brand-600" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Inspection Status
              </h2>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3.5 dark:bg-slate-950/50">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Current Status
              </span>
              <StatusBadge status={equipment.status} />
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Last Inspection</div>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {formatDate(equipment.lastInspectionDate)}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Next Due Date</div>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {formatDate(equipment.nextInspectionDate)}{' '}
                    <span
                      className={`text-xs ${
                        equipment.status === 'Overdue'
                          ? 'text-red-600 dark:text-red-400'
                          : equipment.status === 'Due Soon'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-safe-600 dark:text-safe-400'
                      }`}
                    >
                      ({formatRelativeDue(equipment.nextInspectionDate)})
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Inspection Interval</div>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    Every {equipment.inspectionIntervalDays} days
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Specifications */}
          <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">
              Asset Details
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Building &amp; Floor</div>
                  <div className="font-medium text-slate-900 dark:text-white">
                    {equipment.building} • {equipment.floor}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Hash className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Manufacturer / Model</div>
                  <div className="font-medium text-slate-900 dark:text-white">
                    {equipment.manufacturer} {equipment.model}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Hash className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Serial Number</div>
                  <div className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                    {equipment.serialNumber}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* QR Tag Identifier */}
          <section className="flex items-center gap-4 rounded-2xl border border-dashed border-brand-200 bg-brand-50/50 p-4 dark:border-slate-700 dark:bg-slate-900">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-slate-900 shadow-sm ring-1 ring-blue-100 dark:bg-slate-800 dark:text-white dark:ring-slate-700">
              <QrCode className="h-9 w-9" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Asset QR Payload
              </div>
              <div className="truncate font-mono text-sm font-extrabold text-brand-700 dark:text-brand-300">
                EQUIPSAFE::{equipment.tag}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Scan or enter tag in Inspection runner
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

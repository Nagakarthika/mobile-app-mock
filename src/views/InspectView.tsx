import { useState, useEffect } from 'react';
import {
  QrCode,
  CheckCircle2,
  XCircle,
  MinusCircle,
  ArrowLeft,
  Send,
  AlertTriangle,
  ClipboardList,
  ShieldCheck,
  MapPin,
  Calendar,
  Hash,
  UserCheck,
} from 'lucide-react';
import type {
  CheckResult,
  Equipment,
  InspectionItemRecord,
  InspectionOutcome,
  InspectionRecord,
} from '../types/equipment';
import { CHECKLIST_TEMPLATES } from '../data/seedData';
import { formatDate, formatRelativeDue, generateId, todayISO } from '../utils/helpers';
import { CategoryIconBox, StatusBadge } from '../components/ui/Badges';

interface InspectViewProps {
  equipment: Equipment[];
  initialAssetId?: string | null;
  defaultInspectorName: string;
  onCompleteInspection: (record: InspectionRecord, markOutOfService: boolean) => void;
  onClearInitialAsset: () => void;
}

const INSPECTION_TYPES = [
  'Routine Check',
  'Monthly Audit',
  'Annual Certification',
  'Post-Incident Check',
] as const;

export function InspectView({
  equipment,
  initialAssetId,
  defaultInspectorName,
  onCompleteInspection,
  onClearInitialAsset,
}: InspectViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(initialAssetId ?? null);
  const [tagLookup, setTagLookup] = useState('');
  const [inspectorName, setInspectorName] = useState(defaultInspectorName);
  const [inspectionDate, setInspectionDate] = useState(todayISO());
  const [inspectionType, setInspectionType] = useState<(typeof INSPECTION_TYPES)[number]>('Routine Check');
  const [observations, setObservations] = useState('');
  const [comments, setComments] = useState('');
  const [maintenanceNotes, setMaintenanceNotes] = useState('');
  const [results, setResults] = useState<Record<string, CheckResult>>({});
  const [itemNotes, setItemNotes] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<{
    inspectorName?: string;
    inspectionDate?: string;
    unanswered?: string;
    itemNotes: Record<string, string>;
  }>({ itemNotes: {} });
  const [showErrorBanner, setShowErrorBanner] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<InspectionRecord | null>(null);

  useEffect(() => {
    if (initialAssetId) {
      setSelectedId(initialAssetId);
      setSubmittedRecord(null);
      onClearInitialAsset();
    }
  }, [initialAssetId, onClearInitialAsset]);

  const selectedAsset = equipment.find((e) => e.id === selectedId) ?? null;
  const checklist = selectedAsset ? CHECKLIST_TEMPLATES[selectedAsset.category] : [];

  useEffect(() => {
    if (!selectedAsset) return;
    const initial: Record<string, CheckResult> = {};
    CHECKLIST_TEMPLATES[selectedAsset.category].forEach((item) => {
      initial[item.id] = 'pass';
    });
    setResults(initial);
    setItemNotes({});
    setObservations('');
    setComments('');
    setMaintenanceNotes('');
    setErrors({ itemNotes: {} });
    setShowErrorBanner(false);
    setInspectionDate(todayISO());
    setInspectionType('Routine Check');
  }, [selectedAsset?.id]);

  const handleMarkAllYes = () => {
    const next: Record<string, CheckResult> = {};
    checklist.forEach((c) => {
      next[c.id] = 'pass';
    });
    setResults(next);
  };

  const passCount = checklist.filter((c) => results[c.id] === 'pass').length;
  const failedCount = checklist.filter((c) => results[c.id] === 'fail').length;
  const naCount = checklist.filter((c) => results[c.id] === 'na').length;
  const answeredCount = passCount + failedCount + naCount;
  const progressPercent =
    checklist.length === 0 ? 100 : Math.round((answeredCount / checklist.length) * 100);
  const hasAdditionalNotes =
    observations.trim().length > 0 ||
    comments.trim().length > 0 ||
    maintenanceNotes.trim().length > 0;
  const computedOutcome: InspectionOutcome =
    failedCount > 0 ? 'Fail' : hasAdditionalNotes ? 'Pass with Notes' : 'Pass';

  const handleTagLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = tagLookup.trim().toUpperCase().replace(/^EQUIPSAFE::/, '');
    const found = equipment.find((eq) => eq.tag.toUpperCase() === cleaned);
    if (found) {
      setSelectedId(found.id);
      setTagLookup('');
      setSubmittedRecord(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset) return;

    const nextErrors: {
      inspectorName?: string;
      inspectionDate?: string;
      unanswered?: string;
      itemNotes: Record<string, string>;
    } = { itemNotes: {} };

    if (inspectorName.trim().length < 2) {
      nextErrors.inspectorName = 'Please enter the inspector name (at least 2 characters).';
    }

    if (!inspectionDate) {
      nextErrors.inspectionDate = 'Please select the inspection date.';
    } else if (inspectionDate > todayISO()) {
      nextErrors.inspectionDate = 'Inspection date cannot be in the future.';
    }

    const unansweredCount = checklist.filter((c) => !results[c.id]).length;
    if (unansweredCount > 0) {
      nextErrors.unanswered = `Please answer all ${checklist.length} inspection questions (${unansweredCount} remaining).`;
    }

    checklist.forEach((c) => {
      if (results[c.id] === 'fail' && !(itemNotes[c.id] ?? '').trim()) {
        nextErrors.itemNotes[c.id] = 'Please describe the issue observed for this "No" response.';
      }
    });

    const hasErrors =
      Boolean(nextErrors.inspectorName) ||
      Boolean(nextErrors.inspectionDate) ||
      Boolean(nextErrors.unanswered) ||
      Object.keys(nextErrors.itemNotes).length > 0;

    if (hasErrors) {
      setErrors(nextErrors);
      setShowErrorBanner(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setErrors({ itemNotes: {} });
    setShowErrorBanner(false);

    const items: InspectionItemRecord[] = checklist.map((c) => ({
      itemId: c.id,
      label: c.label,
      result: results[c.id] ?? 'pass',
      note: itemNotes[c.id]?.trim() || undefined,
    }));

    const combinedNotes = [
      `[${inspectionType}]`,
      observations.trim() ? `Observations: ${observations.trim()}` : '',
      comments.trim() ? `Comments: ${comments.trim()}` : '',
      maintenanceNotes.trim() ? `Maintenance: ${maintenanceNotes.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    const record: InspectionRecord = {
      id: generateId('ins'),
      equipmentId: selectedAsset.id,
      equipmentTag: selectedAsset.tag,
      equipmentName: selectedAsset.name,
      category: selectedAsset.category,
      location: `${selectedAsset.building} • ${selectedAsset.location}`,
      inspectorName: inspectorName.trim() || defaultInspectorName,
      date: inspectionDate || todayISO(),
      timestamp: new Date().toISOString(),
      outcome: computedOutcome,
      items,
      notes: combinedNotes,
      observations: observations.trim() || undefined,
      comments: comments.trim() || undefined,
      maintenanceNotes: maintenanceNotes.trim() || undefined,
      failedCount,
    };

    onCompleteInspection(record, failedCount > 0);
    setSubmittedRecord(record);
    setSelectedId(null);
  };

  // Confirmation screen
  if (submittedRecord) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-blue-100 bg-white p-6 text-center shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
            submittedRecord.outcome === 'Fail'
              ? 'bg-red-100 text-red-600 dark:bg-red-950/70 dark:text-red-400'
              : 'bg-safe-100 text-safe-600 dark:bg-safe-900/60 dark:text-safe-400'
          }`}
        >
          {submittedRecord.outcome === 'Fail' ? (
            <AlertTriangle className="h-7 w-7" />
          ) : (
            <CheckCircle2 className="h-7 w-7" />
          )}
        </div>
        <h2 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
          Inspection Recorded
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {submittedRecord.equipmentTag} — {submittedRecord.equipmentName}
        </p>
        <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50/40 p-4 text-left text-sm dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex justify-between py-1">
            <span className="text-slate-500">Outcome</span>
            <span
              className={`font-bold ${
                submittedRecord.outcome === 'Fail'
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-safe-700 dark:text-safe-400'
              }`}
            >
              {submittedRecord.outcome}
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-slate-500">Inspector</span>
            <span className="font-medium text-slate-900 dark:text-white">
              {submittedRecord.inspectorName}
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-slate-500">Date</span>
            <span className="font-medium text-slate-900 dark:text-white">
              {formatDate(submittedRecord.date)}
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-slate-500">Failed Questions</span>
            <span className="font-medium text-slate-900 dark:text-white">
              {submittedRecord.failedCount}
            </span>
          </div>
        </div>
        {submittedRecord.outcome === 'Fail' && (
          <p className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
            A corrective action alert has been automatically created in Alerts &amp; Issues.
          </p>
        )}
        <button
          onClick={() => setSubmittedRecord(null)}
          className="mt-6 w-full rounded-2xl bg-gradient-to-r from-brand-600 to-safe-600 px-4 py-3 text-sm font-bold text-white shadow-sm hover:from-brand-700 hover:to-safe-700"
        >
          Inspect Another Equipment
        </button>
      </div>
    );
  }

  // Step 1: Select Equipment
  if (!selectedAsset) {
    const filteredList = equipment.filter((e) =>
      tagLookup.trim()
        ? e.tag.toLowerCase().includes(tagLookup.toLowerCase()) ||
          e.name.toLowerCase().includes(tagLookup.toLowerCase()) ||
          e.category.toLowerCase().includes(tagLookup.toLowerCase()) ||
          e.location.toLowerCase().includes(tagLookup.toLowerCase())
        : true
    );

    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="rounded-3xl bg-gradient-to-r from-brand-700 via-brand-600 to-safe-600 p-5 text-white shadow-elevated sm:p-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs">
              <ClipboardList className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Equipment Inspection Form
              </h1>
              <p className="mt-1 text-xs text-blue-100 sm:text-sm">
                Scan or enter an asset ID, or select emergency equipment below to open its structured inspection checklist.
              </p>
            </div>
          </div>
        </div>

        {/* Tag Lookup */}
        <form
          onSubmit={handleTagLookup}
          className="flex flex-col gap-2 rounded-2xl border border-blue-100 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:flex-row"
        >
          <div className="relative flex-1">
            <QrCode className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-600" />
            <input
              value={tagLookup}
              onChange={(e) => setTagLookup(e.target.value)}
              placeholder="Scan QR or search tag / name / category (e.g. FE-204)..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-9 pr-3 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Open Form
          </button>
        </form>

        {/* Equipment Selection List */}
        <div className="space-y-2.5">
          {filteredList.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelectedId(item.id)}
              className="flex w-full items-center gap-3 rounded-2xl border border-blue-100 bg-white p-3.5 text-left shadow-soft transition hover:border-brand-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-600"
            >
              <CategoryIconBox category={item.category} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-brand-700 dark:text-brand-300">
                    {item.tag}
                  </span>
                  <StatusBadge status={item.status} />
                </div>
                <div className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {item.name}
                </div>
                <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {item.category} • {item.building} • {item.location}
                </div>
              </div>
              <span className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {formatRelativeDue(item.nextInspectionDate)}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Step 2: Structured 4-Section Inspection Form
  return (
    <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-3xl space-y-5">
      {showErrorBanner && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-800 shadow-soft dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
          <div>
            <div className="font-bold">Please complete all required fields before submitting:</div>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs">
              {errors.inspectorName && <li>{errors.inspectorName}</li>}
              {errors.inspectionDate && <li>{errors.inspectionDate}</li>}
              {errors.unanswered && <li>{errors.unanswered}</li>}
              {Object.keys(errors.itemNotes).length > 0 && (
                <li>
                  Add an issue description for {Object.keys(errors.itemNotes).length} question
                  {Object.keys(errors.itemNotes).length > 1 ? 's' : ''} marked <strong>No</strong>.
                </li>
              )}
            </ul>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={() => setSelectedId(null)}
        className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-brand-700 shadow-soft ring-1 ring-blue-100 transition hover:bg-brand-50 dark:bg-slate-900 dark:text-brand-300 dark:ring-slate-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Choose different equipment
      </button>

      {/* Form Title Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-brand-700 via-brand-600 to-safe-600 p-5 text-white shadow-elevated sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-blue-100">
              EquipSafe Inspection Checklist
            </div>
            <h1 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
              {selectedAsset.name}
            </h1>
            <p className="mt-0.5 text-xs text-blue-100">
              {selectedAsset.category} • Tag {selectedAsset.tag}
            </p>
          </div>
          <div className="rounded-2xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-xs">
            {passCount} Yes • {failedCount} No • {naCount} N/A
          </div>
        </div>
      </div>

      {/* SECTION 1: Equipment Details */}
      <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
              1
            </span>
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-800 dark:text-white">
              Equipment Details
            </h2>
          </div>
          <StatusBadge status={selectedAsset.status} />
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-blue-100/80 bg-blue-50/40 p-3.5 dark:border-slate-800 dark:bg-slate-950/40">
          <CategoryIconBox category={selectedAsset.category} />
          <div className="grid flex-1 grid-cols-1 gap-2.5 text-xs sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <span className="text-slate-500">Equipment ID / Tag</span>
              <div className="font-mono font-bold text-brand-700 dark:text-brand-300">
                {selectedAsset.tag}
              </div>
            </div>
            <div>
              <span className="text-slate-500">Category</span>
              <div className="font-semibold text-slate-900 dark:text-white">
                {selectedAsset.category}
              </div>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <MapPin className="h-3 w-3" /> Location
              </span>
              <div className="font-semibold text-slate-900 dark:text-white">
                {selectedAsset.building} • {selectedAsset.location}
              </div>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Hash className="h-3 w-3" /> Serial / Model
              </span>
              <div className="font-medium text-slate-900 dark:text-white">
                {selectedAsset.serialNumber} • {selectedAsset.manufacturer}
              </div>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Calendar className="h-3 w-3" /> Last Inspection
              </span>
              <div className="font-medium text-slate-900 dark:text-white">
                {formatDate(selectedAsset.lastInspectionDate)}
              </div>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <ShieldCheck className="h-3 w-3" /> Next Due
              </span>
              <div className="font-medium text-slate-900 dark:text-white">
                {formatDate(selectedAsset.nextInspectionDate)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Inspector Information */}
      <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
            2
          </span>
          <h2 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-slate-800 dark:text-white">
            <UserCheck className="h-4 w-4 text-brand-600" />
            Inspector Information
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Inspector Name *
            </label>
            <input
              required
              value={inspectorName}
              onChange={(e) => {
                setInspectorName(e.target.value);
                if (errors.inspectorName) {
                  setErrors((p) => ({ ...p, inspectorName: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.inspectorName)}
              className={`w-full rounded-xl border bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 dark:bg-slate-950 ${
                errors.inspectorName
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-slate-300 focus:border-brand-500 focus:ring-brand-500/20 dark:border-slate-700'
              }`}
            />
            {errors.inspectorName && (
              <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                {errors.inspectorName}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Inspection Date *
            </label>
            <input
              type="date"
              required
              max={todayISO()}
              value={inspectionDate}
              onChange={(e) => {
                setInspectionDate(e.target.value);
                if (errors.inspectionDate) {
                  setErrors((p) => ({ ...p, inspectionDate: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.inspectionDate)}
              className={`w-full rounded-xl border bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 dark:bg-slate-950 ${
                errors.inspectionDate
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-slate-300 focus:border-brand-500 focus:ring-brand-500/20 dark:border-slate-700'
              }`}
            />
            {errors.inspectionDate && (
              <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                {errors.inspectionDate}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Inspection Type
            </label>
            <select
              value={inspectionType}
              onChange={(e) =>
                setInspectionType(e.target.value as (typeof INSPECTION_TYPES)[number])
              }
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
            >
              {INSPECTION_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* SECTION 3: Structured Inspection Questions */}
      <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
              3
            </span>
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-800 dark:text-white">
              Inspection Questions ({answeredCount}/{checklist.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={handleMarkAllYes}
            className="inline-flex items-center gap-1.5 rounded-lg bg-safe-50 px-3 py-1.5 text-xs font-semibold text-safe-700 ring-1 ring-safe-200 transition hover:bg-safe-100 dark:bg-safe-900/40 dark:text-safe-300 dark:ring-safe-800"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Mark All Yes
          </button>
        </div>

        {/* Completion Progress Bar */}
        <div className="mb-4">
          <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span>Select Yes, No, or Not Applicable for each question</span>
            <span className="font-bold text-brand-700 dark:text-brand-300">{progressPercent}% complete</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-blue-50 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-600 to-safe-500 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="space-y-3">
          {checklist.map((item, idx) => {
            const val = results[item.id] ?? 'pass';
            return (
              <div
                key={item.id}
                className={`rounded-xl border p-4 transition ${
                  val === 'fail'
                    ? 'border-red-300 bg-red-50/40 dark:border-red-900/70 dark:bg-red-950/20'
                    : val === 'pass'
                      ? 'border-green-100 bg-safe-50/20 dark:border-slate-800 dark:bg-slate-950/30'
                      : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950/30'
                }`}
              >
                <div className="space-y-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      Q{idx + 1}. {item.label}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {item.guidance}
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setResults((p) => ({ ...p, [item.id]: 'pass' }))}
                      aria-pressed={val === 'pass'}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition active:scale-[0.98] ${
                        val === 'pass'
                          ? 'bg-safe-600 text-white shadow-sm ring-2 ring-safe-600/25'
                          : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-safe-50 hover:text-safe-700 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setResults((p) => ({ ...p, [item.id]: 'fail' }))}
                      aria-pressed={val === 'fail'}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition active:scale-[0.98] ${
                        val === 'fail'
                          ? 'bg-red-600 text-white shadow-sm ring-2 ring-red-600/25'
                          : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-red-50 hover:text-red-700 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700'
                      }`}
                    >
                      <XCircle className="h-4 w-4 shrink-0" />
                      No
                    </button>
                    <button
                      type="button"
                      onClick={() => setResults((p) => ({ ...p, [item.id]: 'na' }))}
                      aria-pressed={val === 'na'}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-bold transition active:scale-[0.98] ${
                        val === 'na'
                          ? 'bg-slate-700 text-white shadow-sm ring-2 ring-slate-700/25'
                          : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700'
                      }`}
                    >
                      <MinusCircle className="h-4 w-4 shrink-0" />
                      <span className="truncate">Not Applicable</span>
                    </button>
                  </div>
                </div>
                {val === 'fail' && (
                  <div className="mt-3">
                    <input
                      value={itemNotes[item.id] ?? ''}
                      onChange={(e) => {
                        const valText = e.target.value;
                        setItemNotes((p) => ({ ...p, [item.id]: valText }));
                        if (errors.itemNotes[item.id] && valText.trim()) {
                          setErrors((p) => {
                            const next = { ...p.itemNotes };
                            delete next[item.id];
                            return { ...p, itemNotes: next };
                          });
                        }
                      }}
                      aria-invalid={Boolean(errors.itemNotes[item.id])}
                      placeholder="Required: Describe the issue observed (since you selected No)..."
                      className={`w-full rounded-xl border bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 dark:bg-slate-950 ${
                        errors.itemNotes[item.id]
                          ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                          : 'border-red-200 focus:border-red-500 focus:ring-red-500/15 dark:border-red-900'
                      }`}
                    />
                    {errors.itemNotes[item.id] && (
                      <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                        {errors.itemNotes[item.id]}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 4: Summary & Sign-Off */}
      <section className="space-y-4 rounded-2xl border border-blue-100 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
            4
          </span>
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-800 dark:text-white">
            Summary &amp; Sign-Off
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Inspection Observations (optional)
            </label>
            <textarea
              rows={2}
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              placeholder="Note visual condition, wear, signage clarity, or environmental factors..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Additional Comments (optional)
            </label>
            <textarea
              rows={2}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="General remarks, team feedback, or follow-up reminders..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Maintenance Notes (optional)
            </label>
            <textarea
              rows={2}
              value={maintenanceNotes}
              onChange={(e) => setMaintenanceNotes(e.target.value)}
              placeholder="Parts replaced, vendor service needed, calibration, or recharge schedule..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
        </div>

        {failedCount > 0 && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong>
                {failedCount} failed question{failedCount > 1 ? 's' : ''} detected.
              </strong>{' '}
              Submitting will mark this equipment as <strong>Needs Attention</strong> and create
              a corrective action alert automatically.
            </span>
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-slate-600 dark:text-slate-400">
            Computed Outcome:{' '}
            <strong
              className={
                computedOutcome === 'Fail'
                  ? 'text-red-600 dark:text-red-400'
                  : computedOutcome === 'Pass with Notes'
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-safe-600 dark:text-safe-400'
              }
            >
              {computedOutcome}
            </strong>
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-600 to-safe-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:from-brand-700 hover:to-safe-700 active:scale-[0.98]"
          >
            <Send className="h-4 w-4" />
            Submit Inspection
          </button>
        </div>
      </section>
    </form>
  );
}

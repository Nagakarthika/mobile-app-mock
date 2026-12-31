import { useState, useEffect } from 'react';
import {
  QrCode,
  CheckCircle2,
  XCircle,
  MinusCircle,
  ArrowLeft,
  Send,
  AlertTriangle,
} from 'lucide-react';
import type {
  CheckResult,
  Equipment,
  InspectionItemRecord,
  InspectionOutcome,
  InspectionRecord,
} from '../types/equipment';
import { CHECKLIST_TEMPLATES } from '../data/seedData';
import { formatRelativeDue, generateId, todayISO } from '../utils/helpers';
import { CategoryIconBox, StatusBadge } from '../components/ui/Badges';

interface InspectViewProps {
  equipment: Equipment[];
  initialAssetId?: string | null;
  defaultInspectorName: string;
  onCompleteInspection: (record: InspectionRecord, markOutOfService: boolean) => void;
  onClearInitialAsset: () => void;
}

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
  const [notes, setNotes] = useState('');
  const [results, setResults] = useState<Record<string, CheckResult>>({});
  const [itemNotes, setItemNotes] = useState<Record<string, string>>({});
  const [markOutOfService, setMarkOutOfService] = useState(false);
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
    setNotes('');
    setMarkOutOfService(false);
  }, [selectedAsset?.id]);

  const failedCount = checklist.filter((c) => results[c.id] === 'fail').length;
  const computedOutcome: InspectionOutcome =
    failedCount > 0 ? 'Fail' : notes.trim().length > 0 ? 'Pass with Notes' : 'Pass';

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
    const items: InspectionItemRecord[] = checklist.map((c) => ({
      itemId: c.id,
      label: c.label,
      result: results[c.id] ?? 'pass',
      note: itemNotes[c.id]?.trim() || undefined,
    }));

    const record: InspectionRecord = {
      id: generateId('ins'),
      equipmentId: selectedAsset.id,
      equipmentTag: selectedAsset.tag,
      equipmentName: selectedAsset.name,
      category: selectedAsset.category,
      location: `${selectedAsset.building} • ${selectedAsset.location}`,
      inspectorName: inspectorName.trim() || defaultInspectorName,
      date: todayISO(),
      timestamp: new Date().toISOString(),
      outcome: computedOutcome,
      items,
      notes: notes.trim(),
      failedCount,
    };

    onCompleteInspection(record, markOutOfService || failedCount > 0);
    setSubmittedRecord(record);
    setSelectedId(null);
  };

  if (submittedRecord) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
            submittedRecord.outcome === 'Fail'
              ? 'bg-red-100 text-red-600 dark:bg-red-950/70 dark:text-red-400'
              : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400'
          }`}
        >
          {submittedRecord.outcome === 'Fail' ? (
            <AlertTriangle className="h-7 w-7" />
          ) : (
            <CheckCircle2 className="h-7 w-7" />
          )}
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
          Inspection Recorded
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {submittedRecord.equipmentTag} — {submittedRecord.equipmentName}
        </p>
        <div className="mt-4 rounded-xl bg-slate-50 p-4 text-left text-sm dark:bg-slate-950/60">
          <div className="flex justify-between py-1">
            <span className="text-slate-500">Outcome</span>
            <span className="font-bold text-slate-900 dark:text-white">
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
            <span className="text-slate-500">Failed Checks</span>
            <span className="font-medium text-slate-900 dark:text-white">
              {submittedRecord.failedCount}
            </span>
          </div>
        </div>
        {submittedRecord.outcome === 'Fail' && (
          <p className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
            A corrective action alert has been automatically created in Alerts & Issues.
          </p>
        )}
        <button
          onClick={() => setSubmittedRecord(null)}
          className="mt-6 w-full rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Inspect Another Asset
        </button>
      </div>
    );
  }

  // Step 1: Pick Equipment
  if (!selectedAsset) {
    const filteredList = equipment.filter((e) =>
      tagLookup.trim()
        ? e.tag.toLowerCase().includes(tagLookup.toLowerCase()) ||
          e.name.toLowerCase().includes(tagLookup.toLowerCase()) ||
          e.location.toLowerCase().includes(tagLookup.toLowerCase())
        : true
    );

    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            Run Inspection
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Enter an asset tag (or QR payload) or select equipment below to begin.
          </p>
        </div>

        {/* Tag Lookup */}
        <form
          onSubmit={handleTagLookup}
          className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:flex-row"
        >
          <div className="relative flex-1">
            <QrCode className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={tagLookup}
              onChange={(e) => setTagLookup(e.target.value)}
              placeholder="Scan or type asset tag (e.g. FE-204, AED-002)..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-9 pr-3 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Find Tag
          </button>
        </form>

        {/* Equipment Selection List */}
        <div className="space-y-2.5">
          {filteredList.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelectedId(item.id)}
              className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 text-left shadow-soft transition hover:border-brand-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-600"
            >
              <CategoryIconBox category={item.category} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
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
              <span className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {formatRelativeDue(item.nextInspectionDate)}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Step 2: Checklist Runner
  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-5">
      <button
        type="button"
        onClick={() => setSelectedId(null)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Choose different asset
      </button>

      {/* Asset Header Card */}
      <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <CategoryIconBox category={selectedAsset.category} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {selectedAsset.tag}
            </span>
            <StatusBadge status={selectedAsset.status} />
          </div>
          <h2 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
            {selectedAsset.name}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {selectedAsset.building} • {selectedAsset.location}
          </p>
        </div>
      </div>

      {/* Checklist Items */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {selectedAsset.category} Checklist ({checklist.length} items)
        </h3>
        {checklist.map((item, idx) => {
          const val = results[item.id] ?? 'pass';
          return (
            <div
              key={item.id}
              className={`rounded-2xl border p-4 transition ${
                val === 'fail'
                  ? 'border-red-300 bg-red-50/40 dark:border-red-900/70 dark:bg-red-950/20'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {idx + 1}. {item.label}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {item.guidance}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setResults((p) => ({ ...p, [item.id]: 'pass' }))}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                      val === 'pass'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Pass
                  </button>
                  <button
                    type="button"
                    onClick={() => setResults((p) => ({ ...p, [item.id]: 'fail' }))}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                      val === 'fail'
                        ? 'bg-red-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-red-50 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Fail
                  </button>
                  <button
                    type="button"
                    onClick={() => setResults((p) => ({ ...p, [item.id]: 'na' }))}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                      val === 'na'
                        ? 'bg-slate-700 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    <MinusCircle className="h-3.5 w-3.5" />
                    N/A
                  </button>
                </div>
              </div>
              {val === 'fail' && (
                <input
                  value={itemNotes[item.id] ?? ''}
                  onChange={(e) =>
                    setItemNotes((p) => ({ ...p, [item.id]: e.target.value }))
                  }
                  placeholder="Describe the defect observed (required for corrective action)..."
                  className="mt-3 w-full rounded-xl border border-red-200 bg-white px-3 py-2 text-xs focus:border-red-500 focus:outline-none dark:border-red-900 dark:bg-slate-950"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Sign-off section */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Inspector Name
          </label>
          <input
            required
            value={inspectorName}
            onChange={(e) => setInspectorName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Inspection Notes (optional)
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Record observations, replacements, or follow-up recommendations..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
        {failedCount > 0 && (
          <label className="flex items-start gap-2.5 rounded-xl bg-red-50 p-3 text-xs text-red-800 dark:bg-red-950/40 dark:text-red-300">
            <input
              type="checkbox"
              checked={true}
              readOnly
              className="mt-0.5 accent-red-600"
            />
            <span>
              <strong>{failedCount} failed item{failedCount > 1 ? 's' : ''} detected.</strong>{' '}
              Submitting will mark this asset <strong>Out of Service</strong> and create a
              Critical/High corrective action ticket automatically.
            </span>
          </label>
        )}
        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-slate-600 dark:text-slate-400">
            Computed Outcome:{' '}
            <strong
              className={
                computedOutcome === 'Fail'
                  ? 'text-red-600 dark:text-red-400'
                  : computedOutcome === 'Pass with Notes'
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-emerald-600 dark:text-emerald-400'
              }
            >
              {computedOutcome}
            </strong>
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            <Send className="h-4 w-4" />
            Submit Inspection
          </button>
        </div>
      </div>
    </form>
  );
}

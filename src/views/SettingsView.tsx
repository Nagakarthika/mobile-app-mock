import { useState } from 'react';
import { Save, Download, RotateCcw, Sun, Moon, Sparkles } from 'lucide-react';
import type { AppSettings, AppState } from '../types/equipment';
import { downloadJSON, todayISO } from '../utils/helpers';

interface SettingsViewProps {
  settings: AppSettings;
  fullState: AppState;
  onSaveSettings: (next: AppSettings) => void;
  onResetDemoData: () => void;
  onShowWelcome: () => void;
}

export function SettingsView({
  settings,
  fullState,
  onSaveSettings,
  onResetDemoData,
  onShowWelcome,
}: SettingsViewProps) {
  const [form, setForm] = useState<AppSettings>(settings);
  const [savedToast, setSavedToast] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(form);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
          Settings
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Configure facility details, inspector profile, appearance, and backups.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          Site & Inspector Profile
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Facility Name
            </label>
            <input
              value={form.facilityName}
              onChange={(e) => setForm({ ...form, facilityName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Default Inspector Name
            </label>
            <input
              value={form.inspectorName}
              onChange={(e) => setForm({ ...form, inspectorName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Role / Title
            </label>
            <input
              value={form.inspectorRole}
              onChange={(e) => setForm({ ...form, inspectorRole: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Email
            </label>
            <input
              type="email"
              value={form.inspectorEmail}
              onChange={(e) => setForm({ ...form, inspectorEmail: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              "Due Soon" Warning Window (days)
            </label>
            <input
              type="number"
              min={1}
              max={60}
              value={form.dueSoonWindowDays}
              onChange={(e) =>
                setForm({ ...form, dueSoonWindowDays: Math.max(1, Number(e.target.value) || 14) })
              }
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Theme</span>
            <button
              type="button"
              onClick={() => setForm({ ...form, theme: 'light' })}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                form.theme === 'light'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Sun className="h-3.5 w-3.5" /> Light
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, theme: 'dark' })}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                form.theme === 'dark'
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Moon className="h-3.5 w-3.5" /> Dark
            </button>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Save className="h-4 w-4" />
            {savedToast ? 'Saved!' : 'Save Settings'}
          </button>
        </div>
      </form>

      {/* Data Management */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">Data Management</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          All EquipSafe records are stored locally in your browser so the app stays fast and works
          offline in the field.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={onShowWelcome}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100 dark:border-brand-900/60 dark:bg-brand-950/40 dark:text-brand-300"
          >
            <Sparkles className="h-4 w-4" />
            View Welcome Screen
          </button>
          <button
            type="button"
            onClick={() => downloadJSON(`equipsafe-backup-${todayISO()}.json`, fullState)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-4 w-4" />
            Export JSON Backup
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset all equipment, inspections, and alerts back to demo data?')) {
                onResetDemoData();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/30"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
}

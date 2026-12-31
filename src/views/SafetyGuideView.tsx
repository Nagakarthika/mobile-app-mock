import { useState } from 'react';
import {
  BookOpen,
  Flame,
  HeartPulse,
  Droplets,
  Cross,
  Wind,
  PhoneCall,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  ClipboardCheck,
  ShieldAlert,
} from 'lucide-react';
import type { NavTab } from '../types/equipment';

interface SafetyGuideViewProps {
  onNavigate: (tab: NavTab) => void;
}

interface GuideSection {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  icon: typeof Flame;
  accent: string;
  steps: string[];
  inspectionTip: string;
}

const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: 'fire',
    title: 'Fire Extinguisher — P.A.S.S. Method',
    subtitle: 'Safe operation for Class ABC, CO2, and Class K extinguishers.',
    badge: 'Fire Safety',
    icon: Flame,
    accent: 'bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400',
    steps: [
      'Pull the locking pin to break the tamper seal.',
      'Aim the nozzle or horn low at the base of the fire.',
      'Squeeze the operating lever slowly and steadily.',
      'Sweep from side to side at the base until flames are out.',
    ],
    inspectionTip: 'Always verify the gauge needle is centered in the green zone and clearance is 36 inches.',
  },
  {
    id: 'aed',
    title: 'AED — Defibrillator Response Steps',
    subtitle: 'Rapid cardiac arrest response using automated voice prompts.',
    badge: 'Medical',
    icon: HeartPulse,
    accent: 'bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400',
    steps: [
      'Confirm scene safety, check responsiveness, and call emergency services.',
      'Power on the AED immediately and follow voice/visual prompts.',
      'Expose and dry the chest; apply adult or pediatric pads as shown.',
      'Ensure everyone stands clear during heart rhythm analysis and shock delivery.',
    ],
    inspectionTip: 'Check that the READY indicator is green and both pads and battery are unexpired.',
  },
  {
    id: 'eyewash',
    title: 'Emergency Eyewash Station',
    subtitle: 'ANSI Z358.1 chemical splash decontamination protocol.',
    badge: 'Chemical',
    icon: Droplets,
    accent: 'bg-sky-50 text-sky-600 dark:bg-sky-950/50 dark:text-sky-400',
    steps: [
      'Reach the station within 10 seconds of chemical exposure.',
      'Activate the valve with a single motion to release steady tepid flow.',
      'Hold eyelids open with clean hands and roll eyes gently.',
      'Flush continuously for a minimum of 15 minutes before seeking medical care.',
    ],
    inspectionTip: 'Perform a weekly flush test so dust caps stay clean and water runs clear.',
  },
  {
    id: 'firstaid',
    title: 'First Aid Kit Essentials',
    subtitle: 'Immediate workplace injury care before EMS arrives.',
    badge: 'First Aid',
    icon: Cross,
    accent: 'bg-safe-50 text-safe-600 dark:bg-safe-900/40 dark:text-safe-400',
    steps: [
      'Put on disposable nitrile gloves before treating any wound.',
      'Apply direct pressure with sterile gauze to control bleeding.',
      'Clean minor cuts with antiseptic wipes and cover with adhesive bandages.',
      'Log every supply used so depleted kits are restocked immediately.',
    ],
    inspectionTip: 'Verify sterile solutions, burn gel, and adhesive strips have valid expiration dates.',
  },
  {
    id: 'gas',
    title: 'Gas Detector & Confined Spaces',
    subtitle: 'Safe atmospheric alarm thresholds for 4-gas monitors.',
    badge: 'Atmosphere',
    icon: Wind,
    accent: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400',
    steps: [
      'Oxygen (O2): Safe operating range is 19.5% to 23.5%.',
      'Combustible Gas (LEL): Alarm triggers above 10% Lower Explosive Limit.',
      'Carbon Monoxide (CO): Evacuate area when exceeding 25–35 ppm TWA.',
      'Hydrogen Sulfide (H2S): Immediate alarm at 10 ppm or higher.',
    ],
    inspectionTip: 'Run a fresh-air zero check and calibration bump test before every confined-space entry.',
  },
];

const EMERGENCY_CONTACTS = [
  { label: 'Emergency Dispatch (EMS / Fire / Police)', number: '911', note: 'Immediate life-safety response' },
  { label: 'Site Safety Officer Desk', number: 'Ext. 4100', note: '24/7 incident coordination' },
  { label: 'Facilities & Fire Systems Maintenance', number: 'Ext. 4220', note: 'Extinguisher & alarm service' },
  { label: 'Poison Control Center', number: '1-800-222-1222', note: 'Chemical exposure guidance' },
];

export function SafetyGuideView({ onNavigate }: SafetyGuideViewProps) {
  const [openId, setOpenId] = useState<string>('fire');

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-brand-700 via-brand-600 to-safe-600 p-5 text-white shadow-elevated sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Emergency Safety Guide
              </h1>
              <p className="mt-1 text-xs text-blue-100 sm:text-sm">
                Quick-reference operating procedures, inspection reminders, and emergency contacts.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('inspect')}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-brand-700 shadow-sm transition hover:bg-blue-50"
          >
            <ClipboardCheck className="h-4 w-4 text-safe-600" />
            Run Inspection
          </button>
        </div>
      </div>

      {/* Accordion Guide Cards */}
      <div className="space-y-3">
        {GUIDE_SECTIONS.map((sec) => {
          const Icon = sec.icon;
          const isOpen = openId === sec.id;
          return (
            <div
              key={sec.id}
              className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-soft transition dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                onClick={() => setOpenId(isOpen ? '' : sec.id)}
                className="flex w-full items-center justify-between gap-3 p-4 text-left sm:p-5"
              >
                <div className="flex items-center gap-3.5">
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${sec.accent}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="inline-block rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
                      {sec.badge}
                    </span>
                    <h2 className="mt-1 text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                      {sec.title}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{sec.subtitle}</p>
                  </div>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-5 w-5 shrink-0 text-slate-400" />
                ) : (
                  <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />
                )}
              </button>

              {isOpen && (
                <div className="border-t border-slate-100 px-4 pb-5 pt-4 dark:border-slate-800 sm:px-5">
                  <ol className="space-y-2.5">
                    {sec.steps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-safe-200 bg-safe-50/70 p-3 text-xs text-safe-800 dark:border-safe-900/60 dark:bg-safe-950/30 dark:text-safe-300">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-safe-600" />
                    <span>
                      <strong>Inspection Tip:</strong> {sec.inspectionTip}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Emergency Contacts */}
      <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400">
            <PhoneCall className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Emergency Contacts
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Post near every fire panel, reception desk, and safety station.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {EMERGENCY_CONTACTS.map((c) => (
            <div
              key={c.label}
              className="flex items-center justify-between gap-3 rounded-xl border border-blue-100/80 bg-blue-50/40 p-3.5 dark:border-slate-800 dark:bg-slate-950/40"
            >
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">{c.label}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{c.note}</div>
              </div>
              <span className="shrink-0 rounded-lg bg-white px-2.5 py-1 font-mono text-xs font-bold text-brand-700 ring-1 ring-blue-200 dark:bg-slate-900 dark:text-brand-300 dark:ring-slate-700">
                {c.number}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-amber-50/80 p-3 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          In a life-threatening emergency, always call 911 first and evacuate via the nearest marked exit.
        </div>
      </section>
    </div>
  );
}

import { useState } from 'react';
import {
  BookOpen,
  Flame,
  Cross,
  DoorOpen,
  Radar,
  BellRing,
  Lightbulb,
  HeartPulse,
  Droplets,
  Wind,
  PackageOpen,
  PhoneCall,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  ClipboardCheck,
  ShieldAlert,
  AlertTriangle,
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
  inspectionSteps: string[];
  precautions: string[];
}

const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: 'fire-extinguisher',
    title: 'Fire Extinguisher',
    subtitle: 'Monthly visual check for ABC, CO2, and Class K extinguishers.',
    badge: 'Fire Safety',
    icon: Flame,
    accent: 'bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400',
    inspectionSteps: [
      'Confirm the extinguisher is mounted in its assigned location with 36 inches of clear access.',
      'Check the pressure gauge to verify the needle rests inside the green operating zone.',
      'Inspect the locking pin and plastic tamper seal to ensure both are intact and unbroken.',
      'Look over the cylinder, valve, handle, hose, and nozzle for dents, rust, cracks, or blockages.',
      'Read the inspection tag and verify the annual service date is current, then sign the log.',
    ],
    precautions: [
      'Do not pull the pin or discharge the unit during a routine inspection.',
      'Never inspect or attempt to lift a pressurized cylinder that appears heavily corroded or leaking.',
      'Wear gloves if handling dusty cabinets or older metal brackets with sharp edges.',
    ],
  },
  {
    id: 'first-aid-kit',
    title: 'First Aid Kit',
    subtitle: 'Stock, seal, and expiration check for workplace medical kits.',
    badge: 'First Aid',
    icon: Cross,
    accent: 'bg-safe-50 text-safe-600 dark:bg-safe-900/40 dark:text-safe-400',
    inspectionSteps: [
      'Check that the kit case is clean, dry, clearly marked, and easy to open.',
      'Verify core supplies are stocked: bandages, sterile gauze, adhesive tape, scissors, and tweezers.',
      'Check expiration dates on antiseptic wipes, burn gel, eye wash pods, and sterile dressings.',
      'Confirm disposable nitrile gloves and an emergency contact card are present inside.',
      'Record any low or expired items for immediate restocking.',
    ],
    precautions: [
      'Keep hands clean or wear disposable gloves when checking opened or sterile pouches.',
      'Discard expired ointments or compromised sterile packages safely—do not leave them in service.',
      'Never touch bloodborne waste; report contaminated kits to the Safety Officer immediately.',
    ],
  },
  {
    id: 'emergency-exit',
    title: 'Emergency Exit',
    subtitle: 'Clear egress pathway and panic hardware verification.',
    badge: 'Evacuation',
    icon: DoorOpen,
    accent: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400',
    inspectionSteps: [
      'Walk the corridor leading to the exit and confirm zero clutter, boxes, or carts block the path.',
      'Verify the illuminated EXIT sign is lit, clean, and visible from all approaches.',
      'Press the panic bar or push latch to ensure the door opens freely from inside in one motion.',
      'Allow the door to close on its own to check self-closing hinges and proper latching.',
      'Glance outside the doorway to make sure steps, ramps, and discharge walkways are safe.',
    ],
    precautions: [
      'Do not wedge or prop fire-rated exit doors open during or after your inspection.',
      'Check for slippery surfaces, ice, or uneven ground before stepping outside.',
      'Notify building security before testing any exit door wired to a local security alarm.',
    ],
  },
  {
    id: 'smoke-detector',
    title: 'Smoke Detector',
    subtitle: 'Cleanliness, audible alarm, and lifespan verification.',
    badge: 'Detection',
    icon: Radar,
    accent: 'bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400',
    inspectionSteps: [
      'Visually inspect the detector housing and vents for dust, paint, cobwebs, or physical damage.',
      'Confirm the unit sits securely on its ceiling or wall mounting bracket.',
      'Check the status LED for normal standby blinking (no fault flashes or chirping).',
      'Press and hold the test button briefly to confirm a loud, clear audible alarm.',
      'Verify the manufacture date label to ensure the sensor is within its 10-year lifespan.',
    ],
    precautions: [
      'Use a stable stepladder—never stand on chairs, desks, or wheeled carts to reach ceiling units.',
      'Protect your hearing during close-range alarm horn tests.',
      'Do not use open flames or aerosol spray directly inside the detector vents to test it.',
    ],
  },
  {
    id: 'fire-alarm',
    title: 'Fire Alarm',
    subtitle: 'Manual pull station and control panel readiness inspection.',
    badge: 'Fire Alert',
    icon: BellRing,
    accent: 'bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400',
    inspectionSteps: [
      'Confirm each manual pull station is visible, unobstructed, and clearly labeled.',
      'Check that protective covers, hinges, and break-rods are intact with no signs of tampering.',
      'Inspect the main fire alarm control panel for green AC power and zero yellow trouble lights.',
      'Verify the latest horn/strobe drill or vendor test log is current and posted.',
      'Report any trouble codes, silenced signals, or missing covers right away.',
    ],
    precautions: [
      'Never activate a manual pull station during routine visual checks unless conducting a scheduled drill.',
      'Only trained/authorized personnel should open, silence, or reset the fire alarm panel.',
      'Always inform occupants and the monitoring center in advance before any live alarm test.',
    ],
  },
  {
    id: 'emergency-lights',
    title: 'Emergency Lights',
    subtitle: 'Battery backup and egress lighting fixture check.',
    badge: 'Lighting',
    icon: Lightbulb,
    accent: 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400',
    inspectionSteps: [
      'Inspect fixture housings and lamp lenses for cracks, dust, or loose mounting.',
      'Confirm the green or red AC charging indicator LED is illuminated under normal power.',
      'Press and hold the push-to-test button for 30 seconds to verify bright battery-powered light.',
      'Check that lamp heads are aimed cleanly along stairways, corners, and exit paths.',
      'Verify the annual 90-minute battery discharge test date is recorded and up to date.',
    ],
    precautions: [
      'Avoid looking directly into high-intensity LED heads at close range during testing.',
      'Never touch exposed wiring or open powered fixture enclosures—call a licensed electrician.',
      'Use a sturdy stepstool or ladder if the test button is mounted high on a wall.',
    ],
  },
  {
    id: 'aed',
    title: 'AED (Defibrillator)',
    subtitle: 'Readiness indicator, pads, and battery verification.',
    badge: 'Medical',
    icon: HeartPulse,
    accent: 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400',
    inspectionSteps: [
      'Ensure the AED cabinet is unlocked, clean, unobstructed, and clearly signed.',
      'Confirm the status indicator displays READY (green checkmark) with no chirping.',
      'Check adult and pediatric pad packages to confirm seals are unbroken and unexpired.',
      'Verify the battery pack expiration date is valid and spare supplies are stocked.',
      'Confirm the ready kit contains gloves, razor, shears, towel, and pocket mask.',
    ],
    precautions: [
      'Do not open sealed electrode pad packages during routine inspections.',
      'Do not press the shock button or disarm an active rescue unit during checks.',
      'Remove the AED from service immediately and notify Safety if it shows a fault or low battery.',
    ],
  },
  {
    id: 'eyewash-station',
    title: 'Eyewash Station',
    subtitle: 'Weekly ANSI Z358.1 flush and flow test.',
    badge: 'Chemical',
    icon: Droplets,
    accent: 'bg-sky-50 text-sky-600 dark:bg-sky-950/50 dark:text-sky-400',
    inspectionSteps: [
      'Verify a clear, unobstructed 10-second path from nearby chemical work areas.',
      'Inspect nozzles and dust caps for dirt, mineral buildup, or damage.',
      'Activate the valve and run a flush test to confirm steady, tepid dual-stream water flow.',
      'Check the bowl drain for smooth runoff and make sure the valve closes without leaking.',
      'Reset dust caps properly and date the weekly inspection tag.',
    ],
    precautions: [
      'Wear safety glasses during flush tests to avoid splashes from stagnant line water.',
      'Watch for wet, slippery floors around the station and wipe up any overspray.',
      'Do not block nearby drains or use the eyewash bowl to dump chemicals.',
    ],
  },
  {
    id: 'gas-detector',
    title: 'Gas Detector',
    subtitle: 'Pre-shift zero check, bump test, and alarm check.',
    badge: 'Atmosphere',
    icon: Wind,
    accent: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400',
    inspectionSteps: [
      'Check the screen, housing, clip, and sensor inlets for cracks, dirt, or moisture.',
      'Turn on the unit in known clean fresh air and verify O2 reads 20.9% and LEL/CO/H2S read 0.',
      'Perform a calibration gas bump test to confirm sensors respond accurately within limits.',
      'Verify audible, visual LED, and vibrating alarm modes all trigger properly.',
      'Confirm battery level is at least 80% before issuing the unit for a shift.',
    ],
    precautions: [
      'Perform bump tests in a well-ventilated area using approved calibration gas cylinders.',
      'Never rely on a detector that fails zeroing, bump testing, or shows a sensor fault.',
      'Evacuate the area immediately if any live gas alarm sounds during inspection.',
    ],
  },
  {
    id: 'spill-kit',
    title: 'Spill Kit',
    subtitle: 'Tamper seal, absorbents, and PPE inventory check.',
    badge: 'Containment',
    icon: PackageOpen,
    accent: 'bg-orange-50 text-orange-600 dark:bg-orange-950/50 dark:text-orange-400',
    inspectionSteps: [
      'Inspect the drum or bag exterior, lid, wheels, and tamper seal for damage.',
      'Verify absorbent pads, socks, and pillows are dry and stocked to rated capacity.',
      'Check chemical-resistant PPE: nitrile gloves, splash goggles, and disposable apron.',
      'Confirm heavy-duty hazmat disposal bags and zip ties are included inside.',
      'Ensure the Safety Data Sheet (SDS) and spill response card are legible and attached.',
    ],
    precautions: [
      'Wear appropriate gloves and eye protection if inspecting a kit stored near hazardous chemicals.',
      'Do not inspect or use wet, contaminated, or torn absorbent materials—replace immediately.',
      'Keep the kit closed and resealed after inspection to protect contents from moisture.',
    ],
  },
];

const EMERGENCY_CONTACTS = [
  { label: 'Emergency Dispatch (EMS / Fire / Police)', number: '911', note: 'Immediate life-safety response' },
  { label: 'Site Safety Officer Desk', number: 'Ext. 4100', note: '24/7 incident coordination' },
  { label: 'Facilities & Fire Systems Maintenance', number: 'Ext. 4220', note: 'Extinguisher & alarm service' },
  { label: 'Poison Control Center', number: '1-800-222-1222', note: 'Chemical exposure guidance' },
];

export function SafetyGuideView({ onNavigate }: SafetyGuideViewProps) {
  const [openId, setOpenId] = useState<string>('fire-extinguisher');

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
                Inspection Instructions &amp; Safety Guide
              </h1>
              <p className="mt-1 text-xs text-blue-100 sm:text-sm">
                Simple step-by-step inspection procedures and essential safety precautions for every equipment category.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('inspect')}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-brand-700 shadow-sm transition hover:bg-blue-50"
          >
            <ClipboardCheck className="h-4 w-4 text-safe-600" />
            Start Inspection
          </button>
        </div>
      </div>

      {/* Category Accordion Cards */}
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
                <div className="space-y-4 border-t border-slate-100 px-4 pb-5 pt-4 dark:border-slate-800 sm:px-5">
                  {/* Step-by-Step Inspection Instructions */}
                  <div>
                    <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300">
                      <CheckCircle2 className="h-4 w-4 text-safe-600" />
                      Step-by-Step Inspection Instructions
                    </h3>
                    <ol className="space-y-2.5">
                      {sec.inspectionSteps.map((step, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                        >
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">
                            {idx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Safety Precautions */}
                  <div className="rounded-xl border border-amber-200 bg-amber-50/75 p-4 dark:border-amber-900/60 dark:bg-amber-950/30">
                    <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                      Safety Precautions
                    </h3>
                    <ul className="space-y-1.5">
                      {sec.precautions.map((p, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs leading-relaxed text-amber-900 dark:text-amber-100"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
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

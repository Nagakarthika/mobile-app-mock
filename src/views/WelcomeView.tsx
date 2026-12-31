import {
  ShieldCheck,
  ArrowRight,
  ClipboardCheck,
  BellRing,
  FileCheck2,
  CheckCircle2,
} from 'lucide-react';

interface WelcomeViewProps {
  onGetStarted: () => void;
}

function EmergencyEquipmentIllustration() {
  return (
    <div className="relative mx-auto flex w-full max-w-[340px] items-center justify-center sm:max-w-[400px]">
      {/* Soft ambient glow */}
      <div className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-brand-200/70 via-white to-safe-200/70 blur-2xl dark:from-brand-900/40 dark:via-slate-900 dark:to-safe-900/40" />

      <svg
        viewBox="0 0 400 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative h-auto w-full drop-shadow-sm"
        role="img"
        aria-label="Illustration of emergency safety equipment including fire extinguisher, AED, first aid kit, and compliance shield"
      >
        <defs>
          <linearGradient id="bgCard" x1="20" y1="20" x2="380" y2="300" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#eff6ff" />
            <stop offset="55%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#f0fdf4" />
          </linearGradient>
          <linearGradient id="shieldBlueGreen" x1="150" y1="45" x2="255" y2="175" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#16a34a" />
          </linearGradient>
          <linearGradient id="extRed" x1="65" y1="120" x2="120" y2="255" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
        </defs>

        {/* Rounded backdrop card */}
        <rect
          x="16"
          y="16"
          width="368"
          height="288"
          rx="32"
          fill="url(#bgCard)"
          stroke="#dbeafe"
          strokeWidth="2"
        />

        {/* Subtle decorative grid dots */}
        <g fill="#bfdbfe" opacity="0.7">
          <circle cx="52" cy="52" r="3" />
          <circle cx="72" cy="52" r="3" />
          <circle cx="52" cy="72" r="3" />
          <circle cx="348" cy="52" r="3" />
          <circle cx="328" cy="52" r="3" />
          <circle cx="348" cy="72" r="3" />
        </g>

        {/* Ground shadow ellipse */}
        <ellipse cx="200" cy="266" rx="135" ry="14" fill="#dbeafe" opacity="0.65" />

        {/* LEFT: Fire Extinguisher */}
        <g>
          {/* Valve / neck */}
          <rect x="86" y="108" width="18" height="16" rx="3" fill="#334155" />
          {/* Handle levers */}
          <path d="M84 112 L68 102" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" />
          <path d="M104 110 L118 103" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          {/* Hose */}
          <path
            d="M84 120 C56 125 56 175 62 205"
            stroke="#1e293b"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          <rect x="56" y="198" width="12" height="18" rx="3" fill="#334155" />
          {/* Pressure gauge */}
          <circle cx="110" cy="122" r="9" fill="white" stroke="#334155" strokeWidth="2.5" />
          <path d="M106 124 A6 6 0 0 1 114 124" stroke="#16a34a" strokeWidth="2.5" fill="none" />
          <line x1="110" y1="122" x2="110" y2="116" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
          {/* Cylinder body */}
          <rect x="68" y="128" width="54" height="130" rx="22" fill="url(#extRed)" />
          {/* Highlight stripe */}
          <rect x="78" y="146" width="8" height="90" rx="4" fill="white" opacity="0.22" />
          {/* Label */}
          <rect x="76" y="168" width="38" height="44" rx="6" fill="white" opacity="0.95" />
          <rect x="82" y="176" width="26" height="5" rx="2.5" fill="#2563eb" />
          <rect x="82" y="186" width="20" height="4" rx="2" fill="#94a3b8" />
          <rect x="82" y="194" width="24" height="4" rx="2" fill="#94a3b8" />
          <circle cx="95" cy="205" r="4" fill="#16a34a" />
        </g>

        {/* CENTER: Hero EquipSafe Shield + Inspection Clipboard */}
        <g>
          {/* Floating white card behind shield */}
          <rect
            x="146"
            y="62"
            width="108"
            height="136"
            rx="22"
            fill="white"
            stroke="#bfdbfe"
            strokeWidth="2"
          />
          {/* Gradient shield */}
          <path
            d="M200 78 L162 94 V127 C162 153 178 176 200 184 C222 176 238 153 238 127 V94 L200 78 Z"
            fill="url(#shieldBlueGreen)"
          />
          {/* Inner shield checkmark */}
          <path
            d="M184 131 L195 142 L218 118"
            stroke="white"
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Small checklist bars below shield */}
          <rect x="160" y="212" width="80" height="48" rx="12" fill="white" stroke="#dbeafe" strokeWidth="2" />
          <circle cx="174" cy="228" r="5" fill="#16a34a" />
          <rect x="184" y="225" width="44" height="6" rx="3" fill="#2563eb" opacity="0.85" />
          <circle cx="174" cy="245" r="5" fill="#16a34a" />
          <rect x="184" y="242" width="36" height="6" rx="3" fill="#94a3b8" opacity="0.65" />
        </g>

        {/* RIGHT TOP: AED Unit */}
        <g>
          <rect x="272" y="90" width="76" height="72" rx="16" fill="#2563eb" />
          <rect x="280" y="98" width="60" height="56" rx="11" fill="white" />
          {/* Heart with lightning */}
          <path
            d="M310 142 C310 142 292 131 292 119 C292 113 296 109 301.5 109 C305 109 308.2 111 310 114 C311.8 111 315 109 318.5 109 C324 109 328 113 328 119 C328 131 310 142 310 142 Z"
            fill="#16a34a"
            opacity="0.18"
            stroke="#16a34a"
            strokeWidth="2.5"
          />
          <path
            d="M311 116 L305 126 H311 L309 135 L316 124 H310 L311 116 Z"
            fill="#16a34a"
          />
          {/* Ready green LED dot */}
          <circle cx="332" cy="106" r="4" fill="#22c55e" />
        </g>

        {/* RIGHT BOTTOM: First Aid Kit */}
        <g>
          {/* Handle */}
          <path
            d="M294 196 V188 C294 184 297 181 301 181 H319 C323 181 326 184 326 188 V196"
            stroke="#16a34a"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          {/* Case */}
          <rect x="268" y="194" width="84" height="62" rx="14" fill="white" stroke="#16a34a" strokeWidth="3" />
          {/* Green cross */}
          <rect x="304" y="208" width="12" height="34" rx="3" fill="#16a34a" />
          <rect x="293" y="219" width="34" height="12" rx="3" fill="#16a34a" />
        </g>

        {/* Floating status badge top-left */}
        <g>
          <rect x="38" y="42" width="90" height="30" rx="15" fill="white" stroke="#bbf7d0" strokeWidth="2" />
          <circle cx="55" cy="57" r="6" fill="#22c55e" />
          <rect x="66" y="54" width="48" height="6" rx="3" fill="#15803d" opacity="0.85" />
        </g>

        {/* Floating compliance badge top-right */}
        <g>
          <rect x="272" y="42" width="88" height="30" rx="15" fill="white" stroke="#bfdbfe" strokeWidth="2" />
          <rect x="284" y="53" width="10" height="8" rx="2" fill="#2563eb" />
          <rect x="299" y="54" width="48" height="6" rx="3" fill="#1d4ed8" opacity="0.85" />
        </g>
      </svg>
    </div>
  );
}

export function WelcomeView({ onGetStarted }: WelcomeViewProps) {
  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-gradient-to-br from-brand-50 via-white to-safe-50 px-5 py-7 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 sm:px-8 sm:py-10">
      {/* Subtle decorative corner blurs */}
      <div className="pointer-events-none fixed -left-24 -top-24 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-900/20" />
      <div className="pointer-events-none fixed -bottom-24 -right-24 h-72 w-72 rounded-full bg-safe-200/40 blur-3xl dark:bg-safe-900/20" />

      {/* Top Logo Header */}
      <header className="relative mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-safe-600 text-white shadow-md">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Equip<span className="text-safe-600 dark:text-safe-400">Safe</span>
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Safety Equipment Management
            </div>
          </div>
        </div>
        <button
          onClick={onGetStarted}
          className="rounded-xl px-3.5 py-2 text-xs font-semibold text-brand-700 transition hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-slate-800 sm:text-sm"
        >
          Skip to App
        </button>
      </header>

      {/* Main Hero Content */}
      <main className="relative mx-auto my-8 grid w-full max-w-5xl items-center gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Left: Copy & CTA */}
        <div className="order-2 flex flex-col items-center text-center lg:order-1 lg:items-start lg:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-safe-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-safe-700 shadow-xs dark:border-safe-800/70 dark:bg-slate-900 dark:text-safe-300">
            <CheckCircle2 className="h-4 w-4 text-safe-600" />
            Ready for Every Emergency
          </div>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl lg:leading-[1.12]">
            Inspect Smarter.{' '}
            <span className="bg-gradient-to-r from-brand-600 to-safe-600 bg-clip-text text-transparent">
              Stay Safely Ready.
            </span>
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            Track fire extinguishers, AEDs, first aid kits, eyewash stations, and more—complete
            with guided checklists, instant overdue alerts, and audit-ready reports built for
            mobile teams.
          </p>

          {/* Feature Highlights */}
          <div className="mt-6 flex flex-wrap justify-center gap-2.5 lg:justify-start">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-soft ring-1 ring-blue-100 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-800">
              <ClipboardCheck className="h-4 w-4 text-brand-600" />
              Guided Checklists
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-soft ring-1 ring-blue-100 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-800">
              <BellRing className="h-4 w-4 text-safe-600" />
              Instant Alerts
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-soft ring-1 ring-blue-100 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-800">
              <FileCheck2 className="h-4 w-4 text-brand-600" />
              CSV Reports
            </span>
          </div>

          {/* Primary CTA */}
          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <button
              onClick={onGetStarted}
              className="group inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-brand-600 to-safe-600 px-8 py-4 text-base font-bold text-white shadow-elevated transition hover:from-brand-700 hover:to-safe-700 active:scale-[0.98] sm:w-auto"
            >
              Get Started
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        {/* Right: Emergency Equipment Illustration */}
        <div className="order-1 lg:order-2">
          <EmergencyEquipmentIllustration />
        </div>
      </main>

      {/* Footer note */}
      <footer className="relative mx-auto w-full max-w-5xl text-center text-xs font-medium text-slate-500 dark:text-slate-400">
        EquipSafe — Emergency Equipment Inspection Management • Works seamlessly on mobile & desktop
      </footer>
    </div>
  );
}

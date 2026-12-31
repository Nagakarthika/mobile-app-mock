# EquipSafe — Emergency Equipment Inspection Management

A modern, mobile-friendly **Emergency Equipment Inspection Management** web application built with **React 18**, **TypeScript**, **Vite**, **Tailwind CSS**, **Lucide Icons**, and **Recharts**.

Designed for safety officers, facility managers, and field inspectors to track, inspect, and maintain compliance for critical emergency equipment from phones, tablets, or desktops.

---

## Features

| Module | Description |
| --- | --- |
| **Dashboard** | Live compliance score ring, KPI cards (Total Assets, Compliant, Due Soon, Overdue), compliance breakdown chart by equipment category, priority due queue, and recent inspection activity. |
| **Equipment Registry** | Full CRUD for **Fire Extinguishers**, **AEDs**, **First Aid Kits**, **Eyewash Stations**, **Emergency Lighting**, **Gas Detectors**, **Spill Kits**, and **Smoke/CO Alarms**. Filter by status, category, or search by asset tag/location/serial number. Includes slide-over asset detail drawer with QR/Tag badge preview and inspection history. |
| **Quick Inspection Runner** | Mobile-first inspection workflow with asset tag quick-lookup, category-specific checklists (`Pass` / `Fail` / `N/A`), inspector notes, auto-calculated inspection outcome, automatic next-due-date updates, and automatic corrective action ticket creation on any failed check. |
| **Alerts & Issues** | Real-time overdue alerts and corrective action tracking (`Open` → `In Progress` → `Resolved`) with priority tags (`Critical`, `High`, `Medium`, `Low`), technician assignment, and resolution notes. |
| **Schedule & Reports** | Urgency-grouped inspection timeline (`Overdue`, `Due Soon`, `Upcoming`), filterable inspection log archive, printable report layout, and **one-click CSV export** for equipment and inspection history. |
| **Settings & Persistence** | Inspector profile, site configuration, Light/Dark theme toggle, JSON data backup export, and Reset Demo Data control. All changes persist automatically in `localStorage`. |

---

## Mobile-First Design

- **Bottom navigation bar** on phones and tablets for fast thumb-friendly access (`Home`, `Equipment`, `Inspect`, `Alerts`, `Reports`).
- **Collapsible sidebar** on desktop viewports.
- **PWA-ready** with web app manifest and SVG app icon.
- **Dark mode** support for low-light field inspections.

---

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

Open `http://localhost:5173` in your browser.

### Production Build

```bash
npm run build
npm run preview
```

---

## Project Structure

```text
equipsafe/
├── public/
│   ├── favicon.svg
│   └── manifest.json
├── src/
│   ├── components/
│   │   ├── layout/          # Mobile header, bottom nav, desktop sidebar
│   │   ├── ui/              # Status badges, empty state, modal, drawer
│   │   ├── AddEquipmentModal.tsx
│   │   └── EquipmentDetailDrawer.tsx
│   ├── data/
│   │   └── seedData.ts      # Realistic sample equipment, checklists & history
│   ├── types/
│   │   └── equipment.ts     # TypeScript domain models
│   ├── utils/
│   │   └── helpers.ts       # Date math, compliance stats, CSV/JSON export
│   ├── views/
│   │   ├── DashboardView.tsx
│   │   ├── EquipmentView.tsx
│   │   ├── InspectView.tsx
│   │   ├── AlertsView.tsx
│   │   ├── ReportsView.tsx
│   │   └── SettingsView.tsx
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## Tech Stack

- **React 18** + **TypeScript**
- **Vite 6** (with vendor chunk splitting)
- **Tailwind CSS 3** (Light & Dark mode)
- **Recharts** (Compliance & inspection visualizations)
- **Lucide React** (Crisp UI iconography)
- **Browser `localStorage`** (Instant offline-friendly persistence)

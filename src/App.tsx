import { useState, useEffect, useCallback } from 'react';
import type {
  AppSettings,
  AppState,
  Equipment,
  FollowUpTask,
  InspectionRecord,
  IssueStatus,
  IssueTicket,
  NavTab,
} from './types/equipment';
import {
  INITIAL_EQUIPMENT,
  INITIAL_INSPECTIONS,
  INITIAL_ISSUES,
  INITIAL_SETTINGS,
  deriveStatus,
} from './data/seedData';
import {
  addDays,
  computeComplianceRate,
  generateId,
  getFindingPriority,
  todayISO,
} from './utils/helpers';
import { Sidebar } from './components/layout/Sidebar';
import { MobileHeader } from './components/layout/MobileHeader';
import { BottomNav } from './components/layout/BottomNav';
import { AddEquipmentModal } from './components/AddEquipmentModal';
import { EquipmentSearchBar } from './components/EquipmentSearchBar';
import { DashboardView } from './views/DashboardView';
import { EquipmentView } from './views/EquipmentView';
import { EquipmentDetailPage } from './views/EquipmentDetailPage';
import { InspectView } from './views/InspectView';
import { AlertsView } from './views/AlertsView';
import { ReportsView } from './views/ReportsView';
import { SettingsView } from './views/SettingsView';
import { SafetyGuideView } from './views/SafetyGuideView';
import { WelcomeView } from './views/WelcomeView';

const STORAGE_KEY = 'equipsafe_state_v1';
const WELCOME_KEY = 'equipsafe_seen_welcome_v1';

const INITIAL_FOLLOW_UP_TASKS: FollowUpTask[] = [
  {
    id: 'ft-101',
    equipmentId: 'eq-111',
    equipmentTag: 'FE-310',
    equipmentName: 'Class K Kitchen Fire Extinguisher',
    location: 'Cafeteria Kitchen — Hood Line',
    title: 'Fix: Pin & tamper seal intact',
    description: 'Replace broken tamper seal and reseat locking pin via certified vendor.',
    priority: 'High',
    completed: false,
    createdAt: todayISO(),
    sourceInspectionId: 'ins-502',
  },
  {
    id: 'ft-102',
    equipmentId: 'eq-102',
    equipmentTag: 'FE-204',
    equipmentName: 'CO2 Fire Extinguisher (15 lb)',
    location: 'Building B • Server Room B',
    title: 'Complete overdue monthly inspection',
    description: 'Verify gauge pressure, seal, and clear access around server rack cabinet.',
    priority: 'High',
    completed: false,
    createdAt: todayISO(),
  },
];

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && Array.isArray(parsed.equipment) && parsed.settings) {
        return {
          ...parsed,
          followUpTasks: Array.isArray(parsed.followUpTasks)
            ? parsed.followUpTasks
            : INITIAL_FOLLOW_UP_TASKS,
        };
      }
    }
  } catch {
    // Ignore corrupted storage and fall back to seed data
  }
  return {
    equipment: INITIAL_EQUIPMENT,
    inspections: INITIAL_INSPECTIONS,
    issues: INITIAL_ISSUES,
    followUpTasks: INITIAL_FOLLOW_UP_TASKS,
    settings: INITIAL_SETTINGS,
  };
}

export function App() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [showWelcome, setShowWelcome] = useState<boolean>(() => {
    try {
      return localStorage.getItem(WELCOME_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [returnTab, setReturnTab] = useState<NavTab>('equipment');
  const [inspectAssetId, setInspectAssetId] = useState<string | null>(null);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota exceeded or disabled
    }
  }, [state]);

  // Apply light/dark theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  };

  const handleSaveEquipment = (saved: Equipment) => {
    setState((prev) => {
      const exists = prev.equipment.some((e) => e.id === saved.id);
      const equipment = exists
        ? prev.equipment.map((e) => (e.id === saved.id ? saved : e))
        : [saved, ...prev.equipment];
      return { ...prev, equipment };
    });
    setEditingEquipment(null);
  };

  const handleDeleteEquipment = (equipmentId: string) => {
    setState((prev) => ({
      ...prev,
      equipment: prev.equipment.filter((e) => e.id !== equipmentId),
    }));
  };

  const handleInspectAsset = (equipmentId: string) => {
    setSelectedEquipment(null);
    setInspectAssetId(equipmentId);
    setActiveTab('inspect');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearInitialAsset = useCallback(() => {
    setInspectAssetId(null);
  }, []);

  const handleCompleteInspection = (record: InspectionRecord, markOutOfService: boolean) => {
    setState((prev) => {
      const target = prev.equipment.find((e) => e.id === record.equipmentId);
      const nextDue = target
        ? addDays(record.date, target.inspectionIntervalDays)
        : addDays(record.date, 30);

      const updatedEquipment = prev.equipment.map((eq) => {
        if (eq.id !== record.equipmentId) return eq;
        const nextStatus = markOutOfService
          ? 'Out of Service'
          : deriveStatus(nextDue, 'Compliant', prev.settings.dueSoonWindowDays);
        return {
          ...eq,
          lastInspectionDate: record.date,
          nextInspectionDate: nextDue,
          status: nextStatus,
        };
      });

      let newIssues: IssueTicket[] = prev.issues;
      let newTasks: FollowUpTask[] = prev.followUpTasks ?? [];

      if (record.failedCount > 0) {
        const failedItems = record.items.filter((i) => i.result === 'fail');
        const failedLabels = failedItems.map((i) => i.label).join(', ');
        const findingPriority = getFindingPriority(record.failedCount);

        const ticket: IssueTicket = {
          id: generateId('iss'),
          equipmentId: record.equipmentId,
          equipmentTag: record.equipmentTag,
          equipmentName: record.equipmentName,
          category: record.category,
          location: record.location,
          title: `Failed inspection (${record.failedCount} item${record.failedCount > 1 ? 's' : ''})`,
          description: `Failed checklist item(s): ${failedLabels}.${
            record.notes ? ` Notes: ${record.notes}` : ''
          }`,
          priority: findingPriority,
          status: 'Open',
          assignedTo: prev.settings.inspectorName,
          createdAt: todayISO(),
          sourceInspectionId: record.id,
        };
        newIssues = [ticket, ...prev.issues];

        const generatedTasks: FollowUpTask[] = failedItems.map((item) => ({
          id: generateId('ft'),
          equipmentId: record.equipmentId,
          equipmentTag: record.equipmentTag,
          equipmentName: record.equipmentName,
          location: record.location,
          title: `Fix: ${item.label}`,
          description: item.note || 'Address missing inspection requirement and verify compliance.',
          priority: findingPriority,
          completed: false,
          createdAt: todayISO(),
          sourceInspectionId: record.id,
        }));
        newTasks = [...generatedTasks, ...newTasks];
      }

      return {
        ...prev,
        equipment: updatedEquipment,
        inspections: [record, ...prev.inspections],
        issues: newIssues,
        followUpTasks: newTasks,
      };
    });
  };

  const handleToggleFollowUpTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      followUpTasks: (prev.followUpTasks ?? []).map((t) =>
        t.id === taskId
          ? {
              ...t,
              completed: !t.completed,
              completedAt: !t.completed ? todayISO() : undefined,
            }
          : t
      ),
    }));
  };

  const handleUpdateIssueStatus = (
    issueId: string,
    nextStatus: IssueStatus,
    resolutionNotes?: string
  ) => {
    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((iss) =>
        iss.id === issueId
          ? {
              ...iss,
              status: nextStatus,
              resolvedAt: nextStatus === 'Resolved' ? todayISO() : undefined,
              resolutionNotes:
                nextStatus === 'Resolved'
                  ? resolutionNotes ?? iss.resolutionNotes
                  : iss.resolutionNotes,
            }
          : iss
      ),
    }));
  };

  const handleSaveSettings = (nextSettings: AppSettings) => {
    setState((prev) => ({
      ...prev,
      settings: nextSettings,
      equipment: prev.equipment.map((eq) => ({
        ...eq,
        status: deriveStatus(eq.nextInspectionDate, eq.status, nextSettings.dueSoonWindowDays),
      })),
    }));
  };

  const handleResetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      equipment: INITIAL_EQUIPMENT,
      inspections: INITIAL_INSPECTIONS,
      issues: INITIAL_ISSUES,
      followUpTasks: INITIAL_FOLLOW_UP_TASKS,
      settings: INITIAL_SETTINGS,
    });
    setActiveTab('dashboard');
  };

  const handleViewAsset = useCallback(
    (equipment: Equipment) => {
      if (activeTab === 'dashboard' || activeTab === 'equipment' || activeTab === 'reports') {
        setReturnTab(activeTab);
      }
      setSelectedEquipment(equipment);
      setShowWelcome(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeTab]
  );

  const navigateTo = useCallback((tab: NavTab) => {
    setSelectedEquipment(null);
    if (tab === 'home') {
      setShowWelcome(true);
      setActiveTab('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setShowWelcome(false);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleGetStarted = () => {
    try {
      localStorage.setItem(WELCOME_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    navigateTo('dashboard');
  };

  const handleShowWelcome = () => {
    navigateTo('home');
  };

  const complianceRate = computeComplianceRate(state.equipment);
  const openIssueCount = state.issues.filter((i) => i.status !== 'Resolved').length;
  const overdueCount = state.equipment.filter((e) => e.status === 'Overdue').length;

  if (showWelcome) {
    return <WelcomeView onGetStarted={handleGetStarted} />;
  }

  const activeSelectedEquipment = selectedEquipment
    ? state.equipment.find((e) => e.id === selectedEquipment.id) ?? null
    : null;

  return (
    <div className="min-h-screen bg-[#f4f8fc] text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        activeTab={activeSelectedEquipment ? 'equipment' : activeTab}
        onSelect={navigateTo}
        openIssueCount={openIssueCount}
        overdueCount={overdueCount}
        complianceRate={complianceRate}
        facilityName={state.settings.facilityName}
        inspectorName={state.settings.inspectorName}
        inspectorRole={state.settings.inspectorRole}
        theme={state.settings.theme}
        onToggleTheme={toggleTheme}
        onQuickAdd={() => {
          setEditingEquipment(null);
          setIsAddModalOpen(true);
        }}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <MobileHeader
          title="EquipSafe"
          subtitle={state.settings.facilityName}
          theme={state.settings.theme}
          onToggleTheme={toggleTheme}
          onSelect={navigateTo}
        />

        {/* Global Quick Equipment Search Bar */}
        <div className="no-print mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 lg:px-8 lg:pt-6">
          <EquipmentSearchBar
            equipment={state.equipment}
            onSelectEquipment={handleViewAsset}
          />
        </div>

        <main
          key={activeSelectedEquipment ? `detail-${activeSelectedEquipment.id}` : activeTab}
          className="page-transition mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-4 sm:px-6 lg:px-8 lg:pb-10 lg:pt-5"
        >
          {activeSelectedEquipment ? (
            <EquipmentDetailPage
              equipment={activeSelectedEquipment}
              history={state.inspections}
              onBack={() => {
                setSelectedEquipment(null);
                setActiveTab(returnTab);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onInspect={handleInspectAsset}
              onEdit={(eq) => {
                setEditingEquipment(eq);
                setIsAddModalOpen(true);
              }}
              onDelete={(id) => {
                handleDeleteEquipment(id);
                setSelectedEquipment(null);
              }}
            />
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  equipment={state.equipment}
                  inspections={state.inspections}
                  issues={state.issues}
                  onNavigate={navigateTo}
                  onInspectAsset={handleInspectAsset}
                  onViewAsset={handleViewAsset}
                  onQuickAdd={() => {
                    setEditingEquipment(null);
                    setIsAddModalOpen(true);
                  }}
                />
              )}

              {activeTab === 'equipment' && (
                <EquipmentView
                  equipment={state.equipment}
                  onQuickAdd={() => {
                    setEditingEquipment(null);
                    setIsAddModalOpen(true);
                  }}
                  onViewAsset={handleViewAsset}
                  onInspectAsset={handleInspectAsset}
                />
              )}

              {activeTab === 'inspect' && (
                <InspectView
                  equipment={state.equipment}
                  followUpTasks={state.followUpTasks ?? []}
                  onToggleFollowUpTask={handleToggleFollowUpTask}
                  initialAssetId={inspectAssetId}
                  defaultInspectorName={state.settings.inspectorName}
                  onCompleteInspection={handleCompleteInspection}
                  onClearInitialAsset={handleClearInitialAsset}
                  onNavigate={navigateTo}
                  onViewAsset={handleViewAsset}
                />
              )}

              {activeTab === 'guide' && <SafetyGuideView onNavigate={navigateTo} />}

              {activeTab === 'alerts' && (
                <AlertsView
                  issues={state.issues}
                  equipment={state.equipment}
                  followUpTasks={state.followUpTasks ?? []}
                  onToggleFollowUpTask={handleToggleFollowUpTask}
                  onUpdateIssueStatus={handleUpdateIssueStatus}
                  onInspectAsset={handleInspectAsset}
                />
              )}

              {activeTab === 'reports' && (
                <ReportsView
                  equipment={state.equipment}
                  inspections={state.inspections}
                  onInspectAsset={handleInspectAsset}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsView
                  settings={state.settings}
                  fullState={state}
                  onSaveSettings={handleSaveSettings}
                  onResetDemoData={handleResetDemoData}
                  onShowWelcome={handleShowWelcome}
                />
              )}
            </>
          )}
        </main>
      </div>

      <BottomNav
        activeTab={activeSelectedEquipment ? 'equipment' : activeTab}
        onSelect={navigateTo}
        openIssueCount={openIssueCount}
      />

      <AddEquipmentModal
        open={isAddModalOpen}
        editingEquipment={editingEquipment}
        dueSoonWindowDays={state.settings.dueSoonWindowDays}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingEquipment(null);
        }}
        onSave={handleSaveEquipment}
      />
    </div>
  );
}

export default App;

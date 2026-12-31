export type EquipmentCategory =
  | 'Fire Extinguisher'
  | 'First Aid Kit'
  | 'Emergency Exit'
  | 'Smoke Detector'
  | 'Fire Alarm'
  | 'Emergency Lights'
  | 'AED'
  | 'Eyewash Station'
  | 'Gas Detector'
  | 'Spill Kit'
  | 'Emergency Lighting'
  | 'Smoke / CO Alarm';

export type EquipmentStatus =
  | 'Compliant'
  | 'Due Soon'
  | 'Overdue'
  | 'Out of Service';

export type CheckResult = 'pass' | 'fail' | 'na';

export type InspectionOutcome = 'Pass' | 'Pass with Notes' | 'Fail';

export type IssuePriority = 'Critical' | 'High' | 'Medium' | 'Low';

export type IssueStatus = 'Open' | 'In Progress' | 'Resolved';

export type NavTab =
  | 'home'
  | 'dashboard'
  | 'equipment'
  | 'inspect'
  | 'guide'
  | 'alerts'
  | 'reports'
  | 'settings';

export interface ChecklistTemplateItem {
  id: string;
  label: string;
  guidance: string;
}

export interface Equipment {
  id: string;
  tag: string;
  name: string;
  category: EquipmentCategory;
  location: string;
  building: string;
  floor: string;
  serialNumber: string;
  manufacturer: string;
  model: string;
  installDate: string; // YYYY-MM-DD
  expiryDate?: string; // YYYY-MM-DD
  lastInspectionDate: string; // YYYY-MM-DD
  nextInspectionDate: string; // YYYY-MM-DD
  inspectionIntervalDays: number;
  status: EquipmentStatus;
  description?: string;
  notes?: string;
}

export interface InspectionItemRecord {
  itemId: string;
  label: string;
  result: CheckResult;
  note?: string;
}

export interface InspectionRecord {
  id: string;
  equipmentId: string;
  equipmentTag: string;
  equipmentName: string;
  category: EquipmentCategory;
  location: string;
  inspectorName: string;
  date: string; // ISO date string YYYY-MM-DD
  timestamp: string; // ISO timestamp
  outcome: InspectionOutcome;
  items: InspectionItemRecord[];
  notes: string;
  observations?: string;
  comments?: string;
  maintenanceNotes?: string;
  failedCount: number;
}

export interface IssueTicket {
  id: string;
  equipmentId: string;
  equipmentTag: string;
  equipmentName: string;
  category: EquipmentCategory;
  location: string;
  title: string;
  description: string;
  priority: IssuePriority;
  status: IssueStatus;
  assignedTo: string;
  createdAt: string; // YYYY-MM-DD
  resolvedAt?: string; // YYYY-MM-DD
  resolutionNotes?: string;
  sourceInspectionId?: string;
}

export interface AppSettings {
  facilityName: string;
  inspectorName: string;
  inspectorRole: string;
  inspectorEmail: string;
  dueSoonWindowDays: number;
  theme: 'light' | 'dark';
}

export interface FollowUpTask {
  id: string;
  equipmentId: string;
  equipmentTag: string;
  equipmentName: string;
  location: string;
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  completed: boolean;
  createdAt: string; // YYYY-MM-DD
  completedAt?: string; // YYYY-MM-DD
  sourceInspectionId?: string;
}

export interface AppState {
  equipment: Equipment[];
  inspections: InspectionRecord[];
  issues: IssueTicket[];
  followUpTasks?: FollowUpTask[];
  settings: AppSettings;
}

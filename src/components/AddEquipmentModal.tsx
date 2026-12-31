import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Equipment, EquipmentCategory, EquipmentStatus } from '../types/equipment';
import { EQUIPMENT_CATEGORIES } from '../data/seedData';
import { addDays, generateId, todayISO } from '../utils/helpers';

interface AddEquipmentModalProps {
  open: boolean;
  editingEquipment?: Equipment | null;
  dueSoonWindowDays: number;
  onClose: () => void;
  onSave: (equipment: Equipment) => void;
}

export function AddEquipmentModal({
  open,
  editingEquipment,
  onClose,
  onSave,
}: AddEquipmentModalProps) {
  const [tag, setTag] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<EquipmentCategory>('Fire Extinguisher');
  const [building, setBuilding] = useState('Building A');
  const [floor, setFloor] = useState('Level 1');
  const [location, setLocation] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [model, setModel] = useState('');
  const [intervalDays, setIntervalDays] = useState(30);
  const [status, setStatus] = useState<EquipmentStatus>('Compliant');
  const [nextInspectionDate, setNextInspectionDate] = useState(addDays(todayISO(), 30));
  const [expiryDate, setExpiryDate] = useState('');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingEquipment) {
      setTag(editingEquipment.tag);
      setName(editingEquipment.name);
      setCategory(editingEquipment.category);
      setBuilding(editingEquipment.building);
      setFloor(editingEquipment.floor);
      setLocation(editingEquipment.location);
      setSerialNumber(editingEquipment.serialNumber);
      setManufacturer(editingEquipment.manufacturer);
      setModel(editingEquipment.model);
      setIntervalDays(editingEquipment.inspectionIntervalDays);
      setStatus(editingEquipment.status);
      setNextInspectionDate(editingEquipment.nextInspectionDate);
      setExpiryDate(editingEquipment.expiryDate ?? '');
      setDescription(editingEquipment.description ?? '');
      setNotes(editingEquipment.notes ?? '');
    } else {
      const prefix = 'EQ';
      setTag(`${prefix}-${Math.floor(100 + Math.random() * 899)}`);
      setName('');
      setCategory('Fire Extinguisher');
      setBuilding('Building A');
      setFloor('Level 1');
      setLocation('');
      setSerialNumber('');
      setManufacturer('');
      setModel('');
      setIntervalDays(30);
      setStatus('Compliant');
      setNextInspectionDate(addDays(todayISO(), 30));
      setExpiryDate('');
      setDescription('');
      setNotes('');
    }
  }, [open, editingEquipment]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tag.trim() || !name.trim() || !location.trim()) return;
    onSave({
      id: editingEquipment?.id ?? generateId('eq'),
      tag: tag.trim().toUpperCase(),
      name: name.trim(),
      category,
      building: building.trim() || 'Main Site',
      floor: floor.trim() || 'Level 1',
      location: location.trim(),
      serialNumber: serialNumber.trim() || 'N/A',
      manufacturer: manufacturer.trim() || 'Standard',
      model: model.trim() || '—',
      installDate: editingEquipment?.installDate ?? todayISO(),
      lastInspectionDate: editingEquipment?.lastInspectionDate ?? todayISO(),
      nextInspectionDate,
      inspectionIntervalDays: Math.max(1, Number(intervalDays) || 30),
      expiryDate: expiryDate || undefined,
      status: status === 'Out of Service' ? 'Out of Service' : status,
      description: description.trim() || undefined,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl dark:bg-slate-900 sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {editingEquipment ? 'Edit Equipment' : 'Add Emergency Equipment'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Register asset details and inspection schedule.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Equipment ID / Asset Tag *
              </label>
              <input
                required
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="e.g. FE-402"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm uppercase focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EquipmentCategory)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
              >
                {EQUIPMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Equipment Name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. ABC Fire Extinguisher (10 lb)"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Building
              </label>
              <input
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Floor / Zone
              </label>
              <input
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Description {!editingEquipment ? '*' : ''}
            </label>
            <textarea
              required={!editingEquipment}
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the equipment purpose, capacity, or coverage area..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Location *
            </label>
            <input
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Hallway outside Lab 204"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Serial #
              </label>
              <input
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                placeholder="SN-001"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Manufacturer
              </label>
              <input
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
                placeholder="Amerex / ZOLL"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Model
              </label>
              <input
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="Model #"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Interval (Days)
              </label>
              <input
                type="number"
                min={1}
                value={intervalDays}
                onChange={(e) => setIntervalDays(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Next Due Date
              </label>
              <input
                type="date"
                value={nextInspectionDate}
                onChange={(e) => setNextInspectionDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Equipment Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as EquipmentStatus)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="Compliant">Safe</option>
                <option value="Due Soon">Inspection Pending</option>
                <option value="Overdue">Needs Attention</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Special access instructions or maintenance notes..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              {editingEquipment ? 'Save Changes' : 'Register Asset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

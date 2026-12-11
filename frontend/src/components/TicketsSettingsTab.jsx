import { useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';

export default function TicketsSettingsTab({ event, onSave }) {
  const [form, setForm] = useState({
    name: event.name,
    description: event.description,
    category: event.category,
    date: event.date ? new Date(event.date).toISOString().slice(0, 10) : '',
    startTime: event.startTime,
    endTime: event.endTime,
    mode: event.mode,
    venue: event.venue,
    organizerDetails: event.organizerDetails || '',
    contactInfo: event.contactInfo,
    maxCapacity: event.maxCapacity,
    registrationStart: event.registrationStart ? new Date(event.registrationStart).toISOString().slice(0, 10) : '',
    registrationEnd: event.registrationEnd ? new Date(event.registrationEnd).toISOString().slice(0, 10) : '',
  });

  const [tickets, setTickets] = useState(event.ticketCategories || []);
  const [saving, setSaving] = useState(false);

  const addTicket = () => {
    setTickets([...tickets, { name: '', description: '', quantity: 50, registeredCount: 0 }]);
  };

  const updateTicket = (idx, key, val) => {
    const copy = [...tickets];
    copy[idx] = { ...copy[idx], [key]: val };
    setTickets(copy);
  };

  const removeTicket = (idx) => {
    if (tickets.length <= 1) return;
    setTickets(tickets.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        ...form,
        maxCapacity: Number(form.maxCapacity),
        ticketCategories: tickets.filter((t) => t.name.trim()),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Event Details & Capacity</h3>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
          >
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Event Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
            <input
              type="text"
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Start Time</label>
              <input
                type="time"
                required
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">End Time</label>
              <input
                type="time"
                required
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Mode</label>
            <select
              value={form.mode}
              onChange={(e) => setForm({ ...form, mode: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="offline">Offline</option>
              <option value="online">Online</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Venue / Location</label>
            <input
              type="text"
              required
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Max Event Capacity</label>
            <input
              type="number"
              min={1}
              required
              value={form.maxCapacity}
              onChange={(e) => setForm({ ...form, maxCapacity: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Reg Start</label>
              <input
                type="date"
                required
                value={form.registrationStart}
                onChange={(e) => setForm({ ...form, registrationStart: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Reg End</label>
              <input
                type="date"
                required
                value={form.registrationEnd}
                onChange={(e) => setForm({ ...form, registrationEnd: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Ticket Categories */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Ticket Categories (Free)</h3>
          <button
            type="button"
            onClick={addTicket}
            className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            <Plus className="w-4 h-4" /> Add Category
          </button>
        </div>

        {tickets.map((cat, idx) => (
          <div key={cat._id || idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
            <input
              type="text"
              required
              placeholder="Category name"
              value={cat.name}
              onChange={(e) => updateTicket(idx, 'name', e.target.value)}
              className="sm:col-span-4 px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
            <input
              type="text"
              placeholder="Description"
              value={cat.description || ''}
              onChange={(e) => updateTicket(idx, 'description', e.target.value)}
              className="sm:col-span-4 px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
            <input
              type="number"
              min={Math.max(1, cat.registeredCount || 0)}
              required
              value={cat.quantity}
              onChange={(e) => updateTicket(idx, 'quantity', Number(e.target.value))}
              className="sm:col-span-2 px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
            <span className="sm:col-span-1 text-xs text-gray-500 text-center">
              {cat.registeredCount || 0} reg
            </span>
            <button
              type="button"
              onClick={() => removeTicket(idx)}
              disabled={tickets.length <= 1 || (cat.registeredCount || 0) > 0}
              title={(cat.registeredCount || 0) > 0 ? 'Cannot remove category with registrations' : 'Remove'}
              className="sm:col-span-1 p-2 text-gray-400 hover:text-red-600 disabled:opacity-30"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </form>
  );
}

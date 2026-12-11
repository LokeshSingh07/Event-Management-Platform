import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { Plus, Trash2 } from 'lucide-react';

export default function CreateEventPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: 'Technology',
    date: '',
    startTime: '09:00',
    endTime: '17:00',
    mode: 'offline',
    venue: '',
    organizerDetails: '',
    contactInfo: '',
    maxCapacity: 100,
    registrationStart: new Date().toISOString().slice(0, 10),
    registrationEnd: '',
  });
  const [bannerFile, setBannerFile] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [ticketCategories, setTicketCategories] = useState([
    { name: 'General', description: 'Standard free admission', quantity: 100 },
  ]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const uploadImage = async (file) => {
    const fd = new FormData();
    fd.append('image', file);
    const res = await api.post('/upload', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.url;
  };

  const addTicketCategory = () => {
    setTicketCategories([...ticketCategories, { name: '', description: '', quantity: 50 }]);
  };

  const updateTicketCategory = (index, key, value) => {
    const copy = [...ticketCategories];
    copy[index] = { ...copy[index], [key]: value };
    setTicketCategories(copy);
  };

  const removeTicketCategory = (index) => {
    if (ticketCategories.length <= 1) return;
    setTicketCategories(ticketCategories.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      let banner = '';
      let logo = '';
      if (bannerFile) banner = await uploadImage(bannerFile);
      if (logoFile) logo = await uploadImage(logoFile);

      const cleanTickets = ticketCategories.filter((t) => t.name.trim());
      const res = await api.post('/events', {
        ...form,
        banner,
        logo,
        maxCapacity: Number(form.maxCapacity),
        registrationEnd: form.registrationEnd || form.date,
        ticketCategories: cleanTickets,
      });

      navigate(`/events/${res.data.event._id}/manage`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create event');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Create New Event</h1>
      <p className="text-sm text-gray-500 mb-6">
        Fill in the basic details. Next, you&apos;ll customize the landing page, registration form, and publish.
      </p>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 bg-white border border-gray-200 rounded-xl p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Event Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="TechFest 2027"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option>Technology</option>
              <option>Workshop</option>
              <option>Conference</option>
              <option>Hackathon</option>
              <option>Cultural</option>
              <option>Sports</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Event Mode *</label>
            <select
              value={form.mode}
              onChange={(e) => setForm({ ...form, mode: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="offline">Offline (In-Person)</option>
              <option value="online">Online (Virtual)</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe what your event is about..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Event Date *</label>
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Time *</label>
              <input
                type="time"
                required
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Time *</label>
              <input
                type="time"
                required
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {form.mode === 'online' ? 'Meeting / Platform Link or Details *' : 'Venue / Location *'}
            </label>
            <input
              type="text"
              required
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              placeholder={form.mode === 'online' ? 'Zoom / Google Meet (link shared upon registration)' : 'Main Auditorium, City Center'}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Organizer Details</label>
            <input
              type="text"
              value={form.organizerDetails}
              onChange={(e) => setForm({ ...form, organizerDetails: e.target.value })}
              placeholder="Hosted by Tech Society"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contact Information *</label>
            <input
              type="text"
              required
              value={form.contactInfo}
              onChange={(e) => setForm({ ...form, contactInfo: e.target.value })}
              placeholder="events@org.com | +91 9876543210"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Event Banner Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setBannerFile(e.target.files[0] || null)}
              className="w-full text-sm text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Event Logo</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setLogoFile(e.target.files[0] || null)}
              className="w-full text-sm text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700"
            />
          </div>
        </div>

        {/* Capacity & Registration Window */}
        <div className="pt-4 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max Capacity *</label>
            <input
              type="number"
              min={1}
              required
              value={form.maxCapacity}
              onChange={(e) => setForm({ ...form, maxCapacity: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Registration Start *</label>
            <input
              type="date"
              required
              value={form.registrationStart}
              onChange={(e) => setForm({ ...form, registrationStart: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Registration End *</label>
            <input
              type="date"
              required
              value={form.registrationEnd}
              onChange={(e) => setForm({ ...form, registrationEnd: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        </div>

        {/* Initial Ticket Categories */}
        <div className="pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-900">Ticket Categories (Free)</h2>
            <button
              type="button"
              onClick={addTicketCategory}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              <Plus className="w-4 h-4" /> Add Category
            </button>
          </div>
          <div className="space-y-2">
            {ticketCategories.map((cat, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  required
                  placeholder="Category (e.g. General, VIP)"
                  value={cat.name}
                  onChange={(e) => updateTicketCategory(idx, 'name', e.target.value)}
                  className="sm:col-span-4 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                <input
                  type="text"
                  placeholder="Short description"
                  value={cat.description}
                  onChange={(e) => updateTicketCategory(idx, 'description', e.target.value)}
                  className="sm:col-span-5 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                <input
                  type="number"
                  min={1}
                  required
                  placeholder="Qty"
                  value={cat.quantity}
                  onChange={(e) => updateTicketCategory(idx, 'quantity', Number(e.target.value))}
                  className="sm:col-span-2 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                <button
                  type="button"
                  onClick={() => removeTicketCategory(idx)}
                  disabled={ticketCategories.length <= 1}
                  className="sm:col-span-1 p-2 text-gray-400 hover:text-red-600 disabled:opacity-30"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? 'Creating...' : 'Create & Customize Event'}
          </button>
        </div>
      </form>
    </div>
  );
}

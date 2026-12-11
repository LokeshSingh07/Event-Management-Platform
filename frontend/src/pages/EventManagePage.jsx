import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Copy,
  Check,
  ExternalLink,
  Download,
  Search,
  Trash2,
  Eye,
  X,
  ArrowLeft,
} from 'lucide-react';
import api from '../api/client';
import LandingBuilderTab from '../components/LandingBuilderTab';
import FormBuilderTab from '../components/FormBuilderTab';
import TicketsSettingsTab from '../components/TicketsSettingsTab';

const STATUS_STYLE = {
  draft: 'bg-gray-100 text-gray-700',
  published: 'bg-green-100 text-green-700',
  closed: 'bg-amber-100 text-amber-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function EventManagePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [tab, setTab] = useState('participants');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  // Participants state
  const [registrations, setRegistrations] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState('');
  const [ticketFilter, setTicketFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedParticipant, setSelectedParticipant] = useState(null);

  const loadEvent = async () => {
    try {
      const res = await api.get(`/events/${id}`);
      setEvent(res.data.event);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load event');
    } finally {
      setLoading(false);
    }
  };

  const loadRegistrations = async () => {
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (ticketFilter) params.ticketCategory = ticketFilter;
      if (dateFilter) params.date = dateFilter;

      const res = await api.get(`/events/${id}/registrations`, { params });
      setRegistrations(res.data.registrations);
      setStats(res.data.stats);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadEvent();
  }, [id]);

  useEffect(() => {
    if (event) loadRegistrations();
  }, [event?._id, search, ticketFilter, dateFilter]);

  const handleSave = async (payload) => {
    setMessage('');
    setError('');
    try {
      const res = await api.put(`/events/${id}`, payload);
      setEvent(res.data.event);
      setMessage('Saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save changes');
    }
  };

  const handleStatusChange = async (status) => {
    setMessage('');
    setError('');
    try {
      const res = await api.patch(`/events/${id}/status`, { status });
      setEvent(res.data.event);
      setMessage(`Event status updated to ${status}`);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this event and all its registrations?')) return;
    try {
      await api.delete(`/events/${id}`);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete event');
    }
  };

  const handleExportCsv = async () => {
    try {
      const res = await api.get(`/events/${id}/registrations/export`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${event.slug}-participants.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError('Failed to export CSV');
    }
  };

  const copyPublicLink = () => {
    const url = `${window.location.origin}/event/${event.slug}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-12 text-center text-gray-500">Loading event...</div>;
  }

  if (!event) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">{error || 'Event not found'}</div>
      </div>
    );
  }

  const publicUrl = `${window.location.origin}/event/${event.slug}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Header */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <Link to="/dashboard" className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 mb-2">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{event.name}</h1>
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${STATUS_STYLE[event.status]}`}>
                {event.status}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-gray-500">
              <span>Public Link:</span>
              <code className="px-2 py-0.5 bg-gray-100 rounded text-gray-800">{publicUrl}</code>
              <button onClick={copyPublicLink} className="inline-flex items-center gap-1 text-blue-600 hover:underline">
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              {event.status === 'published' && (
                <Link to={`/event/${event.slug}`} target="_blank" className="inline-flex items-center gap-1 text-blue-600 hover:underline">
                  Open <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>

          {/* Event Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {event.status !== 'published' && (
              <button
                onClick={() => handleStatusChange('published')}
                className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700"
              >
                Publish Event
              </button>
            )}
            {event.status === 'published' && (
              <>
                <button
                  onClick={() => handleStatusChange('closed')}
                  className="px-3 py-1.5 bg-amber-600 text-white rounded-lg text-sm font-medium hover:bg-amber-700"
                >
                  Close Registrations
                </button>
                <button
                  onClick={() => handleStatusChange('draft')}
                  className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50"
                >
                  Unpublish
                </button>
              </>
            )}
            {event.status !== 'cancelled' && (
              <button
                onClick={() => handleStatusChange('cancelled')}
                className="px-3 py-1.5 border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50"
              >
                Cancel Event
              </button>
            )}
            <button
              onClick={handleDelete}
              title="Delete Event"
              className="p-2 border border-gray-200 text-gray-500 hover:text-red-600 rounded-lg hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {message && <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">{message}</div>}
        {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

        {/* Navigation Tabs */}
        <div className="flex gap-2 border-t border-gray-100 pt-3 overflow-x-auto">
          {[
            { id: 'participants', label: 'Overview & Participants' },
            { id: 'landing', label: 'Landing Page Builder' },
            { id: 'form', label: 'Registration Form' },
            { id: 'settings', label: 'Tickets & Settings' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${
                tab === t.id ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {tab === 'participants' && (
        <div className="space-y-6">
          {/* Per-Event Stats */}
          {stats && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white border border-gray-200 rounded-xl p-5">
                <p className="text-sm text-gray-500">Total Registrations</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalRegistrations}</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-xl p-5">
                <p className="text-sm text-gray-500">Seats Remaining</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.seatsRemaining} <span className="text-sm font-normal text-gray-400">/ {stats.maxCapacity}</span>
                </p>
              </div>
              <div className="bg-white border border-gray-200 rounded-xl p-5">
                <p className="text-sm text-gray-500 mb-1.5">By Ticket Category</p>
                <div className="space-y-1">
                  {stats.categoryBreakdown.map((cat) => (
                    <div key={cat._id} className="flex justify-between text-xs">
                      <span className="font-medium text-gray-700">{cat.name}</span>
                      <span className="text-gray-500">
                        {cat.registeredCount} / {cat.quantity}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Participant Filters & Export */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 flex-1">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search name, email, phone, or Reg ID..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <select
                  value={ticketFilter}
                  onChange={(e) => setTicketFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="">All Ticket Categories</option>
                  {(event.ticketCategories || []).map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>

              <button
                onClick={handleExportCsv}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800"
              >
                <Download className="w-4 h-4" /> Export CSV
              </button>
            </div>

            {registrations.length === 0 ? (
              <div className="py-10 text-center text-gray-500 text-sm">No participants match your filters.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 font-medium">Reg ID</th>
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Email</th>
                      <th className="px-4 py-3 font-medium">Phone</th>
                      <th className="px-4 py-3 font-medium">Ticket</th>
                      <th className="px-4 py-3 font-medium">Registered</th>
                      <th className="px-4 py-3 font-medium text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {registrations.map((reg) => (
                      <tr key={reg._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-mono text-xs">{reg.registrationId}</td>
                        <td className="px-4 py-3 font-medium text-gray-900">{reg.participantName || '—'}</td>
                        <td className="px-4 py-3 text-gray-600">{reg.participantEmail || '—'}</td>
                        <td className="px-4 py-3 text-gray-600">{reg.participantPhone || '—'}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 text-xs rounded-full bg-blue-50 text-blue-700">
                            {reg.ticketCategoryName}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-500">
                          {new Date(reg.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => setSelectedParticipant(reg)}
                            className="inline-flex items-center gap-1 text-blue-600 hover:underline text-xs font-medium"
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'landing' && <LandingBuilderTab event={event} onSave={handleSave} />}
      {tab === 'form' && <FormBuilderTab event={event} onSave={handleSave} />}
      {tab === 'settings' && <TicketsSettingsTab event={event} onSave={handleSave} />}

      {/* Participant Details Modal */}
      {selectedParticipant && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-gray-900">Participant Details</h3>
                <p className="text-xs font-mono text-gray-500">{selectedParticipant.registrationId}</p>
              </div>
              <button onClick={() => setSelectedParticipant(null)} className="p-1 text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-1 border-b border-gray-50">
                <span className="text-gray-500">Ticket Category</span>
                <span className="font-medium">{selectedParticipant.ticketCategoryName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-50">
                <span className="text-gray-500">Registered At</span>
                <span className="font-medium">{new Date(selectedParticipant.createdAt).toLocaleString()}</span>
              </div>
              {(event.registrationForm || []).map((field) => {
                const val = selectedParticipant.responses?.[field.id];
                return (
                  <div key={field.id} className="flex justify-between py-1 border-b border-gray-50 gap-4">
                    <span className="text-gray-500">{field.label}</span>
                    <span className="font-medium text-right">
                      {Array.isArray(val) ? val.join(', ') : val || '—'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

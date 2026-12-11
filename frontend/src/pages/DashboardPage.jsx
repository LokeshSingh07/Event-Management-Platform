import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, Activity, PlusCircle, ExternalLink, ArrowRight } from 'lucide-react';
import api from '../api/client';

const STATUS_BADGE = {
  draft: 'bg-gray-100 text-gray-700',
  published: 'bg-green-100 text-green-700',
  closed: 'bg-amber-100 text-amber-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/events/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-12 text-center text-gray-500">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">{error}</div>
      </div>
    );
  }

  const { stats, upcomingEvents, pastEvents, recentRegistrations } = data;

  const EventCard = ({ event }) => (
    <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:shadow-sm transition-shadow">
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full capitalize ${STATUS_BADGE[event.status]}`}>
            {event.status}
          </span>
          <span className="text-xs text-gray-500">{event.category}</span>
        </div>
        <h3 className="font-semibold text-gray-900 text-lg mb-1">{event.name}</h3>
        <p className="text-sm text-gray-500">
          {new Date(event.date).toLocaleDateString()} • {event.startTime} - {event.endTime}
        </p>
        <p className="text-sm text-gray-500 truncate mt-0.5">{event.venue}</p>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <Link
          to={`/events/${event._id}/manage`}
          className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          Manage <ArrowRight className="w-4 h-4" />
        </Link>
        {event.status === 'published' && (
          <Link
            to={`/event/${event.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800"
          >
            Public Link <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Organization Dashboard</h1>
          <p className="text-sm text-gray-500">Overview of your events and participant registrations.</p>
        </div>
        <Link
          to="/events/new"
          className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-blue-700"
        >
          <PlusCircle className="w-5 h-5" />
          Create New Event
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Events</p>
            <p className="text-2xl font-bold text-gray-900">{stats.totalEvents}</p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 bg-green-50 text-green-600 rounded-lg">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Active Events</p>
            <p className="text-2xl font-bold text-gray-900">{stats.activeEvents}</p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Registrations</p>
            <p className="text-2xl font-bold text-gray-900">{stats.totalRegistrations}</p>
          </div>
        </div>
      </div>

      {/* Upcoming Events */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Upcoming Events</h2>
        {upcomingEvents.length === 0 ? (
          <div className="bg-white border border-dashed border-gray-300 rounded-xl p-8 text-center text-gray-500">
            No upcoming events yet.{' '}
            <Link to="/events/new" className="text-blue-600 font-medium hover:underline">
              Create your first event
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {upcomingEvents.map((ev) => (
              <EventCard key={ev._id} event={ev} />
            ))}
          </div>
        )}
      </section>

      {/* Past Events */}
      {pastEvents.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Past Events</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pastEvents.map((ev) => (
              <EventCard key={ev._id} event={ev} />
            ))}
          </div>
        </section>
      )}

      {/* Recent Registrations */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Recent Registrations</h2>
        {recentRegistrations.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-6 text-center text-gray-500">
            No registrations received yet.
          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 font-medium">Reg ID</th>
                  <th className="px-4 py-3 font-medium">Participant</th>
                  <th className="px-4 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">Ticket</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentRegistrations.map((reg) => (
                  <tr key={reg._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-700">{reg.registrationId}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{reg.participantName || '—'}</div>
                      <div className="text-xs text-gray-500">{reg.participantEmail}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{reg.event?.name || '—'}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 text-xs rounded-full bg-blue-50 text-blue-700">
                        {reg.ticketCategoryName}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(reg.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

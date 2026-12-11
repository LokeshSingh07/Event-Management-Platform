import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Calendar, MapPin, Ticket } from 'lucide-react';
import api from '../api/client';
import LandingPageRenderer from '../components/LandingPageRenderer';

export default function PublicEventPage() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  const loadEvent = () => {
    setLoading(true);
    api
      .get(`/public/events/${slug}`)
      .then((res) => setEvent(res.data.event))
      .catch((err) => setError(err.response?.data?.message || 'Event not found'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEvent();
  }, [slug]);

  const handleRegister = async (payload) => {
    setSubmitError('');
    setSubmitting(true);
    try {
      const res = await api.post(`/public/events/${slug}/register`, payload);
      setConfirmation(res.data);
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading event...</div>;
  }

  if (error || !event) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white border border-gray-200 rounded-xl p-8 text-center">
          <h1 className="text-xl font-bold text-gray-900 mb-2">Event Unavailable</h1>
          <p className="text-sm text-gray-500">{error || 'This event does not exist or is not published yet.'}</p>
        </div>
      </div>
    );
  }

  if (confirmation) {
    const { registration, event: ev } = confirmation;
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full bg-white border border-gray-200 rounded-2xl p-8 shadow-sm text-center space-y-5">
          <div className="w-14 h-14 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Registration Confirmed!</h1>
            <p className="text-sm text-gray-500 mt-1">
              You are registered for <span className="font-semibold text-gray-800">{ev.name}</span>.
            </p>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Registration ID</span>
              <span className="font-mono font-bold text-gray-900">{registration.registrationId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 flex items-center gap-1">
                <Ticket className="w-4 h-4" /> Ticket Category
              </span>
              <span className="font-medium">{registration.ticketCategoryName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 flex items-center gap-1">
                <Calendar className="w-4 h-4" /> Date & Time
              </span>
              <span className="font-medium">
                {new Date(ev.date).toLocaleDateString()} • {ev.startTime}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 flex items-center gap-1">
                <MapPin className="w-4 h-4" /> Venue
              </span>
              <span className="font-medium text-right">{ev.venue}</span>
            </div>
          </div>

          {registration.participantEmail && (
            <p className="text-xs text-gray-500">
              A confirmation email has been sent to <span className="font-medium">{registration.participantEmail}</span>.
            </p>
          )}

          <button
            onClick={() => {
              setConfirmation(null);
              loadEvent();
            }}
            className="text-sm text-blue-600 font-medium hover:underline"
          >
            Back to Event Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <LandingPageRenderer
      event={event}
      onRegister={handleRegister}
      submitting={submitting}
      submitError={submitError}
    />
  );
}

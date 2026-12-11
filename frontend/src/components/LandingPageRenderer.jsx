import { useState } from 'react';
import { Calendar, Clock, MapPin, Globe, Ticket, CheckCircle2 } from 'lucide-react';
import { getMediaUrl } from '../api/client';

export default function LandingPageRenderer({
  event,
  previewMode = false,
  onRegister,
  submitting = false,
  submitError = '',
}) {
  const lp = event.landingPage || {};
  const theme = lp.theme || {
    primaryColor: '#2563eb',
    backgroundColor: '#ffffff',
    textColor: '#111827',
    fontFamily: 'Inter, system-ui, sans-serif',
  };
  const isModern = lp.template === 'modern';

  const totalRegistered = (event.ticketCategories || []).reduce((s, c) => s + (c.registeredCount || 0), 0);
  const seatsRemaining = Math.max(0, (event.maxCapacity || 0) - totalRegistered);
  const now = new Date();
  const regEnded = event.registrationEnd && now > new Date(event.registrationEnd);
  const regNotStarted = event.registrationStart && now < new Date(event.registrationStart);
  const isRegistrationOpen =
    (previewMode || event.status === 'published') && !regEnded && !regNotStarted && seatsRemaining > 0;

  const [selectedTicket, setSelectedTicket] = useState(event.ticketCategories?.[0]?._id || '');
  const [responses, setResponses] = useState({});
  const [clientError, setClientError] = useState('');

  const bannerSrc = lp.bannerImage || event.banner;

  const handleFieldChange = (fieldId, value) => {
    setResponses((prev) => ({ ...prev, [fieldId]: value }));
  };

  const handleCheckboxToggle = (fieldId, option) => {
    const current = Array.isArray(responses[fieldId]) ? responses[fieldId] : [];
    const next = current.includes(option) ? current.filter((o) => o !== option) : [...current, option];
    handleFieldChange(fieldId, next);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (previewMode) return;
    setClientError('');

    if (!selectedTicket) {
      setClientError('Please select a ticket category.');
      return;
    }

    for (const field of event.registrationForm || []) {
      const val = responses[field.id];
      const empty =
        val === undefined ||
        val === null ||
        (typeof val === 'string' && val.trim() === '') ||
        (Array.isArray(val) && val.length === 0);
      if (field.required && empty) {
        setClientError(`${field.label} is required.`);
        return;
      }
    }

    onRegister?.({ ticketCategoryId: selectedTicket, responses });
  };

  const renderSection = (sec) => {
    if (!sec.enabled) return null;
    const c = sec.content || {};

    return (
      <section key={sec.id} className="py-8 border-b border-gray-200/70 last:border-b-0">
        <h2 className="text-2xl font-bold mb-4" style={{ color: theme.primaryColor }}>
          {sec.title}
        </h2>

        {sec.type === 'about' && (
          <p className="whitespace-pre-line leading-relaxed opacity-90">{c.text || event.description}</p>
        )}

        {sec.type === 'schedule' && (
          <div className="space-y-3">
            {(c.items || []).length === 0 ? (
              <p className="text-sm opacity-70">Schedule details coming soon.</p>
            ) : (
              (c.items || []).map((item, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-6 p-4 rounded-lg bg-black/5">
                  <span className="font-mono text-sm font-semibold shrink-0" style={{ color: theme.primaryColor }}>
                    {item.time}
                  </span>
                  <div>
                    <h4 className="font-semibold">{item.title}</h4>
                    {item.description && <p className="text-sm opacity-80 mt-0.5">{item.description}</p>}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {sec.type === 'speakers' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(c.items || []).length === 0 ? (
              <p className="text-sm opacity-70">Speakers to be announced.</p>
            ) : (
              (c.items || []).map((sp, idx) => (
                <div key={idx} className="p-4 rounded-lg border border-gray-200/80 bg-black/[0.02]">
                  <h4 className="font-semibold text-lg">{sp.name}</h4>
                  {sp.role && <p className="text-sm font-medium opacity-75">{sp.role}</p>}
                  {sp.bio && <p className="text-sm opacity-80 mt-2">{sp.bio}</p>}
                </div>
              ))
            )}
          </div>
        )}

        {sec.type === 'sponsors' && (
          <div className="flex flex-wrap gap-3">
            {(c.items || []).length === 0 ? (
              <p className="text-sm opacity-70">No sponsors listed yet.</p>
            ) : (
              (c.items || []).map((sp, idx) => (
                <div key={idx} className="px-4 py-2.5 rounded-lg border border-gray-200/80 bg-black/[0.02] font-medium">
                  {sp.name} {sp.tier ? <span className="text-xs opacity-70">({sp.tier})</span> : null}
                </div>
              ))
            )}
          </div>
        )}

        {sec.type === 'venue' && (
          <div className="p-4 rounded-lg bg-black/5 space-y-1">
            <p className="font-medium capitalize">Mode: {c.mode || event.mode}</p>
            <p className="opacity-90">{c.address || event.venue}</p>
            {c.instructions && <p className="text-sm opacity-75 mt-1">{c.instructions}</p>}
          </div>
        )}

        {sec.type === 'faqs' && (
          <div className="space-y-3">
            {(c.items || []).length === 0 ? (
              <p className="text-sm opacity-70">No FAQs added yet.</p>
            ) : (
              (c.items || []).map((faq, idx) => (
                <div key={idx} className="p-4 rounded-lg border border-gray-200/80">
                  <h4 className="font-semibold">{faq.question}</h4>
                  <p className="text-sm opacity-80 mt-1">{faq.answer}</p>
                </div>
              ))
            )}
          </div>
        )}

        {sec.type === 'contact' && (
          <div className="space-y-1 opacity-90">
            {c.organizer && <p className="font-medium">Organizer: {c.organizer}</p>}
            <p>Contact: {c.contact || event.contactInfo}</p>
          </div>
        )}
      </section>
    );
  };

  return (
    <div style={{ backgroundColor: theme.backgroundColor, color: theme.textColor, fontFamily: theme.fontFamily }} className="min-h-screen">
      {/* Hero */}
      <div
        className={`relative ${isModern ? 'py-16 px-4 sm:px-8' : 'py-12 px-4 sm:px-8'}`}
        style={{
          backgroundColor: bannerSrc ? '#111827' : theme.primaryColor,
          color: '#ffffff',
        }}
      >
        {bannerSrc && (
          <img
            src={getMediaUrl(bannerSrc)}
            alt={event.name}
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
        )}
        <div className={`relative max-w-5xl mx-auto ${isModern ? 'text-center' : ''}`}>
          <div className={`flex items-center gap-3 mb-4 ${isModern ? 'justify-center' : ''}`}>
            {event.logo && (
              <img src={getMediaUrl(event.logo)} alt="Logo" className="w-12 h-12 rounded-lg object-cover bg-white p-1" />
            )}
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-sm">
              {event.category}
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-3">
            {lp.heading || event.name}
          </h1>
          {(lp.subheading || event.description) && (
            <p className="text-base sm:text-lg text-white/90 max-w-2xl mx-auto mb-6">
              {lp.subheading || event.description}
            </p>
          )}

          <div className={`flex flex-wrap gap-4 text-sm text-white/90 ${isModern ? 'justify-center' : ''}`}>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              {new Date(event.date).toLocaleDateString()}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {event.startTime} - {event.endTime}
            </span>
            <span className="inline-flex items-center gap-1.5">
              {event.mode === 'online' ? <Globe className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
              {event.venue}
            </span>
          </div>

          {Array.isArray(lp.highlights) && lp.highlights.length > 0 && (
            <div className={`flex flex-wrap gap-2 mt-6 ${isModern ? 'justify-center' : ''}`}>
              {lp.highlights.map((h, i) => (
                <span key={i} className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-white/15">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {h}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Content + Registration Form */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-2">
          {(lp.sections || []).map(renderSection)}

          {Array.isArray(lp.galleryImages) && lp.galleryImages.length > 0 && (
            <section className="py-6">
              <h2 className="text-2xl font-bold mb-4" style={{ color: theme.primaryColor }}>
                Gallery
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {lp.galleryImages.map((img, i) => (
                  <img
                    key={i}
                    src={getMediaUrl(img)}
                    alt={`Gallery ${i + 1}`}
                    className="w-full h-32 object-cover rounded-lg border border-gray-200"
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Registration Box */}
        <div className="lg:col-span-5">
          <div className="sticky top-20 bg-white text-gray-900 border border-gray-200 rounded-2xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Ticket className="w-5 h-5" style={{ color: theme.primaryColor }} />
                Register Now
              </h2>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
                {seatsRemaining} seats left
              </span>
            </div>

            {!isRegistrationOpen ? (
              <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
                {event.status === 'closed'
                  ? 'Registrations have been closed by the organizer.'
                  : seatsRemaining <= 0
                  ? 'This event is sold out!'
                  : regEnded
                  ? 'Registration deadline has passed.'
                  : regNotStarted
                  ? `Registration opens on ${new Date(event.registrationStart).toLocaleDateString()}.`
                  : 'Registrations are currently unavailable.'}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {(clientError || submitError) && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                    {clientError || submitError}
                  </div>
                )}

                {/* Ticket Categories */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Select Ticket Category *</label>
                  <div className="space-y-2">
                    {(event.ticketCategories || []).map((cat) => {
                      const left = Math.max(0, cat.quantity - (cat.registeredCount || 0));
                      const soldOut = left <= 0;
                      return (
                        <label
                          key={cat._id || cat.name}
                          className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer ${
                            selectedTicket === cat._id ? 'border-blue-600 bg-blue-50/50' : 'border-gray-200'
                          } ${soldOut ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <div className="flex items-center gap-2.5">
                            <input
                              type="radio"
                              name="ticketCategory"
                              disabled={soldOut}
                              checked={selectedTicket === cat._id}
                              onChange={() => setSelectedTicket(cat._id)}
                            />
                            <div>
                              <div className="text-sm font-semibold text-gray-900">{cat.name}</div>
                              {cat.description && <div className="text-xs text-gray-500">{cat.description}</div>}
                            </div>
                          </div>
                          <span className="text-xs font-medium text-gray-600">
                            {soldOut ? 'Sold out' : `${left} left`}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Dynamic Form Fields */}
                {(event.registrationForm || []).map((field) => (
                  <div key={field.id}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {field.label} {field.required && <span className="text-red-500">*</span>}
                    </label>

                    {field.type === 'long_text' ? (
                      <textarea
                        rows={3}
                        required={field.required}
                        placeholder={field.placeholder}
                        value={responses[field.id] || ''}
                        onChange={(e) => handleFieldChange(field.id, e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    ) : field.type === 'dropdown' ? (
                      <select
                        required={field.required}
                        value={responses[field.id] || ''}
                        onChange={(e) => handleFieldChange(field.id, e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      >
                        <option value="">Select an option</option>
                        {(field.options || []).map((opt, i) => (
                          <option key={i} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : field.type === 'radio' ? (
                      <div className="space-y-1.5">
                        {(field.options || []).map((opt, i) => (
                          <label key={i} className="flex items-center gap-2 text-sm">
                            <input
                              type="radio"
                              name={field.id}
                              required={field.required}
                              checked={responses[field.id] === opt}
                              onChange={() => handleFieldChange(field.id, opt)}
                            />
                            {opt}
                          </label>
                        ))}
                      </div>
                    ) : field.type === 'checkbox' ? (
                      <div className="space-y-1.5">
                        {(field.options || []).map((opt, i) => (
                          <label key={i} className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={Array.isArray(responses[field.id]) && responses[field.id].includes(opt)}
                              onChange={() => handleCheckboxToggle(field.id, opt)}
                            />
                            {opt}
                          </label>
                        ))}
                      </div>
                    ) : (
                      <input
                        type={
                          field.type === 'phone'
                            ? 'tel'
                            : field.type === 'short_text'
                            ? 'text'
                            : field.type
                        }
                        required={field.required}
                        placeholder={field.placeholder}
                        value={responses[field.id] || ''}
                        onChange={(e) => handleFieldChange(field.id, e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    )}
                  </div>
                ))}

                <button
                  type="submit"
                  disabled={submitting || previewMode}
                  style={{ backgroundColor: theme.primaryColor }}
                  className="w-full py-2.5 text-white font-semibold rounded-lg hover:opacity-90 disabled:opacity-50"
                >
                  {previewMode ? 'Preview Mode (Submit Disabled)' : submitting ? 'Registering...' : 'Complete Registration (Free)'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

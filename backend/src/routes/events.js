const express = require('express');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { protect } = require('../middleware/auth');
const { generateUniqueSlug } = require('../utils/slug');

const router = express.Router();
router.use(protect);


const defaultSections = (event) => [
  {
    id: 'sec-about',
    type: 'about',
    title: 'About the Event',
    enabled: true,
    content: { text: event.description || '' },
  },
  {
    id: 'sec-schedule',
    type: 'schedule',
    title: 'Event Schedule',
    enabled: true,
    content: { items: [{ time: event.startTime || '09:00', title: 'Opening Session', description: '' }] },
  },
  {
    id: 'sec-speakers',
    type: 'speakers',
    title: 'Speakers & Guests',
    enabled: true,
    content: { items: [] },
  },
  {
    id: 'sec-sponsors',
    type: 'sponsors',
    title: 'Sponsors',
    enabled: false,
    content: { items: [] },
  },
  {
    id: 'sec-venue',
    type: 'venue',
    title: 'Venue Details',
    enabled: true,
    content: {
      mode: event.mode || 'offline',
      address: event.venue || '',
      instructions: '',
    },
  },
  {
    id: 'sec-faqs',
    type: 'faqs',
    title: 'FAQs',
    enabled: false,
    content: { items: [] },
  },
  {
    id: 'sec-contact',
    type: 'contact',
    title: 'Contact Information',
    enabled: true,
    content: {
      organizer: event.organizerDetails || '',
      contact: event.contactInfo || '',
    },
  },
];

const defaultRegistrationForm = () => [
  { id: 'field-name', label: 'Full Name', type: 'short_text', required: true, placeholder: 'Enter your full name', options: [] },
  { id: 'field-email', label: 'Email Address', type: 'email', required: true, placeholder: 'you@example.com', options: [] },
  { id: 'field-phone', label: 'Phone Number', type: 'phone', required: true, placeholder: '+91 9876543210', options: [] },
];


// GET /api/events/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const orgId = req.org._id;
    const events = await Event.find({ organization: orgId }).sort({ date: 1 });
    const totalRegistrations = await Registration.countDocuments({ organization: orgId });
    const recentRegistrations = await Registration.find({ organization: orgId })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('event', 'name slug');

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const activeEvents = events.filter((e) => e.status === 'published' && new Date(e.date) >= startOfToday);
    const upcomingEvents = events.filter((e) => new Date(e.date) >= startOfToday);
    const pastEvents = events.filter((e) => new Date(e.date) < startOfToday).reverse();

    res.json({
      stats: {
        totalEvents: events.length,
        activeEvents: activeEvents.length,
        totalRegistrations,
      },
      upcomingEvents,
      pastEvents,
      recentRegistrations,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load dashboard' });
  }
});



// GET /api/events
router.get('/', async (req, res) => {
  try {
    const events = await Event.find({ organization: req.org._id }).sort({ createdAt: -1 });
    res.json({ events });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch events' });
  }
});



// POST /api/events
router.post('/', async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      date,
      startTime,
      endTime,
      mode,
      venue,
      organizerDetails,
      contactInfo,
      banner,
      logo,
      maxCapacity,
      registrationStart,
      registrationEnd,
      ticketCategories,
    } = req.body;

    if (!name || !description || !category || !date || !startTime || !endTime || !venue || !contactInfo) {
      return res.status(400).json({ message: 'Please fill all required event details' });
    }

    const slug = await generateUniqueSlug(name);
    const capacity = Number(maxCapacity) || 100;
    const regStart = registrationStart ? new Date(registrationStart) : new Date();
    const regEnd = registrationEnd ? new Date(registrationEnd) : new Date(date);

    const event = await Event.create({
      organization: req.org._id,
      name,
      slug,
      description,
      category,
      date: new Date(date),
      startTime,
      endTime,
      mode: mode || 'offline',
      venue,
      organizerDetails: organizerDetails || req.org.name,
      contactInfo,
      banner: banner || '',
      logo: logo || '',
      maxCapacity: capacity,
      registrationStart: regStart,
      registrationEnd: regEnd,
      landingPage: {
        template: 'classic',
        heading: name,
        subheading: description.slice(0, 140),
        highlights: [],
        bannerImage: banner || '',
        galleryImages: [],
        theme: {
          primaryColor: '#2563eb',
          backgroundColor: '#ffffff',
          textColor: '#111827',
          fontFamily: 'Inter, system-ui, sans-serif',
        },
        sections: defaultSections({ description, startTime, mode, venue, organizerDetails: organizerDetails || req.org.name, contactInfo }),
      },
      registrationForm: defaultRegistrationForm(),
      ticketCategories:
        Array.isArray(ticketCategories) && ticketCategories.length > 0
          ? ticketCategories
          : [{ name: 'General', description: 'Standard free admission', quantity: capacity }],
    });

    res.status(201).json({ event });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to create event' });
  }
});




// GET /api/events/:id
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, organization: req.org._id });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json({ event });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch event' });
  }
});




// PUT /api/events/:id
router.put('/:id', async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, organization: req.org._id });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const allowedFields = [
      'name',
      'description',
      'category',
      'date',
      'startTime',
      'endTime',
      'mode',
      'venue',
      'organizerDetails',
      'contactInfo',
      'banner',
      'logo',
      'status',
      'maxCapacity',
      'registrationStart',
      'registrationEnd',
      'landingPage',
      'registrationForm',
      'ticketCategories',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        event[field] = req.body[field];
      }
    }

    await event.save();
    res.json({ event });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to update event' });
  }
});




// PATCH /api/events/:id/status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['draft', 'published', 'closed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const event = await Event.findOneAndUpdate(
      { _id: req.params.id, organization: req.org._id },
      { status },
      { new: true }
    );
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json({ event });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to update status' });
  }
});



// DELETE /api/events/:id
router.delete('/:id', async (req, res) => {
  try {
    const event = await Event.findOneAndDelete({ _id: req.params.id, organization: req.org._id });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    await Registration.deleteMany({ event: event._id });
    res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete event' });
  }
});



// GET /api/events/:id/registrations
router.get('/:id/registrations', async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, organization: req.org._id });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const { search, ticketCategory, date } = req.query;
    const query = { event: event._id, organization: req.org._id };

    if (ticketCategory) {
      query.ticketCategoryId = ticketCategory;
    }
    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);
      query.createdAt = { $gte: start, $lt: end };
    }
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { participantName: regex },
        { participantEmail: regex },
        { participantPhone: regex },
        { registrationId: regex },
      ];
    }

    const registrations = await Registration.find(query).sort({ createdAt: -1 });
    const totalRegistrations = await Registration.countDocuments({ event: event._id });

    const categoryBreakdown = event.ticketCategories.map((cat) => ({
      _id: cat._id,
      name: cat.name,
      quantity: cat.quantity,
      registeredCount: cat.registeredCount,
      remaining: Math.max(0, cat.quantity - cat.registeredCount),
    }));

    res.json({
      registrations,
      stats: {
        totalRegistrations,
        maxCapacity: event.maxCapacity,
        seatsRemaining: Math.max(0, event.maxCapacity - totalRegistrations),
        categoryBreakdown,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch registrations' });
  }
});



// GET /api/events/:id/registrations/export
router.get('/:id/registrations/export', async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, organization: req.org._id });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const registrations = await Registration.find({ event: event._id }).sort({ createdAt: -1 });
    const formFields = event.registrationForm || [];

    const escapeCsv = (val) => {
      const str = Array.isArray(val) ? val.join('; ') : String(val ?? '');
      if (/[",\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const headers = [
      'Registration ID',
      'Ticket Category',
      'Registered At',
      ...formFields.map((f) => f.label),
    ];

    const rows = registrations.map((reg) => [
      reg.registrationId,
      reg.ticketCategoryName,
      new Date(reg.createdAt).toISOString(),
      ...formFields.map((f) => reg.responses?.[f.id] ?? reg.responses?.[f.label] ?? ''),
    ]);

    const csv = [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${event.slug}-participants.csv"`);
    res.send(csv);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to export CSV' });
  }
});

module.exports = router;

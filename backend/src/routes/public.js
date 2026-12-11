const express = require('express');
const crypto = require('crypto');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { sendRegistrationEmail } = require('../utils/email');

const router = express.Router();

const isValidEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val || '').trim());
const isValidPhone = (val) => /^[+\d][\d\s\-()]{6,18}$/.test(String(val || '').trim());

// GET /api/public/events/:slug
router.get('/events/:slug', async (req, res) => {
  try {
    const event = await Event.findOne({ slug: req.params.slug.toLowerCase() }).populate(
      'organization',
      'name logo description email phone'
    );

    if (!event || event.status === 'draft' || event.status === 'cancelled') {
      return res.status(404).json({ message: 'Event not found or not published' });
    }

    const totalRegistered = event.ticketCategories.reduce((sum, c) => sum + c.registeredCount, 0);
    const seatsRemaining = Math.max(0, event.maxCapacity - totalRegistered);

    res.json({
      event,
      totalRegistered,
      seatsRemaining,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load event' });
  }
});

// POST /api/public/events/:slug/register
router.post('/events/:slug/register', async (req, res) => {
  try {
    const { ticketCategoryId, responses } = req.body;
    const event = await Event.findOne({ slug: req.params.slug.toLowerCase() });

    if (!event || event.status !== 'published') {
      return res.status(400).json({ message: 'Registrations are not open for this event' });
    }

    const now = new Date();
    if (now < new Date(event.registrationStart)) {
      return res.status(400).json({ message: 'Registration has not started yet' });
    }
    if (now > new Date(event.registrationEnd)) {
      return res.status(400).json({ message: 'Registration deadline has passed' });
    }

    const totalRegistered = event.ticketCategories.reduce((sum, c) => sum + c.registeredCount, 0);
    if (totalRegistered >= event.maxCapacity) {
      return res.status(400).json({ message: 'Event has reached maximum capacity' });
    }

    const category = event.ticketCategories.id(ticketCategoryId);
    if (!category) {
      return res.status(400).json({ message: 'Please select a valid ticket category' });
    }
    if (category.registeredCount >= category.quantity) {
      return res.status(400).json({ message: `No seats remaining for ${category.name}` });
    }

    // Validate dynamic registration form fields
    const formResponses = responses || {};
    let participantName = '';
    let participantEmail = '';
    let participantPhone = '';

    for (const field of event.registrationForm) {
      const value = formResponses[field.id];
      const isEmpty =
        value === undefined ||
        value === null ||
        (typeof value === 'string' && value.trim() === '') ||
        (Array.isArray(value) && value.length === 0);

      if (field.required && isEmpty) {
        return res.status(400).json({ message: `${field.label} is required` });
      }
      if (!isEmpty) {
        if (field.type === 'email' && !isValidEmail(value)) {
          return res.status(400).json({ message: `${field.label} must be a valid email address` });
        }
        if (field.type === 'phone' && !isValidPhone(value)) {
          return res.status(400).json({ message: `${field.label} must be a valid phone number` });
        }
        const lowerLabel = field.label.toLowerCase();
        if (!participantName && lowerLabel.includes('name')) participantName = String(value);
        if (!participantEmail && field.type === 'email') participantEmail = String(value);
        if (!participantPhone && field.type === 'phone') participantPhone = String(value);
      }
    }

    // Atomic increment of ticket category count
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: event._id,
        'ticketCategories._id': category._id,
        'ticketCategories.registeredCount': { $lt: category.quantity },
      },
      { $inc: { 'ticketCategories.$.registeredCount': 1 } },
      { new: true }
    );

    if (!updatedEvent) {
      return res.status(400).json({ message: 'Selected ticket category is sold out' });
    }

    const registrationId = `REG-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const registration = await Registration.create({
      registrationId,
      event: event._id,
      organization: event.organization,
      ticketCategoryId: category._id,
      ticketCategoryName: category.name,
      participantName,
      participantEmail,
      participantPhone,
      responses: formResponses,
    });

    await sendRegistrationEmail({
      to: participantEmail,
      participantName,
      eventName: event.name,
      eventDate: event.date,
      venue: event.venue,
      registrationId,
      ticketCategory: category.name,
    });

    res.status(201).json({
      registration: {
        registrationId: registration.registrationId,
        ticketCategoryName: registration.ticketCategoryName,
        participantName: registration.participantName,
        participantEmail: registration.participantEmail,
        createdAt: registration.createdAt,
      },
      event: {
        name: event.name,
        slug: event.slug,
        date: event.date,
        startTime: event.startTime,
        endTime: event.endTime,
        venue: event.venue,
        mode: event.mode,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Registration failed' });
  }
});

module.exports = router;
